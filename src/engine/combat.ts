import type { CombatState, EnemyState, RunState, CardInstance, VisualEvent, EnemyIntent, QueuedAction, DamageType } from './types';
import type { EnemyDefinition, CardDefinition, SupportDefinition } from '../content/definitions';
import { Rng } from './rng';
import { calculateDamage, applyDamageToEnemy, applyDamageToPlayer, type DamageContext } from './damage';
import { getCardDef } from '../content/cards/allCards';
import { getSupportDef } from '../content/supports';
import { getEnemyDef } from '../content/enemies';

const MAX_QUEUE_DEPTH = 50;

export function createEnemyState(def: EnemyDefinition, instanceId: string, hpMult: number, dmgMult: number, rng: Rng, rareModIds: string[] = []): EnemyState {
  const maxHp = Math.floor(def.baseHp * hpMult);
  return {
    instanceId,
    defId: def.id,
    name: def.name,
    hp: maxHp,
    maxHp,
    guard: 0,
    energyShield: Math.floor(def.energyShield * hpMult),
    maxEnergyShield: Math.floor(def.energyShield * hpMult),
    armor: def.armor,
    resistances: { ...def.resistances },
    ailmentThreshold: def.ailmentThreshold,
    stunBuildup: 0,
    freezeBuildup: 0,
    electrocuteBuildup: 0,
    igniteTurns: 0,
    igniteDmg: 0,
    bleedTurns: 0,
    bleedDmg: 0,
    poisonTurns: 0,
    poisonDmg: 0,
    doom: 0,
    heavyStunned: false,
    frozen: false,
    electrocuted: false,
    stunImmunity: 0,
    freezeImmunity: 0,
    electrocuteImmunity: 0,
    vulnerable: 0,
    weak: 0,
    rareModIds,
    intent: null,
    isElite: def.tier === 'elite',
    isBoss: def.tier === 'boss',
    phase: 1,
  };
}

export function rollEnemyIntent(enemy: EnemyState, def: EnemyDefinition, rng: Rng, dmgMult: number): EnemyIntent {
  const availableIntents = def.intents.filter((i) => i.minPhase <= enemy.phase);
  if (availableIntents.length === 0) {
    return { type: 'attack', damage: Math.floor(def.baseDamage * dmgMult), damageType: 'Physical', hits: 1, description: 'Attack' };
  }

  const totalWeight = availableIntents.reduce((sum, i) => sum + i.weight, 0);
  let roll = rng.next() * totalWeight;
  let selected = availableIntents[0];
  for (const intent of availableIntents) {
    roll -= intent.weight;
    if (roll <= 0) {
      selected = intent;
      break;
    }
  }

  return {
    type: selected.type,
    damage: Math.floor(selected.damage * dmgMult),
    damageType: selected.damageType,
    hits: selected.hits,
    description: selected.description,
  };
}

