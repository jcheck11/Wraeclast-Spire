import type { CardInstance, CombatState, Enemy, EnemyIntent, EquipmentItem, RunState, VisualEvent, DamageType, Companion } from './types';
import type { RngStream } from './rng';
import { AFFLICTIONS, ENEMY_BY_ID, ITEM_BY_ID, RARE_MOD_BY_ID, SPIRIT_BY_ID, SUPPORT_BY_ID, CARD_BY_ID, QUEST_TRANSFORMS } from '../content/registry';
import {
  applyAilmentBuildup, cardDefOf, cardEffectiveCost, collectRunModifiers, computeDerived,
  computeRawDamage, CARD_DOTS, mitigate, playerMaxEnergy, socketedSupports, ascendancySpecials,
  passiveKeystones, activeModifiers, sumIncreased,
} from './damage';
import { WAYSTONE_SCALING } from './waystone';
import { rngFromStreams, rngToStreams } from './rng';

export const QUEUE_CAP = 50;

export function startCombat(state: RunState, rng: RngStream, enemyDefIds: string[], isBossFight: boolean): void {
  const derived = computeDerived(state);
  const scaling = WAYSTONE_SCALING(state.waystone.tier);
  const maxEs = derived.maxEs;
  const combat: CombatState = {
    encounterId: enemyDefIds.join('_'),
    enemies: [],
    drawPile: [], hand: [], discardPile: [], exhaustPile: [],
    energy: playerMaxEnergy(state) + (derived.turn1Energy || 0),
    maxEnergy: playerMaxEnergy(state),
    guard: 0,
    retainGuardRatio: ascendancySpecials(state).has('retain_guard_40') ? 0.4 : 0,
    energyShield: maxEs,
    ammo: derived.maxAmmo,
    maxAmmo: derived.maxAmmo,
    activeWeaponSet: 1,
    turn: 1,
    tookUnblockedDamageLastTurn: false,
    cardsPlayedThisTurn: 0,
    dodgeUsedThisTurn: false,
    weaponSwapUsedThisTurn: false,
    dodgeCooldown: 0,
    companion: null,
    status: {
      vulnerable: 0, weak: 0, evadeNextHit: false, ailmentBuildupBuff: 0,
      armorBuff: 0, elementalGuard: 0, energyBuff: 0, buffTurns: 0,
    },
    playerDots: { ignite: 0, bleed: 0, poison: 0 },
    volatileSelfDamage: 0,
    questTracking: {},
    encounterTurn: 1,
  };

  for (const defId of enemyDefIds) {
    const def = ENEMY_BY_ID[defId];
    if (!def) continue;
    const enemy: Enemy = {
      id: `e_${defId}_${combat.enemies.length}`,
      defId,
      name: def.name,
      isElite: def.tier === 'elite',
      isBoss: def.tier === 'boss',
      hp: Math.floor(def.hp * scaling.hpMult),
      maxHp: Math.floor(def.hp * scaling.hpMult),
      guard: 0,
      energyShield: 0,
      maxEnergyShield: 0,
      armor: def.armor + (state.waystone.modifierIds.includes('mod_enemy_armor') ? 15 : 0) + (def.tier === 'standard' ? 0 : 8),
      resistances: { Physical: 0, Fire: 0, Cold: 0, Lightning: 0, Chaos: 0 },
      ailmentThreshold: def.ailmentThreshold * (state.waystone.modifierIds.includes('mod_ailment_thresh') ? 1.35 : 1),
      stunBuildup: 0, freezeBuildup: 0, electrocuteBuildup: 0,
      stunImmunity: 0, freezeImmunity: 0, electrocuteImmunity: 0,
      locked: null,
      dots: { ignite: 0, bleed: 0, poison: 0, doom: 0 },
      vulnerable: 0, weak: 0,
      rareModIds: [],
      intents: [],
      phase: 1,
      spriteRig: def.rig,
    };
    if (state.waystone.modifierIds.includes('mod_enemy_res')) {
      enemy.resistances.Fire = 25; enemy.resistances.Cold = 25;
      enemy.resistances.Lightning = 25; enemy.resistances.Chaos = 25;
    }
    if (state.waystone.modifierIds.includes('mod_enemy_es')) {
      enemy.maxEnergyShield = Math.floor(enemy.maxHp * 0.2);
      enemy.energyShield = enemy.maxEnergyShield;
    }
    if (def.tier === 'elite') {
      const extraMods = scaling.eliteExtraMods;
      const count = Math.min(2 + extraMods, 8);
      const pool = rng.shuffle(Object.keys(RARE_MOD_BY_ID));
      enemy.rareModIds = pool.slice(0, count);
      for (const rmId of enemy.rareModIds) {
        const rm = RARE_MOD_BY_ID[rmId];
        enemy.hp = Math.floor(enemy.hp * rm.hpMult);
        enemy.maxHp = enemy.maxHp;
        enemy.maxHp = Math.floor(enemy.maxHp * rm.hpMult);
        if (rmId === 'rm_armored') enemy.armor += 8;
      }
      enemy.hp = enemy.maxHp;
    }
    combat.enemies.push(enemy);
  }

  // Active spirit companions
  for (const sp of state.spiritCards) {
    if (!sp.active) continue;
    const def = SPIRIT_BY_ID[sp.defId];
    if (!def?.companion) continue;
    let hp = def.companion.hp;
    let dmg = def.companion.damage;
    hp = Math.floor(hp * (1 + derived.companionMaxHpInc / 100));
    dmg = Math.floor(dmg * (1 + derived.companionDamageInc / 100));
    if (ascendancySpecials(state).has('hellhound')) hp = Math.floor(hp * 1.35);
    const companion: Companion = {
      id: 'companion',
      defId: sp.defId,
      name: def.name,
      hp, maxHp: hp,
      damage: dmg,
      interceptsHits: !!def.companion.interceptsHits || ascendancySpecials(state).has('hellhound') || sp.socketedSupportIds.includes('sup_meat_shield'),
      interceptRatio: ascendancySpecials(state).has('hellhound') ? 0.25 : 1,
      applyIgnite: ascendancySpecials(state).has('hellhound') ? 4 : 0,
      respawnTimer: 0,
      isStationary: !!def.companion.isStationary,
      shots: def.companion.shots ?? 1,
    };
    combat.companion = companion;
  }

  // Blasphemy: Enfeeble
  for (const sp of state.spiritCards) {
    if (!sp.active) continue;
    const def = SPIRIT_BY_ID[sp.defId];
    if (def?.enemiesStartWeak) {
      for (const e of combat.enemies) { e.weak = def.weakTurns; }
    }
    if (def?.ailmentThresholdReduction) {
      for (const e of combat.enemies) { e.ailmentThreshold = Math.floor(e.ailmentThreshold * (1 - def.ailmentThresholdReduction / 100)); }
    }
  }
  if (ascendancySpecials(state).has('start_evasion_ammo')) {
    combat.status.evadeNextHit = false;
    combat.maxAmmo += 1;
    combat.ammo = combat.maxAmmo;
  }
  if (ascendancySpecials(state).has('elemental_guard')) combat.status.elementalGuard = 15;

  // Cursed Ground map mod
  if (state.waystone.modifierIds.includes('mod_afflict_start')) {
    const pool = [...state.deck];
    if (pool.length > 0) {
      const target = pool[rng.int(0, pool.length - 1)];
      target.affliction = { id: 'aff_mana_siphoned', name: 'Mana Siphoned', penalty: '+1 Energy cost' };
    }
  }
  // Hexer rare mod / hexer elites
  for (const e of combat.enemies) {
    if (e.rareModIds.includes('rm_hexer') && state.deck.length > 0) {
      const target = state.deck[rng.int(0, state.deck.length - 1)];
      target.affliction = target.affliction ?? { id: 'aff_corroded', name: 'Corroded', penalty: 'Exhausts after 2 plays' };
    }
  }

  state.combat = combat;
  const deck = rng.shuffle([...state.deck]);
  combat.drawPile = deck;
  drawCards(state, 5);
  for (const e of combat.enemies) rollIntents(state, rng, e);
}

