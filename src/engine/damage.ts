import type { CardInstance, CombatState, DamageType, Enemy, Modifier, RunState, Tag } from './types';
import { CARD_BY_ID, SUPPORT_BY_ID, PASSIVE_NODE_BY_ID, ASCENDANCY_BY_ID, ITEM_BY_ID, SPIRIT_BY_ID, ANCIENTS, AFFLICTIONS, BASE_CRIT } from '../content/registry';
import type { CardDef } from '../content/schema';

export interface DamageContext {
  tags: Tag[];
  isAttack: boolean;
  target: Enemy | null;
  targetFullHp: boolean;
  targetLowHp: boolean;
  firstCardOfTurn: boolean;
  firstSpellOfTurn: boolean;
  firstAttackOfTurn: boolean;
  weaponSet: 1 | 2;
}

export function statMatches(mod: Modifier, stat: string, tags: Tag[]): boolean {
  if (mod.stat !== stat) return false;
  if (mod.requiredTags && mod.requiredTags.length > 0) {
    return mod.requiredTags.every((t) => tags.includes(t));
  }
  return true;
}

export function sumFlat(mods: Modifier[], stat: string, tags: Tag[]): number {
  return mods.filter((m) => m.op === 'flat' && statMatches(m, stat, tags)).reduce((a, m) => a + m.value, 0);
}

export function sumIncreased(mods: Modifier[], stat: string, tags: Tag[]): number {
  return mods.filter((m) => m.op === 'increased' && statMatches(m, stat, tags)).reduce((a, m) => a + m.value, 0);
}

export function moreList(mods: Modifier[], stat: string, tags: Tag[]): number[] {
  return mods.filter((m) => m.op === 'more' && statMatches(m, stat, tags)).map((m) => m.value);
}

export function hasOverride(mods: Modifier[], stat: string, tags: Tag[]): number | null {
  const m = mods.find((x) => x.op === 'override' && statMatches(x, stat, tags));
  return m ? m.value : null;
}

export function conditionActive(mod: Modifier, ctx: DamageContext): boolean {
  if (!mod.condition) return true;
  switch (mod.condition) {
    case 'first_card_turn': return ctx.firstCardOfTurn;
    case 'target_frozen': return ctx.target?.locked === 'freeze' || (ctx.target?.freezeBuildup ?? 0) >= 100;
    case 'target_stunned': return (ctx.target?.locked ?? null) === 'stun' || (ctx.target?.stunBuildup ?? 0) >= 75;
    case 'target_low_hp': return ctx.targetLowHp;
    case 'target_full_hp': return ctx.targetFullHp;
    case 'weapon_set_1': return ctx.weaponSet === 1;
    case 'weapon_set_2': return ctx.weaponSet === 2;
    default: return true;
  }
}

export function activeModifiers(mods: Modifier[], ctx: DamageContext): Modifier[] {
  return mods.filter((m) => conditionActive(m, ctx));
}

export interface DerivedStats {
  maxHpBonus: number;
  maxHpPctInc: number;
  maxHpOverride: number | null;
  maxEs: number;
  maxEsPctInc: number;
  maxEsMore: number[];
  armor: number;
  armorMore: number[];
  maxEnergy: number;
  turn1Energy: number;
  critChance: number;
  critChanceOverride: number | null;
  critDmg: number;
  maxAmmo: number;
  guardInc: number;
  guardMore: number[];
  healInc: number;
  healMore: number[];
  healOnKill: number;
  fireRes: number;
  coldRes: number;
  lightningRes: number;
  chaosRes: number;
  fireConvertPct: number;
  damageTakenMore: number[];
  companionDamageInc: number;
  companionMaxHpInc: number;
  doomGainInc: number;
  bleedInc: number;
  poisonInc: number;
  igniteInc: number;
  bloodMagic: boolean;
  hasSpecial: (special: string) => boolean;
}