export function startPlayerTurn(combat: CombatState, run: RunState, rng: Rng): VisualEvent[] {
  const events: VisualEvent[] = [];

  // Refill energy
  combat.energy = combat.maxEnergy;

  // Reset guard (unless retained)
  combat.guard = 0;

  // ES Regeneration
  if (!combat.tookUnblockedDamageLastTurn && combat.maxEnergyShield > 0) {
    const regen = Math.floor(combat.maxEnergyShield * 0.4);
    combat.energyShield = Math.min(combat.maxEnergyShield, combat.energyShield + regen);
  }
  combat.tookUnblockedDamageLastTurn = false;

  // Decrement cooldowns
  for (const card of [...combat.hand, ...combat.drawPile, ...combat.discardPile]) {
    if (card.cooldown > 0) card.cooldown--;
  }

  // Tick player DoTs
  if (combat.playerIgniteTurns > 0) {
    const dmg = combat.playerIgniteDmg;
    run.hp = Math.max(0, run.hp - dmg);
    combat.playerIgniteTurns--;
    events.push({ type: 'DAMAGE_DEALT', targetId: 'player', amount: dmg, damageType: 'Fire', crit: false, blocked: 0 });
  }
  if (combat.playerBleedTurns > 0) {
    const dmg = combat.playerBleedDmg;
    run.hp = Math.max(0, run.hp - dmg);
    combat.playerBleedTurns--;
    events.push({ type: 'DAMAGE_DEALT', targetId: 'player', amount: dmg, damageType: 'Physical', crit: false, blocked: 0 });
  }
  if (combat.playerPoisonTurns > 0) {
    const dmg = combat.playerPoisonDmg;
    run.hp = Math.max(0, run.hp - dmg);
    combat.playerPoisonTurns--;
    events.push({ type: 'DAMAGE_DEALT', targetId: 'player', amount: dmg, damageType: 'Chaos', crit: false, blocked: 0 });
  }

  // Base HP regen per turn for sustain
  run.hp = Math.min(run.maxHp, run.hp + 2);

  // Reset turn counters
  combat.cardsPlayedThisTurn = 0;
  combat.dodgeUsedThisTurn = false;
  combat.weaponSwapUsedThisTurn = false;
  combat.castOnFreezeTriggered = false;
  combat.firstSpellUsed = false;
  combat.firstAttackUsed = false;
  combat.slyWindowActive = true;

  // Decrement debuffs
  if (combat.playerVulnerable > 0) combat.playerVulnerable--;
  if (combat.playerWeak > 0) combat.playerWeak--;

  // Elemental guard regen (Sorcery Ward)
  if (combat.elementalGuard > 0) {
    combat.elementalGuard += 5;
  }

  // Draw 5 cards
  drawCards(combat, 5, rng);

  return events;
}

export function drawCards(combat: CombatState, count: number, rng: Rng): CardInstance[] {
  const drawn: CardInstance[] = [];
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
    }
    const card = combat.drawPile.pop();
    if (card) {
      combat.hand.push(card);
      drawn.push(card);
    }
  }
  return drawn;
}