export function drawCards(state: RunState, count: number): void {
  const combat = state.combat;
  if (!combat) return;
  const rng = rngFromStreams(state.rng);
  for (let i = 0; i < count; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = rng.combat.shuffle(combat.discardPile.splice(0));
    }
    const card = combat.drawPile.shift();
    if (!card) break;
    combat.hand.push(card);
  }
  state.rng = rngToStreams(rng);
}

function buildupMults(state: RunState): { stun: number; freeze: number; electrocute: number } {
  const mods = collectRunModifiers(state);
  const combat = state.combat;
  const tags = [] as never[];
  const mult = (stat: string) => {
    let m = 1;
    for (const v of mods.filter((x) => x.stat === stat && x.op === 'more')) m *= 1 + v.value / 100;
    m *= 1 + mods.filter((x) => x.stat === stat && x.op === 'increased').reduce((a, x) => a + x.value, 0) / 100;
    return m;
  };
  const ailmentBuff = 1 + (combat?.status.ailmentBuildupBuff ?? 0) / 100;
  return { stun: mult('stun_buildup') * ailmentBuff, freeze: mult('freeze_buildup') * ailmentBuff, electrocute: mult('electrocute_buildup') * ailmentBuff };
}

export interface CombatResult {
  events: VisualEvent[];
  combatOver: boolean;
  victory: boolean;
}

export function rollIntents(state: RunState, rng: RngStream, enemy: Enemy): void {
  const def = ENEMY_BY_ID[enemy.defId];
  if (!def) return;
  const scaling = WAYSTONE_SCALING(state.waystone.tier);
  const pool = def.intentPool;
  const count = enemy.isBoss ? 2 : 1;
  enemy.intents = [];
  for (let i = 0; i < count; i++) {
    const template = pool[rng.int(0, pool.length - 1)];
    let dmg = template.damage * scaling.dmgMult;
    for (const rmId of enemy.rareModIds) {
      const rm = RARE_MOD_BY_ID[rmId];
      dmg *= rm.dmgMult;
    }
    if (enemy.hp < enemy.maxHp * 0.4 && state.waystone.modifierIds.includes('mod_enrage')) dmg *= 1.25;
    if (enemy.phase === 2 && enemy.isBoss) dmg *= 1.15;
    enemy.intents.push({
      kind: template.kind,
      damage: Math.floor(dmg),
      times: template.times,
      guard: Math.floor(template.guard * scaling.hpMult),
      telegraphTurns: template.telegraphTurns,
    });
  }
}

interface QueuedTrigger {
  kind: 'cast_on_freeze';
  card: CardInstance;
  targetId: string;
}