export function collectRunModifiers(state: RunState): Modifier[] {
  const mods: Modifier[] = [];
  const pt = state.passiveTree;
  const minorBoost = ascendancySpecials(state).has('minor_node_boost') ? 1.5 : 1;
  const allocatedNow = (id: string): boolean => pt.allocatedShared.includes(id) || pt.allocatedSet1.includes(id) || pt.allocatedSet2.includes(id);
  const nodeMods = (id: string, cond?: 'weapon_set_1' | 'weapon_set_2'): Modifier[] => {
    const node = PASSIVE_NODE_BY_ID[id];
    if (!node) return [];
    const scale = node.kind === 'minor' ? minorBoost : 1;
    return node.modifiers.map((m) => ({ ...m, value: Math.round(m.value * scale), ...(cond ? { condition: cond } : {}) }));
  };
  for (const id of pt.allocatedShared) mods.push(...nodeMods(id));
  for (const id of pt.allocatedSet1) mods.push(...nodeMods(id, 'weapon_set_1'));
  for (const id of pt.allocatedSet2) mods.push(...nodeMods(id, 'weapon_set_2'));
  const asc = state.ascendancyId ? ASCENDANCY_BY_ID[state.ascendancyId] : null;
  if (asc) {
    for (const nodeId of state.allocatedAscendancyNodes) {
      const node = asc.nodes.find((n) => n.id === nodeId);
      if (node) mods.push(...node.modifiers);
    }
  }
  for (const eq of Object.values(state.equipment)) {
    if (!eq) continue;
    const def = ITEM_BY_ID[eq.defId];
    if (def) mods.push(...def.modifiers);
    for (const affix of eq.affixes) mods.push(...affix.modifiers);
  }
  for (const sp of state.spiritCards) {
    if (!sp.active) continue;
    const def = SPIRIT_BY_ID[sp.defId];
    if (def) {
      mods.push(...def.modifiers);
      for (const sid of sp.socketedSupportIds) {
        const sup = SUPPORT_BY_ID[sid];
        if (sup) mods.push(...sup.modifiers);
      }
    }
  }
  for (const relicId of state.relicIds) {
    for (const ancient of ANCIENTS) {
      for (const b of ancient.blessings) {
        if (b.id === relicId) mods.push(...b.modifiers);
      }
    }
  }
  return mods;
}

export function ascendancySpecials(state: RunState): Set<string> {
  const out = new Set<string>();
  const asc = state.ascendancyId ? ASCENDANCY_BY_ID[state.ascendancyId] : null;
  if (!asc) return out;
  for (const nodeId of state.allocatedAscendancyNodes) {
    const node = asc.nodes.find((n) => n.id === nodeId);
    if (node?.special) out.add(node.special);
  }
  return out;
}

export function passiveKeystones(state: RunState): Set<string> {
  const out = new Set<string>();
  const pt = state.passiveTree;
  const all = [...pt.allocatedShared, ...pt.allocatedSet1, ...pt.allocatedSet2];
  for (const id of all) {
    const node = PASSIVE_NODE_BY_ID[id];
    if (node?.kind === 'keystone') out.add(node.id);
  }
  return out;
}