export function playCard(
  combat: CombatState,
  run: RunState,
  cardInstanceId: string,
  targetEnemyId: string | undefined,
  rng: Rng,
  attackerModifiers: import('./types').Modifier[],
): { events: VisualEvent[]; success: boolean; error?: string } {
  const events: VisualEvent[] = [];
  const cardIndex = combat.hand.findIndex((c) => c.instanceId === cardInstanceId);
  if (cardIndex === -1) return { events, success: false, error: 'Card not in hand' };

  const cardInstance = combat.hand[cardIndex];
  const cardDef = getCardDef(cardInstance.defId);

  if (cardDef.isQuest) return { events, success: false, error: 'Quest cards cannot be played' };
  if (cardInstance.cooldown > 0) return { events, success: false, error: 'Card is on cooldown' };

  // Check for trigger-only cards (Cast on Freeze)
  const socketedSupports = cardInstance.socketedSupportIds.map((id) => getSupportDef(id));
  const hasTrigger = socketedSupports.some((s) => s.isTrigger);
  if (hasTrigger) return { events, success: false, error: 'This card can only be triggered automatically' };

  // Calculate energy cost
  let energyCost = cardDef.energyCost;
  for (const support of socketedSupports) {
    energyCost += support.energyCostDelta;
  }
  energyCost = Math.max(0, energyCost);

  // Check Lifetap
  const hasLifetap = socketedSupports.some((s) => s.id === 'sup_lifetap');
  const hpCost = hasLifetap ? energyCost * 3 : (cardDef.hpCost ?? 0);

  if (!hasLifetap && combat.energy < energyCost) {
    return { events, success: false, error: 'Not enough Energy' };
  }
  if (hasLifetap && run.hp <= hpCost) {
    return { events, success: false, error: 'Not enough HP' };
  }

  // Check ammo cost
  const ammoCost = cardDef.ammoCost ?? 0;
  if (ammoCost > 0 && combat.ammo < ammoCost) {
    return { events, success: false, error: 'Not enough Ammo' };
  }

  // Pay costs
  if (hasLifetap) {
    run.hp -= hpCost;
  } else {
    combat.energy -= energyCost;
  }
  if (ammoCost > 0) {
    combat.ammo -= ammoCost;
  }

  // Remove from hand
  combat.hand.splice(cardIndex, 1);
  combat.cardsPlayedThisTurn++;

  events.push({ type: 'CARD_PLAYED', cardId: cardDef.id, tags: cardDef.tags, targetId: targetEnemyId });

  // Resolve card effect
  const targets = cardDef.isAoE
    ? combat.enemies.filter((e) => e.hp > 0)
    : targetEnemyId
      ? combat.enemies.filter((e) => e.instanceId === targetEnemyId && e.hp > 0)
      : combat.enemies.filter((e) => e.hp > 0).slice(0, 1);

  const hits = cardDef.hits;
  const repeatCount = socketedSupports.reduce((sum, s) => {
    const repeatMod = s.modifiers.find((m) => m.stat === 'repeat_count');
    return sum + (repeatMod?.value ?? 0);
  }, 0);
  const totalHits = hits * (1 + repeatCount);

  for (let hit = 0; hit < totalHits; hit++) {
    const hitDamageMult = hit >= hits ? 0.6 : 1; // Multistrike repeat at 60%

    for (const target of targets) {
      if (target.hp <= 0) continue;

      const ctx: DamageContext = {
        cardDef,
        cardInstance,
        socketedSupports,
        attackerModifiers,
        target,
        isPlayerTarget: false,
        combat,
        run,
        rng,
      };

      const result = calculateDamage(ctx);
      const scaledResult = { ...result, finalDamage: Math.floor(result.finalDamage * hitDamageMult) };
      const { hpLost, esLost, guardLost, died } = applyDamageToEnemy(target, scaledResult);

      events.push({
        type: 'DAMAGE_DEALT',
        targetId: target.instanceId,
        amount: hpLost + esLost + guardLost,
        damageType: result.damageType,
        crit: result.crit,
        blocked: guardLost + esLost,
      });

      run.stats.totalDamageDealt += hpLost + esLost + guardLost;

      // Apply ailment buildup
      if (target.stunImmunity === 0) {
        target.stunBuildup += result.stunBuildup;
        if (target.stunBuildup >= 100) {
          target.heavyStunned = true;
          target.stunBuildup = 0;
          target.stunImmunity = 1;
          events.push({ type: 'AILMENT_APPLIED', targetId: target.instanceId, ailment: 'stun', triggered: true });
        }
      }
      if (target.freezeImmunity === 0) {
        target.freezeBuildup += result.freezeBuildup;
        if (target.freezeBuildup >= 100) {
          target.frozen = true;
          target.freezeBuildup = 0;
          target.freezeImmunity = 1;
          events.push({ type: 'AILMENT_APPLIED', targetId: target.instanceId, ailment: 'freeze', triggered: true });
        }
      }
      if (target.electrocuteImmunity === 0) {
        target.electrocuteBuildup += result.electrocuteBuildup;
        if (target.electrocuteBuildup >= 100) {
          target.electrocuted = true;
          target.electrocuteBuildup = 0;
          target.electrocuteImmunity = 1;
          events.push({ type: 'AILMENT_APPLIED', targetId: target.instanceId, ailment: 'electrocute', triggered: true });
        }
      }

      // Apply DoTs
      if (cardDef.applyIgnite.turns > 0) {
        target.igniteTurns = Math.max(target.igniteTurns, cardDef.applyIgnite.turns);
        target.igniteDmg = Math.max(target.igniteDmg, cardDef.applyIgnite.damage);
        events.push({ type: 'AILMENT_APPLIED', targetId: target.instanceId, ailment: 'ignite', triggered: false });
      }
      if (cardDef.applyBleed.turns > 0) {
        target.bleedTurns = Math.max(target.bleedTurns, cardDef.applyBleed.turns);
        target.bleedDmg = Math.max(target.bleedDmg, cardDef.applyBleed.damage);
        events.push({ type: 'AILMENT_APPLIED', targetId: target.instanceId, ailment: 'bleed', triggered: false });
      }
      if (cardDef.applyPoison.turns > 0) {
        target.poisonTurns = Math.max(target.poisonTurns, cardDef.applyPoison.turns);
        target.poisonDmg = Math.max(target.poisonDmg, cardDef.applyPoison.damage);
        events.push({ type: 'AILMENT_APPLIED', targetId: target.instanceId, ailment: 'poison', triggered: false });
      }
      if (cardDef.applyDoom > 0) {
        target.doom += cardDef.applyDoom;
        events.push({ type: 'AILMENT_APPLIED', targetId: target.instanceId, ailment: 'doom', triggered: false });
      }
      if (cardDef.applyVulnerable > 0) {
        target.vulnerable += cardDef.applyVulnerable;
      }
      if (cardDef.applyWeak > 0) {
        target.weak += cardDef.applyWeak;
      }

      // Check culling strike
      const cullingMod = [...cardDef.modifiers, ...socketedSupports.flatMap((s) => s.modifiers)].find((m) => m.stat === 'culling_strike');
      if (cullingMod && !target.isBoss) {
        const threshold = cullingMod.value / 100;
        if (target.hp > 0 && target.hp / target.maxHp < threshold) {
          target.hp = 0;
        }
      }

      if (died || target.hp <= 0) {
        events.push({ type: 'ENEMY_DIED', enemyId: target.instanceId });
      }
    }
  }

  // Apply non-damage effects
  if (cardDef.guardGain > 0) {
    let guardGain = cardDef.guardGain;
    for (const m of attackerModifiers) {
      if (m.stat === 'guard_gain' && m.op === 'more') guardGain *= 1 + m.value / 100;
    }
    combat.guard += Math.floor(guardGain);
  }
  if (cardDef.energyShieldGain > 0) {
    combat.energyShield = Math.min(combat.maxEnergyShield, combat.energyShield + cardDef.energyShieldGain);
  }
  if (cardDef.healAmount > 0) {
    run.hp = Math.min(run.maxHp, run.hp + cardDef.healAmount);
  }
  if (cardDef.drawCards > 0) {
    drawCards(combat, cardDef.drawCards, rng);
  }
  if (cardDef.gainEnergy !== 0) {
    combat.energy += cardDef.gainEnergy;
  }
  if (cardDef.gainAmmo !== 0) {
    combat.ammo = Math.min(combat.maxAmmo, combat.ammo + cardDef.gainAmmo);
  }

  // Evasion charges from supports
  for (const support of socketedSupports) {
    if (support.grantsEvasionCharge) {
      combat.evasionCharges++;
    }
  }

  // Self damage
  if (cardDef.selfDamage > 0) {
    run.hp = Math.max(0, run.hp - cardDef.selfDamage);
  }

  // Set cooldown
  let cooldown = cardDef.cooldown;
  for (const support of socketedSupports) {
    cooldown += support.cooldownDelta;
  }
  if (cooldown > 0) {
    cardInstance.cooldown = cooldown;
  }

  // Handle exhaust
  const exhaustAfterPlays = socketedSupports.reduce((max, s) => Math.max(max, s.exhaustAfterPlays), 0);
  if (cardDef.exhausts || (exhaustAfterPlays > 0 && cardInstance.exhaustCount + 1 >= exhaustAfterPlays)) {
    combat.exhaustPile.push(cardInstance);
    cardInstance.exhaustCount++;
  } else if (!cardDef.retain) {
    combat.discardPile.push(cardInstance);
  } else {
    combat.hand.push(cardInstance);
  }

  // Remove dead enemies
  const deadEnemies = combat.enemies.filter((e) => e.hp <= 0);
  for (const dead of deadEnemies) {
    combat.enemies = combat.enemies.filter((e) => e.instanceId !== dead.instanceId);
    run.stats.cardsPlayed++;
  }

  return { events, success: true };
}