function dealDamageToEnemy(
  state: RunState, rng: RngStream, events: VisualEvent[], queue: QueuedTrigger[],
  enemy: Enemy, rawDamage: number, damageType: DamageType, canCrit: boolean,
): void {
  if (enemy.hp + enemy.guard + enemy.energyShield <= 0) return;
  const derived = computeDerived(state);
  const mods = collectRunModifiers(state);
  const mitigated = mitigate(rawDamage, damageType, enemy);
  let dmg = Math.max(0, Math.floor(mitigated));
  let blocked = 0;
  if (enemy.guard > 0) {
    const absorbed = Math.min(enemy.guard, dmg);
    enemy.guard -= absorbed;
    dmg -= absorbed;
    blocked += absorbed;
  }
  if (enemy.energyShield > 0 && dmg > 0) {
    const absorbed = Math.min(enemy.energyShield, dmg);
    enemy.energyShield -= absorbed;
    dmg -= absorbed;
    blocked += absorbed;
  }
  if (dmg > 0) enemy.hp -= dmg;
  state.stats.totalDamageDealt += dmg + blocked;
  events.push({ type: 'DAMAGE_DEALT', targetId: enemy.id, amount: dmg + blocked, damageType, crit: canCrit, blocked });
  // Ailment buildup
  const mults = buildupMults(state);
  const before = enemy.locked;
  const triggered = applyAilmentBuildup(enemy, dmg + blocked, damageType, mults, 1);
  if (triggered) {
    events.push({ type: 'AILMENT_APPLIED', targetId: enemy.id, ailment: triggered, triggered: true });
    if (triggered === 'stun') onStunTriggered(state, events, enemy);
    if (triggered === 'freeze') onFreezeTriggered(state, rng, events, queue, enemy);
    if (triggered === 'electrocute') onElectrocuteTriggered(state, events, enemy);
  }
  // Anvil's Weight
  if (ascendancySpecials(state).has('armor_break_on_hit')) {
    enemy.armor = Math.max(-20, enemy.armor - 4);
    if (enemy.armor < 0 && ascendancySpecials(state).has('implode_negative_armor')) {
      const track = state.combat!.questTracking;
      if (!track[`imploded_${enemy.id}`]) {
        track[`imploded_${enemy.id}`] = 1;
        for (const other of state.combat!.enemies) {
          if (other.hp > 0) other.hp -= 8;
        }
      }
    }
  }
  // Culling
  const cullSupport = 0;
  void cullSupport;
  if (enemy.hp > 0) {
    const specials = ascendancySpecials(state);
    const cullThreshold = enemy.isBoss || enemy.isElite ? 12 : 20;
    if (specials.has('culling') && enemy.hp < enemy.maxHp * cullThreshold / 100) {
      enemy.hp = 0;
    }
  }
  if (enemy.hp <= 0) {
    onEnemyDeath(state, rng, events, enemy, damageType);
  }
}

function onStunTriggered(state: RunState, events: VisualEvent[], enemy: Enemy): void {
  const combat = state.combat!;
  for (const sp of state.spiritCards) {
    if (!sp.active) continue;
    const def = SPIRIT_BY_ID[sp.defId];
    if (def?.gainArmorOnStun) combat.status.armorBuff += def.gainArmorOnStun;
  }
  trackQuest(state, 'heavy_stuns');
  void enemy;
  void events;
}

function onFreezeTriggered(state: RunState, rng: RngStream, events: VisualEvent[], queue: QueuedTrigger[], enemy: Enemy): void {
  const combat = state.combat!;
  for (const sp of state.spiritCards) {
    if (!sp.active) continue;
    const def = SPIRIT_BY_ID[sp.defId];
    if (def?.ammoOnFreeze && state.classId === 'mercenary') combat.ammo = Math.min(combat.maxAmmo, combat.ammo + 1);
  }
  // Cast on Freeze supports: auto-cast once per turn
  for (const card of combat.hand) {
    const sups = socketedSupports(card);
    if (sups.some((s) => s.triggerCastOnFreeze)) {
      const key = `cof_${card.instanceId}`;
      if (!combat.questTracking[key + `_t${combat.encounterTurn}`]) {
        combat.questTracking[key + `_t${combat.encounterTurn}`] = 1;
        queue.push({ kind: 'cast_on_freeze', card, targetId: enemy.id });
      }
    }
  }
}

function onElectrocuteTriggered(state: RunState, _events: VisualEvent[], enemy: Enemy): void {
  void state;
  void enemy;
}

export function trackQuest(state: RunState, track: string, amount = 1): void {
  const combat = state.combat;
  if (!combat) return;
  combat.questTracking[track] = (combat.questTracking[track] ?? 0) + amount;
  for (const card of state.deck) {
    const def = CARD_BY_ID[card.defId];
    if (def?.isQuest && def.questTrack === track) {
      card.questCounter = (card.questCounter ?? 0) + amount;
      if (card.questCounter >= (def.questGoal ?? 1)) {
        const newDefId = QUEST_TRANSFORMS[card.defId];
        if (newDefId) transformCard(state, card, newDefId);
      }
    }
  }
}

export function transformCard(state: RunState, card: CardInstance, newDefId: string): void {
  const def = CARD_BY_ID[newDefId];
  if (!def) return;
  card.defId = def.id;
  card.name = def.name;
  card.rarity = def.rarity;
  card.cost = def.cost;
  card.maxSockets = Math.max(card.maxSockets, def.sockets);
  card.transformed = true;
  card.questCounter = undefined;
}