export function computeDerived(state: RunState): DerivedStats {
  const mods = collectRunModifiers(state);
  const specials = ascendancySpecials(state);
  const keystones = passiveKeystones(state);
  const any: Tag[] = [];
  const baseMaxHp = 80 + (state.classId === 'titan' ? 20 : state.classId === 'mercenary' ? 0 : 0);
  const hpOverride = hasOverride(mods, 'max_hp_override', any);
  const maxHpPctInc = sumIncreased(mods, 'max_hp_pct', any);
  const maxHpMore = moreList(mods, 'max_hp_pct', any);
  let maxHpBonus = baseMaxHp + sumFlat(mods, 'max_hp', any);
  for (const m of maxHpMore) maxHpBonus = Math.floor(maxHpBonus * (1 + m / 100));
  maxHpBonus = Math.floor(maxHpBonus * (1 + maxHpPctInc / 100));
  const maxEsBase = state.baseEs + sumFlat(mods, 'max_es', any);
  const maxEsPctInc = sumIncreased(mods, 'max_es_pct', any);
  const maxEsMore = moreList(mods, 'max_es_pct', any);
  let maxEs = maxEsBase;
  for (const m of maxEsMore) maxEs = Math.floor(maxEs * (1 + m / 100));
  maxEs = Math.floor(maxEs * (1 + maxEsPctInc / 100));
  if (keystones.has('ks_90')) maxEs = Math.max(maxEs, 1);

  const derived: DerivedStats = {
    maxHpBonus: hpOverride ?? maxHpBonus,
    maxHpPctInc,
    maxHpOverride: hpOverride,
    maxEs: Math.max(0, maxEs),
    maxEsPctInc,
    maxEsMore,
    armor: sumFlat(mods, 'armor', any),
    armorMore: moreList(mods, 'armor', any),
    maxEnergy: 3 + sumFlat(mods, 'energy', any),
    turn1Energy: sumFlat(mods, 'turn1_energy', any),
    critChance: BASE_CRIT + sumFlat(mods, 'crit_chance', any),
    critChanceOverride: hasOverride(mods, 'crit_chance_override', any),
    critDmg: 50 + sumIncreased(mods, 'crit_dmg', any),
    maxAmmo: (state.classId === 'mercenary' ? 3 : 0) + sumFlat(mods, 'max_ammo', any),
    guardInc: sumIncreased(mods, 'guard_gain', any),
    guardMore: moreList(mods, 'guard_gain', any),
    healInc: sumIncreased(mods, 'healing', any),
    healMore: moreList(mods, 'healing', any),
    healOnKill: sumFlat(mods, 'heal_on_kill', any),
    fireRes: 0 + sumFlat(mods, 'fire_res', any),
    coldRes: 0 + sumFlat(mods, 'cold_res', any),
    lightningRes: 0 + sumFlat(mods, 'lightning_res', any),
    chaosRes: 0 + sumFlat(mods, 'chaos_res', any),
    fireConvertPct: 0,
    damageTakenMore: moreList(mods, 'damage_taken', any),
    companionDamageInc: sumIncreased(mods, 'companion_damage', any),
    companionMaxHpInc: sumIncreased(mods, 'companion_max_hp', any),
    doomGainInc: sumIncreased(mods, 'doom_gain', any),
    bleedInc: sumIncreased(mods, 'bleed_damage', any),
    poisonInc: sumIncreased(mods, 'poison_damage', any),
    igniteInc: sumIncreased(mods, 'ignite_damage', any),
    bloodMagic: keystones.has('ks_210'),
    hasSpecial: (s: string) => specials.has(s),
  };
  return derived;
}

export function playerMaxEnergy(state: RunState): number {
  const derived = computeDerived(state);
  const keystones = passiveKeystones(state);
  if (derived.bloodMagic || keystones.has('ks_210')) return 0;
  let energy = derived.maxEnergy;
  const keystonesEldritch = keystones.has('ks_30');
  if (keystonesEldritch) energy += Math.max(1, Math.floor(derived.maxEs / 25));
  return Math.max(0, energy);
}

export interface CardResolution {
  cardDef: CardDef | undefined;
  baseDamage: number;
  damageType: DamageType;
  hits: number;
  aoe: boolean;
  guardGain: number;
  energyCost: number;
  hpCost: number;
  drawCount: number;
  healAmount: number;
  critChance: number;
  critMin: number;
  critMax: number;
  moreMultiplier: number;
  illegal: boolean;
}

export function cardDefOf(card: CardInstance): CardDef | undefined {
  return CARD_BY_ID[card.defId];
}

export function socketedSupports(card: CardInstance) {
  return card.socketedSupportIds.map((id) => SUPPORT_BY_ID[id]).filter(Boolean);
}

export function cardEffectiveCost(state: RunState, card: CardInstance): { energy: number; hp: number } {
  const derived = computeDerived(state);
  const def = cardDefOf(card);
  let energy = card.cost;
  const supports = socketedSupports(card);
  for (const sup of supports) energy += sup.costDelta;
  if (card.affixes) for (const affix of card.affixes) {
    for (const m of affix.modifiers) if (m.stat === 'cost' && m.op === 'flat') energy += m.value;
  }
  if (card.affliction) {
    const aff = AFFLICTIONS.find((a) => a.id === card.affliction?.id);
    if (aff?.energyDelta) energy += aff.energyDelta;
    if (aff?.costDelta) energy += aff.costDelta;
  }
  energy = Math.max(0, energy);
  const hasLifetap = supports.some((s) => s.id === 'sup_lifetap');
  if (hasLifetap || derived.bloodMagic) {
    return { energy: 0, hp: energy * 3 };
  }
  return { energy, hp: 0 };
}