export function endPlayerTurn(combat: CombatState, run: RunState, rng: Rng): VisualEvent[] {
  const events: VisualEvent[] = [];

  // Aftershock detonations
  for (const aftershock of combat.aftershocks) {
    const aliveEnemies = combat.enemies.filter((e) => e.hp > 0);
    for (const enemy of aliveEnemies) {
      const { hpLost, esLost, guardLost } = applyDamageToEnemy(enemy, {
        finalDamage: aftershock.damage,
        damageType: aftershock.damageType,
        crit: false,
        blocked: 0,
        hpLost: 0,
        esLost: 0,
        guardLost: 0,
        rawDamage: aftershock.damage,
        stunBuildup: 0,
        freezeBuildup: 0,
        electrocuteBuildup: 0,
      });
      events.push({ type: 'DAMAGE_DEALT', targetId: enemy.instanceId, amount: hpLost + esLost + guardLost, damageType: aftershock.damageType, crit: false, blocked: guardLost + esLost });
    }
  }
  combat.aftershocks = [];

  // Companion attacks
  if (combat.companion && combat.companion.hp > 0) {
    const aliveEnemies = combat.enemies.filter((e) => e.hp > 0);
    if (aliveEnemies.length > 0) {
      const target = aliveEnemies[0];
      const { hpLost, esLost, guardLost } = applyDamageToEnemy(target, {
        finalDamage: combat.companion.damage,
        damageType: 'Physical',
        crit: false,
        blocked: 0,
        hpLost: 0,
        esLost: 0,
        guardLost: 0,
        rawDamage: combat.companion.damage,
        stunBuildup: 0,
        freezeBuildup: 0,
        electrocuteBuildup: 0,
      });
      events.push({ type: 'COMPANION_ACTION', damage: hpLost + esLost + guardLost, targetId: target.instanceId });
    }
  }

  // Doom execution
  for (const enemy of combat.enemies) {
    if (enemy.doom >= enemy.hp + enemy.guard + enemy.energyShield) {
      enemy.hp = 0;
      events.push({ type: 'ENEMY_DIED', enemyId: enemy.instanceId, explosionType: 'Chaos' });
    }
  }

  // Discard hand (except Retain)
  const retained: CardInstance[] = [];
  for (const card of combat.hand) {
    const def = getCardDef(card.defId);
    if (def.retain || card.affliction) {
      retained.push(card);
    } else {
      combat.discardPile.push(card);
    }
  }
  combat.hand = retained;

  return events;
}