function onEnemyDeath(state: RunState, rng: RngStream, events: VisualEvent[], enemy: Enemy, killingType: DamageType): void {
  const combat = state.combat!;
  const derived = computeDerived(state);
  const specials = ascendancySpecials(state);
  // Flask charges
  const chargeGain = state.waystone.modifierIds.includes('mod_less_flask') ? 10 : 15;
  for (const slot of ['life_flask', 'utility_flask'] as const) {
    const flask = state.equipment[slot];
    if (flask?.maxCharges) flask.charges = Math.min(flask.maxCharges, (flask.charges ?? 0) + chargeGain);
  }
  // Heal on kill
  if (derived.healOnKill > 0) healPlayer(state, derived.healOnKill);
  // Grim Feast
  for (const sp of state.spiritCards) {
    if (!sp.active) continue;
    const def = SPIRIT_BY_ID[sp.defId];
    if (def?.esOnKill) combat.energyShield = Math.min(derived.maxEs, combat.energyShield + def.esOnKill);
    if (def?.thunderOnKill) {
      const others = combat.enemies.filter((e) => e.hp > 0 && e.id !== enemy.id);
      if (others.length > 0) {
        const t = others[rng.int(0, others.length - 1)];
        dealDamageToEnemy(state, rng, events, [], t, def.thunderOnKill, 'Lightning', false);
      }
    }
  }
  // Rupture the Soul
  if (specials.has('doom_explode') && enemy.dots.doom > 0) {
    const explosion = Math.floor(enemy.maxHp * 0.25);
    for (const other of combat.enemies) {
      if (other.hp > 0) dealDamageToEnemy(state, rng, events, [], other, explosion, 'Chaos', false);
    }
  }
  // Zealous Inquisition
  if (specials.has('zealous_detonate') && (rng.chance(30) || (enemy.isElite && rng.chance(100)))) {
    const explosion = Math.floor(enemy.maxHp * 0.2);
    for (const other of combat.enemies) {
      if (other.hp > 0) dealDamageToEnemy(state, rng, events, [], other, explosion, 'Physical', false);
    }
  }
  // Volatile Core rare mod
  if (enemy.rareModIds.includes('rm_volatile_core')) {
    damagePlayer(state, rng, events, 8, 'Fire', false);
  }
  // Volatile map mod (elites)
  if (state.waystone.modifierIds.includes('mod_volatile_elites') && enemy.isElite) {
    damagePlayer(state, rng, events, 6, 'Fire', false);
  }
  events.push({ type: 'ENEMY_DIED', enemyId: enemy.id, explosionType: killingType });
  // Quest tracking
  if (enemy.locked === 'freeze') trackQuest(state, 'shatter_frozen');
  trackQuest(state, 'kills');
  state.combat!.enemies = state.combat!.enemies.filter((e) => e.id !== enemy.id);
}

export function healPlayer(state: RunState, amount: number): void {
  const derived = computeDerived(state);
  let heal = amount;
  heal *= 1 + derived.healInc / 100;
  for (const m of derived.healMore) heal *= 1 + m / 100;
  if (passiveKeystones(state).has('ks_90')) return;
  state.hp = Math.min(computeDerived(state).maxHpBonus, state.hp + Math.floor(heal));
}

export function damagePlayer(state: RunState, rng: RngStream, events: VisualEvent[], rawDamage: number, damageType: DamageType, isAoE: boolean): void {
  const combat = state.combat;
  if (!combat) return;
  const derived = computeDerived(state);
  let dmg = rawDamage;
  for (const m of derived.damageTakenMore) dmg *= 1 + m / 100;
  // Evasion charge negation
  if (combat.status.evadeNextHit && !isAoE) {
    combat.status.evadeNextHit = false;
    events.push({ type: 'DAMAGE_DEALT', targetId: 'player', amount: 0, damageType, crit: false, blocked: 0 });
    return;
  }
  if (combat.status.evadeNextHit && isAoE && passiveKeystones(state).has('ks_330')) {
    combat.status.evadeNextHit = false;
    return;
  }
  // Elemental guard
  if (combat.status.elementalGuard > 0 && damageType !== 'Physical' && damageType !== 'Chaos') {
    const absorbed = Math.min(combat.status.elementalGuard, dmg);
    combat.status.elementalGuard -= absorbed;
    dmg -= absorbed;
  }
  // Companion intercept
  if (combat.companion && combat.companion.hp > 0 && combat.companion.interceptsHits && dmg > 0) {
    const routed = Math.min(combat.companion.hp, Math.floor(dmg * combat.companion.interceptRatio));
    combat.companion.hp -= routed;
    dmg -= routed;
  }
  // Layer: guard -> ES -> HP
  if (combat.guard > 0 && dmg > 0) {
    const absorbed = Math.min(combat.guard, dmg);
    combat.guard -= absorbed;
    dmg -= absorbed;
  }
  if (combat.energyShield > 0 && dmg > 0) {
    const absorbed = Math.min(combat.energyShield, dmg);
    combat.energyShield -= absorbed;
    dmg -= absorbed;
    if (absorbed > 0 && !ascendancySpecials(state).has('es_regen_on_guard_hits')) combat.tookUnblockedDamageLastTurn = true;
  }
  if (dmg > 0) {
    combat.tookUnblockedDamageLastTurn = true;
    state.hp -= Math.floor(dmg);
    events.push({ type: 'DAMAGE_DEALT', targetId: 'player', amount: Math.floor(dmg), damageType, crit: false, blocked: 0 });
  }
  if (state.hp <= 0 && passiveKeystones(state).has('ks_90') === false) state.hp = 0;
  void rng;
}