export function isCardPlayable(state: RunState, card: CardInstance): boolean {
  const combat = state.combat;
  if (!combat) return false;
  const def = cardDefOf(card);
  if (!def) return false;
  if (def.isQuest) return false;
  if (card.affliction) {
    const aff = AFFLICTIONS.find((a) => a.id === card.affliction?.id);
    if (aff?.unplayable) return false;
  }
  const supports = socketedSupports(card);
  if (supports.some((s) => s.triggerCastOnFreeze)) return false;
  if (card.hasCooldown > 0 && card.cooldownRemaining > 0) return false;
  const cost = cardEffectiveCost(state, card);
  if (cost.energy > combat.energy) return false;
  if (state.classId === 'mercenary' && def.tags.includes('Ammo') && card.defId === 'm_hollow_points') {
    if (combat.ammo < 1) return false;
  }
  if (cost.hp > 0 && state.hp <= cost.hp && state.hp > 1) return false;
  return true;
}

export interface DamageResult {
  finalDamage: number;
  crit: boolean;
}

export function computeRawDamage(
  mods: Modifier[],
  base: number,
  tags: Tag[],
  ctx: DamageContext,
  opts: { critRoll: number | null; critChance: number; critDmgBonusPct: number },
): DamageResult {
  const active = activeModifiers(mods, ctx);
  let raw = base + sumFlat(active, 'damage', tags);
  const incMult = Math.max(0.1, 1 + sumIncreased(active, 'damage', tags) / 100);
  raw *= incMult;
  const mores = moreList(active, 'damage', tags);
  let moreMult = 1;
  for (const m of mores) moreMult *= 1 + m / 100;
  raw *= moreMult;
  // Attacker/target status multipliers
  if ((ctx.target?.weak ?? 0) > 0) raw *= 0.75;
  if ((ctx.target?.vulnerable ?? 0) > 0) raw *= 1.5;
  const locked = ctx.target?.locked;
  if (locked === 'stun') raw *= 1.3;
  else if ((ctx.target?.stunBuildup ?? 0) >= 75) raw *= 1.3;
  if (active.some((m) => m.stat === 'damage_low_hp') && ctx.targetLowHp) raw *= 1.4;
  if (active.some((m) => m.stat === 'damage_frozen') && (locked === 'freeze' || (ctx.target?.freezeBuildup ?? 0) >= 100)) raw *= 1.8;
  let crit = false;
  let critChance = opts.critChance;
  if (ctx.firstCardOfTurn && active.some((m) => m.stat === 'sly_window_bonus')) critChance += 0;
  if (opts.critRoll !== null && critChance > 0 && opts.critRoll < critChance) {
    crit = true;
    raw *= 1.5 + opts.critDmgBonusPct / 100;
  }
  return { finalDamage: raw, crit };
}

export function mitigate(raw: number, damageType: DamageType, target: { armor: number; resistances: Record<DamageType, number> }): number {
  if (damageType === 'Physical') {
    if (target.armor >= 0) {
      const mit = Math.min(0.75, target.armor / (target.armor + 5 * Math.max(1, raw)));
      return raw * (1 - mit);
    }
    return raw * (1 + Math.min(0.5, Math.abs(target.armor) * 0.02));
  }
  const res = Math.max(-50, Math.min(75, target.resistances[damageType]));
  return raw * (1 - res / 100);
}