export function executeEnemyTurn(combat: CombatState, run: RunState, rng: Rng, enemyDefs: Map<string, EnemyDefinition>, dmgMult: number): VisualEvent[] {
  const events: VisualEvent[] = [];

  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;

    // Tick enemy DoTs
    if (enemy.igniteTurns > 0) {
      const { hpLost } = applyDamageToEnemy(enemy, { finalDamage: enemy.igniteDmg, damageType: 'Fire', crit: false, blocked: 0, hpLost: 0, esLost: 0, guardLost: 0, rawDamage: enemy.igniteDmg, stunBuildup: 0, freezeBuildup: 0, electrocuteBuildup: 0 });
      events.push({ type: 'DAMAGE_DEALT', targetId: enemy.instanceId, amount: hpLost, damageType: 'Fire', crit: false, blocked: 0 });
      enemy.igniteTurns--;
    }
    if (enemy.bleedTurns > 0) {
      const { hpLost } = applyDamageToEnemy(enemy, { finalDamage: enemy.bleedDmg, damageType: 'Physical', crit: false, blocked: 0, hpLost: 0, esLost: 0, guardLost: 0, rawDamage: enemy.bleedDmg, stunBuildup: 0, freezeBuildup: 0, electrocuteBuildup: 0 });
      events.push({ type: 'DAMAGE_DEALT', targetId: enemy.instanceId, amount: hpLost, damageType: 'Physical', crit: false, blocked: 0 });
      enemy.bleedTurns--;
    }
    if (enemy.poisonTurns > 0) {
      const { hpLost } = applyDamageToEnemy(enemy, { finalDamage: enemy.poisonDmg, damageType: 'Chaos', crit: false, blocked: 0, hpLost: 0, esLost: 0, guardLost: 0, rawDamage: enemy.poisonDmg, stunBuildup: 0, freezeBuildup: 0, electrocuteBuildup: 0 });
      events.push({ type: 'DAMAGE_DEALT', targetId: enemy.instanceId, amount: hpLost, damageType: 'Chaos', crit: false, blocked: 0 });
      enemy.poisonTurns--;
    }

    if (enemy.hp <= 0) {
      events.push({ type: 'ENEMY_DIED', enemyId: enemy.instanceId });
      continue;
    }

    // Check lock states
    if (enemy.heavyStunned || enemy.frozen || enemy.electrocuted) {
      enemy.heavyStunned = false;
      enemy.frozen = false;
      enemy.electrocuted = false;
      continue; // Skip intent
    }

    // Decrement immunity timers
    if (enemy.stunImmunity > 0) enemy.stunImmunity--;
    if (enemy.freezeImmunity > 0) enemy.freezeImmunity--;
    if (enemy.electrocuteImmunity > 0) enemy.electrocuteImmunity--;

    // Decrement debuffs
    if (enemy.vulnerable > 0) enemy.vulnerable--;
    if (enemy.weak > 0) enemy.weak--;

    // Execute intent
    if (enemy.intent) {
      const intent = enemy.intent;
      switch (intent.type) {
        case 'attack':
        case 'multi_attack': {
          for (let h = 0; h < intent.hits; h++) {
            let dmg = intent.damage;
            if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
            // Enrage check
            if (enemy.hp / enemy.maxHp < 0.4) dmg = Math.floor(dmg * 1.25);
            const result = applyDamageToPlayer(combat, run, dmg, intent.damageType);
            events.push({ type: 'DAMAGE_DEALT', targetId: 'player', amount: result.hpLost + result.esLost + result.guardLost, damageType: intent.damageType, crit: false, blocked: result.guardLost + result.esLost });
          }
          break;
        }
        case 'slam_aoe': {
          let dmg = intent.damage;
          if (combat.evasionCharges > 0) {
            dmg = Math.floor(dmg * 0.5);
            combat.evasionCharges--;
          }
          const result = applyDamageToPlayer(combat, run, dmg, intent.damageType);
          events.push({ type: 'DAMAGE_DEALT', targetId: 'player', amount: result.hpLost + result.esLost + result.guardLost, damageType: intent.damageType, crit: false, blocked: result.guardLost + result.esLost });
          break;
        }
        case 'guard': {
          enemy.guard += 10;
          break;
        }
        case 'buff': {
          enemy.phase = Math.min(2, enemy.phase + 1);
          break;
        }
        case 'debuff': {
          combat.playerWeak += 1;
          break;
        }
        case 'afflict_card': {
          if (combat.hand.length > 0) {
            const randomCard = combat.hand[Math.floor(rng.next() * combat.hand.length)];
            randomCard.affliction = 'Mana Siphoned';
            events.push({ type: 'AFFLICTION_APPLIED', cardInstanceId: randomCard.instanceId, afflictionName: 'Mana Siphoned' });
          }
          break;
        }
      }
    }

    // Roll next intent
    const def = enemyDefs.get(enemy.defId);
    if (def) {
      enemy.intent = rollEnemyIntent(enemy, def, rng, dmgMult);
    }
  }

  // Remove dead enemies and grant flask charges
  const deadEnemies = combat.enemies.filter((e) => e.hp <= 0);
  for (const dead of deadEnemies) {
    combat.enemies = combat.enemies.filter((e) => e.instanceId !== dead.instanceId);
    // Grant flask charges on kill
    const lifeFlask = run.equipment.life_flask;
    const utilityFlask = run.equipment.utility_flask;
    if (lifeFlask && lifeFlask.charges !== undefined && lifeFlask.maxCharges !== undefined) {
      lifeFlask.charges = Math.min(lifeFlask.maxCharges, lifeFlask.charges + 15);
    }
    if (utilityFlask && utilityFlask.charges !== undefined && utilityFlask.maxCharges !== undefined) {
      utilityFlask.charges = Math.min(utilityFlask.maxCharges, utilityFlask.charges + 15);
    }
  }

  return events;
}

export function checkCombatEnd(combat: CombatState, run: RunState): 'victory' | 'defeat' | 'ongoing' {
  if (run.hp <= 0) return 'defeat';
  if (combat.enemies.filter((e) => e.hp > 0).length === 0) return 'victory';
  return 'ongoing';
}