export function playCard(state: RunState, rng: RngStream, events: VisualEvent[], instanceId: string, targetEnemyId?: string): boolean {
  const combat = state.combat;
  if (!combat) return false;
  const cardIndex = combat.hand.findIndex((c) => c.instanceId === instanceId);
  if (cardIndex === -1) return false;
  const card = combat.hand[cardIndex];
  const def = cardDefOf(card);
  if (!def) return false;
  const cost = cardEffectiveCost(state, card);
  if (cost.energy > combat.energy || (cost.energy === 0 && cost.hp === 0 && false)) return false;
  if (def.isQuest) return false;

  combat.energy -= cost.energy;
  if (cost.hp > 0) {
    const specials = ascendancySpecials(state);
    if (specials.has('es_blocks_selfdamage') && combat.energyShield > 0) {
      // HP protected
    } else {
      state.hp -= cost.hp;
    }
  }
  combat.hand.splice(cardIndex, 1);
  combat.cardsPlayedThisTurn += 1;
  state.stats.cardsPlayed += 1;
  events.push({ type: 'CARD_PLAYED', cardId: card.defId, tags: def.tags, targetId: targetEnemyId });

  const queue: QueuedTrigger[] = [];
  resolveCard(state, rng, events, queue, card, targetEnemyId);
  processQueue(state, rng, events, queue);

  // Post-play card bookkeeping
  const aff = card.affliction ? AFFLICTIONS.find((a) => a.id === card.affliction!.id) : null;
  const supports = socketedSupports(card);
  const inspiration = supports.find((s) => s.exhaustAfterPlays);
  const inspirationPlays = inspiration?.exhaustAfterPlays ?? 2;
  if (inspiration) {
    card.playsRemaining = (card.playsRemaining ?? inspirationPlays) - 1;
    if (card.playsRemaining <= 0) { combat.exhaustPile.push(card); card.playsRemaining = inspirationPlays; }
    else combat.discardPile.push(card);
  } else if (aff?.id === 'aff_corroded') {
    card.playsRemaining = (card.playsRemaining ?? 2) - 1;
    if (card.playsRemaining <= 0) { combat.exhaustPile.push(card); card.affliction = null; card.playsRemaining = 2; }
    else combat.discardPile.push(card);
  } else if (def.exhausts || card.exhausts) {
    combat.exhaustPile.push(card);
  } else {
    combat.discardPile.push(card);
  }
  if (card.hasCooldown > 0) card.cooldownRemaining = card.hasCooldown;
  if (supports.some((s) => s.grantsEvasion)) combat.status.evadeNextHit = true;
  return true;
}

function resolveCard(state: RunState, rng: RngStream, events: VisualEvent[], queue: QueuedTrigger[], card: CardInstance, targetEnemyId?: string, freeCast = false): void {
  const combat = state.combat!;
  const def = cardDefOf(card);
  if (!def) return;
  const derived = computeDerived(state);
  const mods = collectRunModifiers(state);
  for (const affix of card.affixes) mods.push(...affix.modifiers);
  for (const sup of socketedSupports(card)) mods.push(...sup.modifiers);
  const supports = socketedSupports(card);
  const specials = ascendancySpecials(state);
  const liveEnemies = combat.enemies.filter((e) => e.hp > 0);
  let targets = targetEnemyId ? liveEnemies.filter((e) => e.id === targetEnemyId) : liveEnemies;
  if (targets.length === 0) targets = liveEnemies;
  let damageType = (def.damageType ?? 'Physical') as DamageType;
  if (supports.some((s) => s.id === 'sup_brutality')) damageType = 'Physical';
  if (specials.has('fire_convert') && damageType !== 'Fire') damageType = 'Fire';
  const aoe = def.targets === 'all' || supports.some((s) => s.aoeConversionPct > 0);
  let baseDamage = def.damage ?? 0;
  if (supports.some((s) => s.aoeConversionPct > 0) && def.targets === 'one') baseDamage = Math.floor(baseDamage * 0.7);
  const extraRepeat = supports.reduce((a, s) => a + s.extraRepeat, 0);
  const hits = (def.times ?? 1) + extraRepeat;
  const firstCard = combat.cardsPlayedThisTurn === 1;

  if (baseDamage > 0 && targets.length > 0) {
    for (let h = 0; h < hits; h++) {
      const hitTargets = aoe ? liveEnemies : targets;
      for (const enemy of [...hitTargets]) {
        if (enemy.hp <= 0) continue;
        const ctx = {
          tags: def.tags,
          isAttack: def.tags.includes('Attack'),
          target: enemy,
          targetFullHp: enemy.hp === enemy.maxHp,
          targetLowHp: enemy.hp < enemy.maxHp * 0.5,
          firstCardOfTurn: firstCard,
          firstSpellOfTurn: firstCard && def.tags.includes('Spell'),
          firstAttackOfTurn: firstCard && def.tags.includes('Attack'),
          weaponSet: combat.activeWeaponSet,
        };
        const critChance = derived.critChanceOverride ?? derived.critChance;
        const { finalDamage, crit } = computeRawDamage(mods, baseDamage, def.tags, ctx, {
          critRoll: rng.next() * 100,
          critChance: passiveKeystones(state).has('ks_150') ? 0 : critChance,
          critDmgBonusPct: derived.critDmg,
        });
        let perHit = finalDamage / (extraRepeat > 0 ? 1.6 : 1);
        if (specials.has('sly_window') && firstCard && (enemy.hp === enemy.maxHp || enemy.isBoss)) perHit *= 1.4;
        dealDamageToEnemy(state, rng, events, queue, enemy, perHit, damageType, crit);
        if (crit && specials.has('crit_self_fire')) damagePlayer(state, rng, events, 2, 'Fire', false);
        // Chain / Fork
        if (supports.some((s) => s.chainBounce)) {
          const others = liveEnemies.filter((e) => e.id !== enemy.id && e.hp > 0);
          if (others.length > 0) {
            const t = others[rng.int(0, others.length - 1)];
            dealDamageToEnemy(state, rng, events, queue, t, perHit * 0.75, damageType, false);
          }
        }
        if (supports.some((s) => s.fork)) {
          const others = liveEnemies.filter((e) => e.id !== enemy.id && e.hp > 0);
          if (others.length > 0) {
            const t = others[rng.int(0, others.length - 1)];
            dealDamageToEnemy(state, rng, events, queue, t, perHit * 0.65, damageType, false);
          }
        }
        // Support culling
        const cull = supports.reduce((a, s) => Math.max(a, s.cullPct), 0);
        const cullBoss = supports.reduce((a, s) => Math.max(a, s.cullPctBoss), 0);
        if (enemy.hp > 0 && cull > 0) {
          const threshold = enemy.isBoss ? cullBoss : cull;
          if (threshold > 0 && enemy.hp < enemy.maxHp * threshold / 100) onEnemyDeath(state, rng, events, enemy, damageType);
        }
      }
    }
    // Card DoTs
    const dots = CARD_DOTS[def.id] ?? {};
    if (dots.ignite) for (const e of (aoe ? liveEnemies : targets)) e.dots.ignite = Math.max(e.dots.ignite, Math.floor(dots.ignite * (1 + derived.igniteInc / 100)));
    if (dots.bleed) for (const e of (aoe ? liveEnemies : targets)) e.dots.bleed = Math.max(e.dots.bleed, Math.floor(dots.bleed * (1 + derived.bleedInc / 100)));
    if (dots.poison) for (const e of (aoe ? liveEnemies : targets)) e.dots.poison = Math.max(e.dots.poison, Math.floor(dots.poison * (1 + derived.poisonInc / 100)));
  }

  // Guard
  if (def.guard) {
    let guard = def.guard;
    guard = Math.floor(guard * (1 + derived.guardInc / 100));
    for (const m of derived.guardMore) guard = Math.floor(guard * (1 + m / 100));
    if (state.waystone.modifierIds.includes('mod_less_guard')) guard = Math.floor(guard * 0.85);
    if (passiveKeystones(state).has('ks_330')) guard = Math.floor(guard * 0.5);
    combat.guard += guard;
  }
  if (def.energyGain) combat.energy += def.energyGain;
  if (def.ammoGain && state.classId === 'mercenary') {
    combat.ammo = Math.min(combat.maxAmmo, combat.ammo + def.ammoGain);
    if (card.defId === 'm_reload' && specials.has('reload_bounty')) {
      combat.energy += 1;
      drawCards(state, 1);
    }
  }
  if (def.draw) drawCards(state, def.draw);
  if (def.heal) healPlayer(state, def.heal);
  if (def.applyDoom) {
    const doomGain = Math.floor(def.applyDoom * (1 + derived.doomGainInc / 100));
    for (const e of (def.targets === 'all' ? liveEnemies : targets)) e.dots.doom += doomGain;
  }
  if (def.vuln) for (const e of (def.targets === 'all' ? liveEnemies : targets)) e.vulnerable = Math.max(e.vulnerable, def.vuln + (supports.some((s) => s.id === 'sup_persistence') ? 1 : 0) + 1);
  if (def.healPerKill) combat.questTracking[`healPerKill_${card.instanceId}`] = def.healPerKill;
  // Minion cards: companion attacks
  if (def.tags.includes('Minion') && combat.companion && combat.companion.hp > 0) {
    const mult = def.id === 'n_command_undead' ? 1.5 : def.id === 'n_wraith_command' ? 2 : 1;
    const bonus = def.id === 'n_death_crown' ? 6 : 0;
    if (bonus) combat.companion.damage += bonus;
    companionAttack(state, rng, events, mult);
  }
  if (def.id === 'm_hollow_points' && combat.ammo > 0) combat.ammo -= 1;
  void freeCast;
}