export function previewCardResolution(state: RunState, card: CardInstance, target: Enemy | null): CardResolution {
  const def = cardDefOf(card);
  const combat = state.combat;
  const derived = computeDerived(state);
  const mods = collectRunModifiers(state);
  for (const affix of card.affixes) mods.push(...affix.modifiers);
  for (const sup of socketedSupports(card)) mods.push(...sup.modifiers);
  const supports = socketedSupports(card);
  const aoeConvert = supports.some((s) => s.aoeConversionPct > 0);
  const tags = def?.tags ?? [];
  const ctx: DamageContext = {
    tags,
    isAttack: tags.includes('Attack'),
    target,
    targetFullHp: !!target && target.hp === target.maxHp,
    targetLowHp: !!target && target.hp < target.maxHp * 0.5,
    firstCardOfTurn: false,
    firstSpellOfTurn: false,
    firstAttackOfTurn: false,
    weaponSet: combat?.activeWeaponSet ?? 1,
  };
  let damageType = (def?.damageType ?? 'Physical') as DamageType;
  if (supports.some((s) => s.id === 'sup_brutality')) damageType = 'Physical';
  if (derived.hasSpecial('fire_convert') && damageType !== 'Fire') damageType = 'Fire';
  let baseDamage = def?.damage ?? 0;
  const extraRepeat = supports.reduce((a, s) => a + s.extraRepeat, 0);
  const hits = (def?.times ?? 1) + extraRepeat;
  const aoe = def?.targets === 'all' || aoeConvert;
  if (aoeConvert && def?.targets === 'one') baseDamage = Math.floor(baseDamage * 0.7);
  const { finalDamage, crit } = computeRawDamage(mods, baseDamage, tags, ctx, {
    critRoll: null,
    critChance: 0,
    critDmgBonusPct: derived.critDmg,
  });
  const perHitRaw = finalDamage / Math.max(1, hits * (aoe ? 1 : 1)) / (extraRepeat > 0 ? 1.6 : 1);
  const mitigated = target ? mitigate(perHitRaw, damageType, target) : perHitRaw;
  const critChance = derived.critChanceOverride ?? derived.critChance;
  let guardGain = def?.guard ?? 0;
  guardGain = Math.floor(guardGain * (1 + derived.guardInc / 100));
  for (const m of derived.guardMore) guardGain = Math.floor(guardGain * (1 + m / 100));
  if (state.waystone.modifierIds.includes('mod_less_guard')) guardGain = Math.floor(guardGain * 0.85);
  return {
    cardDef: def,
    baseDamage: Math.max(0, Math.floor(mitigated)),
    damageType,
    hits,
    aoe,
    guardGain,
    energyCost: cardEffectiveCost(state, card).energy,
    hpCost: cardEffectiveCost(state, card).hp,
    drawCount: def?.draw ?? 0,
    healAmount: def?.heal ?? 0,
    critChance,
    critMin: 0,
    critMax: Math.floor(perHitRaw * (1.5 + derived.critDmg / 100)),
    moreMultiplier: 1,
    illegal: false,
  };
}

export function applyAilmentBuildup(
  enemy: Enemy,
  damage: number,
  damageType: DamageType,
  mults: { stun: number; freeze: number; electrocute: number },
  waystoneAilmentThreshMult: number,
): 'stun' | 'freeze' | 'electrocute' | null {
  const threshold = Math.max(1, Math.floor(enemy.ailmentThreshold * waystoneAilmentThreshMult));
  const gain = (dmg: number) => (dmg / threshold) * 100;
  let triggered: 'stun' | 'freeze' | 'electrocute' | null = null;
  if (damageType === 'Physical') {
    if (enemy.stunImmunity <= 0) {
      enemy.stunBuildup += gain(damage) * mults.stun;
      if (enemy.stunBuildup >= 100) {
        enemy.stunBuildup = 0;
        enemy.locked = 'stun';
        triggered = 'stun';
      }
    }
  } else if (damageType === 'Cold') {
    if (enemy.freezeImmunity <= 0) {
      enemy.freezeBuildup += gain(damage) * mults.freeze;
      if (enemy.freezeBuildup >= 100) {
        enemy.freezeBuildup = 0;
        enemy.locked = 'freeze';
        triggered = 'freeze';
      }
    }
  } else if (damageType === 'Lightning') {
    if (enemy.electrocuteImmunity <= 0) {
      enemy.electrocuteBuildup += gain(damage) * mults.electrocute;
      if (enemy.electrocuteBuildup >= 100) {
        enemy.electrocuteBuildup = 0;
        enemy.locked = 'electrocute';
        triggered = 'electrocute';
      }
    }
  }
  return triggered;
}

export function playerMitigationProfile(state: RunState): { armor: number; resistances: Record<DamageType, number> } {
  const derived = computeDerived(state);
  let armor = derived.armor;
  for (const m of derived.armorMore) armor = Math.floor(armor * (1 + m / 100));
  armor += state.combat?.status.armorBuff ?? 0;
  return {
    armor,
    resistances: {
      Physical: 0,
      Fire: derived.fireRes,
      Cold: derived.coldRes,
      Lightning: derived.lightningRes,
      Chaos: derived.chaosRes,
    },
  };
}

export interface CardDots {
  ignite?: number;
  bleed?: number;
  poison?: number;
}

export const CARD_DOTS: Record<string, CardDots> = {
  t_rend: { bleed: 3 },
  t_gut_stab: { bleed: 4 },
  t_bloodletting: { bleed: 7 },
  n_pestilence: { poison: 3 },
  n_spine_treachery: { poison: 4 },
  m_incendiary_round: { ignite: 3 },
  m_napalm_barrage: { ignite: 2 },
  m_thousand_cuts: { bleed: 2 },
  x_venom_coat: { poison: 4 },
};