function companionAttack(state: RunState, rng: RngStream, events: VisualEvent[], mult = 1): void {
  const combat = state.combat!;
  const comp = combat.companion;
  if (!comp || comp.hp <= 0) return;
  const live = combat.enemies.filter((e) => e.hp > 0);
  if (live.length === 0) return;
  const shots = comp.isStationary ? comp.shots * 2 : comp.shots;
  for (let i = 0; i < shots; i++) {
    const target = live[rng.int(0, live.length - 1)];
    const dmg = Math.floor(comp.damage * mult);
    const queue: QueuedTrigger[] = [];
    dealDamageToEnemy(state, rng, events, queue, target, dmg, 'Physical', false);
    if (comp.applyIgnite > 0) target.dots.ignite = Math.max(target.dots.ignite, comp.applyIgnite);
    events.push({ type: 'COMPANION_ACTION', damage: dmg, targetId: target.id });
  }
}

function processQueue(state: RunState, rng: RngStream, events: VisualEvent[], queue: QueuedTrigger[]): void {
  let depth = 0;
  while (queue.length > 0 && depth < QUEUE_CAP) {
    const trigger = queue.shift()!;
    depth++;
    resolveCard(state, rng, events, queue, trigger.card, trigger.targetId, true);
  }
  if (depth >= QUEUE_CAP) events.push({ type: 'LOOP_CAP_REACHED' });
}

export function useFlask(state: RunState, slot: 'life_flask' | 'utility_flask'): boolean {
  const flask = state.equipment[slot];
  if (!flask) return false;
  const def = ITEM_BY_ID[flask.defId];
  if (!def?.flask) return false;
  if ((flask.charges ?? 0) < (flask.chargesPerUse ?? 10)) return false;
  flask.charges = (flask.charges ?? 0) - (flask.chargesPerUse ?? 10);
  const combat = state.combat;
  if (def.flask.restore) healPlayer(state, def.flask.restore);
  if (def.flask.utilityBuff === 'armor' && combat) combat.status.armorBuff += def.flask.utilityArmor;
  if (def.flask.utilityBuff === 'energy' && combat) combat.energy += def.flask.utilityEnergy;
  if (def.flask.utilityBuff === 'ailment' && combat) combat.status.ailmentBuildupBuff += def.flask.utilityAilment;
  if (def.id === 'u_zerphis_heart' && combat) combat.energy += 2;
  if (def.flask.cures.includes('bleed') && combat) combat.playerDots.bleed = 0;
  if (def.flask.cures.includes('poison') && combat) combat.playerDots.poison = 0;
  return true;
}

export function dodgeRoll(state: RunState): boolean {
  const combat = state.combat;
  if (!combat) return false;
  if (combat.dodgeUsedThisTurn) return false;
  if (combat.dodgeCooldown > 0) return false;
  const acrobatics = passiveKeystones(state).has('ks_330');
  const cost = acrobatics ? 0 : 1;
  if (combat.energy < cost) return false;
  combat.energy -= cost;
  combat.status.evadeNextHit = true;
  combat.dodgeUsedThisTurn = true;
  combat.dodgeCooldown = state.waystone.modifierIds.includes('mod_dodge_tax') ? 2 : 1;
  return true;
}

export function swapWeaponSet(state: RunState): boolean {
  const combat = state.combat;
  if (!combat) return false;
  if (combat.weaponSwapUsedThisTurn) return false;
  combat.activeWeaponSet = combat.activeWeaponSet === 1 ? 2 : 1;
  combat.weaponSwapUsedThisTurn = true;
  return true;
}

export function tickEnemyDots(state: RunState, rng: RngStream, events: VisualEvent[], enemy: Enemy): void {
  const derived = computeDerived(state);
  if (enemy.dots.ignite > 0) {
    const dmg = Math.floor(enemy.dots.ignite * (1 + derived.igniteInc / 100));
    dealDamageToEnemy(state, rng, events, [], enemy, dmg, 'Fire', false);
    enemy.dots.ignite = Math.max(0, enemy.dots.ignite - 1);
  }
  if (enemy.dots.bleed > 0) {
    dealDamageToEnemy(state, rng, events, [], enemy, enemy.dots.bleed, 'Physical', false);
    enemy.dots.bleed = Math.max(0, enemy.dots.bleed - 2);
  }
  if (enemy.dots.poison > 0) {
    dealDamageToEnemy(state, rng, events, [], enemy, enemy.dots.poison * 2, 'Chaos', false);
    enemy.dots.poison = Math.max(0, enemy.dots.poison - 1);
  }
  // Doom execution
  if (enemy.dots.doom > 0 && enemy.dots.doom >= enemy.hp + enemy.guard + enemy.energyShield) {
    onEnemyDeath(state, rng, events, enemy, 'Chaos');
  }
}

export function endTurn(state: RunState, rng: RngStream, events: VisualEvent[]): void {
  const combat = state.combat;
  if (!combat) return;
  const derived = computeDerived(state);
  const specials = ascendancySpecials(state);
  const queue: QueuedTrigger[] = [];

  // Aftershock (Earthshaker)
  if (specials.has('aftershock') && combat.questTracking.lastSlamDamage) {
    void 0;
  }
  // Companion attacks at end of turn
  if (combat.companion && combat.companion.hp > 0) companionAttack(state, rng, events);
  if (combat.companion && combat.companion.hp <= 0 && combat.companion.respawnTimer === 0) {
    // handled via respawn below
  }
  // Volatile affliction self-damage
  for (const card of combat.hand) {
    if (card.affliction?.id === 'aff_volatile') damagePlayer(state, rng, events, 3, 'Chaos', false);
  }
  // Withering Presence
  for (const sp of state.spiritCards) {
    if (!sp.active) continue;
    const def = SPIRIT_BY_ID[sp.defId];
    if (def?.doomPerTurn) {
      const live = combat.enemies.filter((e) => e.hp > 0);
      if (live.length > 0) {
        const t = live[rng.int(0, live.length - 1)];
        t.dots.doom += Math.floor(def.doomPerTurn * (1 + derived.doomGainInc / 100));
      }
    }
  }
  // Time of Need
  for (const sp of state.spiritCards) {
    if (!sp.active) continue;
    const def = SPIRIT_BY_ID[sp.defId];
    if (def?.healOnTick && def.tickEveryTurns > 0 && combat.encounterTurn % def.tickEveryTurns === 0) healPlayer(state, def.healOnTick);
  }
  // Wind Dancer
  for (const sp of state.spiritCards) {
    if (!sp.active) continue;
    const def = SPIRIT_BY_ID[sp.defId];
    if (def?.evadeEveryTurns && def.evadeEveryTurns > 0 && combat.encounterTurn % def.evadeEveryTurns === 0) combat.status.evadeNextHit = true;
  }
  processQueue(state, rng, events, queue);

  // Discard hand
  const retained: CardInstance[] = [];
  for (const card of combat.hand) {
    const aff = card.affliction ? AFFLICTIONS.find((a) => a.id === card.affliction!.id) : null;
    if (card.retains || aff?.retain) retained.push(card);
    else combat.discardPile.push(card);
  }
  combat.hand = retained;

  // Enemy turn
  if (combat.dodgeCooldown > 0) combat.dodgeCooldown -= 1;
  for (const enemy of [...combat.enemies]) {
    if (enemy.hp <= 0) continue;
    tickEnemyDots(state, rng, events, enemy);
    if (enemy.hp <= 0) continue;
    enemy.vulnerable = Math.max(0, enemy.vulnerable - 1);
    enemy.weak = Math.max(0, enemy.weak - 1);
    // Immunity timers tick
    enemy.stunImmunity = Math.max(0, enemy.stunImmunity - 1);
    enemy.freezeImmunity = Math.max(0, enemy.freezeImmunity - 1);
    enemy.electrocuteImmunity = Math.max(0, enemy.electrocuteImmunity - 1);
    if (enemy.locked) {
      const lock = enemy.locked;
      enemy.locked = null;
      if (lock === 'stun') enemy.stunImmunity = 1;
      if (lock === 'freeze') enemy.freezeImmunity = 1;
      if (lock === 'electrocute') enemy.electrocuteImmunity = 1;
      // Lock cleared; skip intent this turn
      enemy.intents = [];
      rollIntents(state, rng, enemy);
      continue;
    }
    for (const intent of enemy.intents) {
      executeIntent(state, rng, events, enemy, intent);
    }
    // Enemy Guard only lasts until its next turn
    enemy.guard = 0;
    if (enemy.isBoss && enemy.phase === 1 && enemy.hp < enemy.maxHp * 0.5) enemy.phase = 2;
    rollIntents(state, rng, enemy);
  }
  combat.enemies = combat.enemies.filter((e) => e.hp > 0 || false);

  // Companion respawn
  if (combat.companion && combat.companion.hp <= 0) {
    const compDef = SPIRIT_BY_ID[combat.companion.defId];
    if (compDef?.companion?.respawnTimer) {
      combat.companion.respawnTimer -= 1;
      if (combat.companion.respawnTimer <= 0) {
        combat.companion.hp = combat.companion.maxHp;
      }
    }
  }

  // Player turn start
  combat.turn += 1;
  combat.encounterTurn += 1;
  combat.energy = combat.maxEnergy + (combat.encounterTurn === 1 ? derived.turn1Energy : 0) + combat.status.energyBuff;
  // Guard retention
  if (combat.retainGuardRatio > 0) {
    combat.guard = Math.min(combat.guard, Math.floor(combat.guard * combat.retainGuardRatio) + Math.floor(combat.maxEnergy * 0));
  } else {
    combat.guard = 0;
  }
  // ES regen
  if (!combat.tookUnblockedDamageLastTurn) {
    combat.energyShield = Math.min(derived.maxEs, combat.energyShield + Math.floor(derived.maxEs * 0.4));
  }
  if (passiveKeystones(state).has('ks_90')) combat.energyShield = Math.min(derived.maxEs, combat.energyShield + Math.floor(derived.maxEs * 0.4));
  combat.tookUnblockedDamageLastTurn = false;
  combat.cardsPlayedThisTurn = 0;
  combat.dodgeUsedThisTurn = false;
  combat.weaponSwapUsedThisTurn = false;
  // Sorcery Ward regen
  if (specials.has('elemental_guard')) combat.status.elementalGuard += 5;
  // Player DoTs tick
  if (combat.playerDots.ignite > 0) { damagePlayer(state, rng, events, combat.playerDots.ignite, 'Fire', false); combat.playerDots.ignite -= 1; }
  if (combat.playerDots.bleed > 0) { damagePlayer(state, rng, events, combat.playerDots.bleed, 'Physical', false); combat.playerDots.bleed -= 2; }
  if (combat.playerDots.poison > 0) { damagePlayer(state, rng, events, combat.playerDots.poison * 2, 'Chaos', false); combat.playerDots.poison -= 1; }
  // Cooldowns
  for (const card of [...state.deck, ...combat.drawPile, ...combat.hand, ...combat.discardPile]) {
    if (card.cooldownRemaining > 0) card.cooldownRemaining -= 1;
  }
  drawCards(state, 5);
}

function executeIntent(state: RunState, rng: RngStream, events: VisualEvent[], enemy: Enemy, intent: EnemyIntent): void {
  const combat = state.combat!;
  const def = ENEMY_BY_ID[enemy.defId];
  void def;
  switch (intent.kind) {
    case 'attack':
      damagePlayer(state, rng, events, intent.damage, 'Physical', false);
      break;
    case 'multi_attack':
      for (let i = 0; i < intent.times; i++) damagePlayer(state, rng, events, intent.damage, 'Physical', false);
      break;
    case 'slam_aoe':
      damagePlayer(state, rng, events, intent.damage, 'Physical', true);
      break;
    case 'guard':
      enemy.guard += intent.guard;
      break;
    case 'buff':
      enemy.rareModIds.push();
      break;
    case 'debuff':
      combat.status.vulnerable = Math.max(combat.status.vulnerable, 1);
      if (enemy.rareModIds.includes('rm_mana_siphoner')) {
        const pool = combat.hand;
        if (pool.length > 0) {
          const t = pool[rng.int(0, pool.length - 1)];
          t.affliction = { id: 'aff_mana_siphoned', name: 'Mana Siphoned', penalty: '+1 Energy cost' };
          events.push({ type: 'AFFLICTION_APPLIED', cardInstanceId: t.instanceId, afflictionName: 'Mana Siphoned' });
        }
      }
      break;
    case 'afflict_card': {
      const pool = combat.hand.length > 0 ? combat.hand : state.deck;
      if (pool.length > 0) {
        const count = state.waystone.modifierIds.includes('mod_double_afflict') ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const t = pool[rng.int(0, pool.length - 1)];
          const aff = AFFLICTIONS[rng.int(0, AFFLICTIONS.length - 1)];
          t.affliction = { id: aff.id, name: aff.name, penalty: aff.penalty };
          events.push({ type: 'AFFLICTION_APPLIED', cardInstanceId: t.instanceId, afflictionName: aff.name });
        }
      }
      break;
    }
  }
  // Frostweaver extra cold
  if (enemy.rareModIds.includes('rm_frostweaver') && (intent.kind === 'attack' || intent.kind === 'multi_attack')) {
    damagePlayer(state, rng, events, Math.floor(intent.damage * 0.2), 'Cold', false);
  }
  // Vampiric
  if (enemy.rareModIds.includes('rm_vampiric') && (intent.kind === 'attack' || intent.kind === 'multi_attack')) {
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + Math.floor(intent.damage * 0.3));
  }
  // Soul Eater
  if (enemy.rareModIds.includes('rm_soul_eater') && (intent.kind === 'attack' || intent.kind === 'multi_attack')) {
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + 5);
  }
}

