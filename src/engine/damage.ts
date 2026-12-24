import type { DamageType, Modifier, Tag, EnemyState, CombatState, RunState, CardInstance } from './types';
import type { CardDefinition, SupportDefinition } from '../content/definitions';
import { Rng } from './rng';

export interface DamageContext {
  cardDef: CardDefinition;
  cardInstance: CardInstance;
  socketedSupports: SupportDefinition[];
  attackerModifiers: Modifier[];
  target: EnemyState | null;
  isPlayerTarget: boolean;
  combat: CombatState;
  run: RunState;
  rng: Rng;
  disableCrit?: boolean;
}

export interface DamageResult {
  finalDamage: number;
  damageType: DamageType;
  crit: boolean;
  blocked: number;
  hpLost: number;
  esLost: number;
  guardLost: number;
  rawDamage: number;
  stunBuildup: number;
  freezeBuildup: number;
  electrocuteBuildup: number;
}

function collectModifiers(ctx: DamageContext): Modifier[] {
  const mods: Modifier[] = [];

  // Card base modifiers
  mods.push(...ctx.cardDef.modifiers);

  // Card affix modifiers
  for (const affix of ctx.cardInstance.affixes) {
    mods.push(...affix.modifiers);
  }

  // Socketed support modifiers
  for (const support of ctx.socketedSupports) {
    mods.push(...support.modifiers);
  }

  // Attacker modifiers (passives, gear, spirits, ascendancy)
  mods.push(...ctx.attackerModifiers);

  // Filter by requiredTags
  return mods.filter((m) => {
    if (!m.requiredTags || m.requiredTags.length === 0) return true;
    return m.requiredTags.some((tag) => ctx.cardDef.tags.includes(tag));
  });
}

function checkCondition(mod: Modifier, ctx: DamageContext): boolean {
  if (!mod.condition) return true;
  const target = ctx.target;
  switch (mod.condition) {
    case 'first_card_turn':
      return ctx.combat.cardsPlayedThisTurn === 0;
    case 'target_frozen':
      return target?.frozen ?? false;
    case 'target_stunned':
      return target?.heavyStunned ?? false;
    case 'target_low_hp':
      return target ? target.hp / target.maxHp < 0.5 : false;
    case 'target_full_hp':
      return target ? target.hp >= target.maxHp : false;
    case 'weapon_set_1':
      return ctx.combat.activeWeaponSet === 1;
    case 'weapon_set_2':
      return ctx.combat.activeWeaponSet === 2;
    default:
      return true;
  }
}

export function calculateDamage(ctx: DamageContext): DamageResult {
  const mods = collectModifiers(ctx).filter((m) => checkCondition(m, ctx));
  const card = ctx.cardDef;

  // Step 1: Base + Flat
  let base = card.baseDamage;
  for (const m of mods) {
    if (m.op === 'flat' && (m.stat === 'damage' || m.stat === 'attack_flat' || m.stat === 'spell_damage_flat')) {
      base += m.value;
    }
  }

  // Step 2: Increased/Reduced (additive)
  let increasedSum = 0;
  for (const m of mods) {
    if (m.op === 'increased' && m.stat === 'damage') {
      increasedSum += m.value;
    }
  }
  const incMult = Math.max(0.1, 1 + increasedSum / 100);

  // Step 3: More/Less (multiplicative)
  let moreMult = 1;
  for (const m of mods) {
    if (m.op === 'more' && (m.stat === 'damage' || m.stat === 'melee_damage' || m.stat === 'spell_damage' || m.stat === 'projectile_damage' || m.stat === 'elemental_damage' || m.stat === 'chaos_damage' || m.stat === 'fire_damage' || m.stat === 'cold_damage' || m.stat === 'lightning_damage' || m.stat === 'bonus_damage')) {
      moreMult *= 1 + m.value / 100;
    }
  }

  let damage = base * incMult * moreMult;

  // Global player damage buff for balance
  damage *= 1.5;

  // Step 4: Critical Strike
  let critChance = 5; // base 5%
  let critMult = 1.5;
  let forceNoCrit = false;
  let forceCrit = false;

  for (const m of mods) {
    if (m.stat === 'crit_chance' && m.op === 'flat') critChance += m.value;
    if (m.stat === 'crit_mult' && m.op === 'flat') critMult += m.value / 100;
    if (m.stat === 'no_crit' && m.op === 'override') forceNoCrit = true;
    if (m.stat === 'guaranteed_crit' && m.op === 'override') forceCrit = true;
  }

  critChance = Math.max(0, Math.min(100, critChance));
  if (forceNoCrit) critChance = 0;

  let crit = false;
  if (!ctx.disableCrit && !forceNoCrit) {
    if (forceCrit) {
      crit = true;
    } else {
      crit = ctx.rng.chance(critChance / 100);
    }
  }
  if (crit) {
    damage *= critMult;
  }

  // Step 5: Attacker/Target status multipliers
  // Attacker Weak
  if (ctx.combat.playerWeak > 0) {
    damage *= 0.75;
  }

  // Target Vulnerable
  if (ctx.target && ctx.target.vulnerable > 0) {
    damage *= 1.5;
  }

  // Target Heavy Stunned
  if (ctx.target && ctx.target.heavyStunned) {
    damage *= 1.3;
  }

  const rawDamage = damage;

  // Step 6: Target Mitigation
  let finalDamage = damage;
  const dmgType = card.damageType;

  if (ctx.target) {
    if (dmgType === 'Physical') {
      const ignoreArmor = mods.some((m) => m.stat === 'ignore_armor' && m.op === 'override');
      if (!ignoreArmor) {
        const armor = ctx.target.armor;
        if (armor >= 0) {
          const mit = Math.min(0.75, armor / (armor + 5 * Math.max(1, rawDamage)));
          finalDamage = rawDamage * (1 - mit);
        } else {
          finalDamage = rawDamage * (1 + Math.min(0.5, Math.abs(armor) * 0.02));
        }
      }
    } else {
      const res = Math.max(-50, Math.min(75, ctx.target.resistances[dmgType] ?? 0));
      finalDamage = rawDamage * (1 - res / 100);
    }
  }

  finalDamage = Math.max(0, Math.floor(finalDamage));

  // Step 7: Calculate ailment buildup
  let stunBuildup = card.applyStunBuildup;
  let freezeBuildup = card.applyFreezeBuildup;
  let electrocuteBuildup = card.applyElectrocuteBuildup;

  for (const m of mods) {
    if (m.stat === 'stun_buildup' && m.op === 'more') stunBuildup *= 1 + m.value / 100;
    if (m.stat === 'freeze_buildup' && m.op === 'more') freezeBuildup *= 1 + m.value / 100;
    if (m.stat === 'electrocute_buildup' && m.op === 'more') electrocuteBuildup *= 1 + m.value / 100;
    if (m.stat === 'ailment_buildup' && m.op === 'more') {
      stunBuildup *= 1 + m.value / 100;
      freezeBuildup *= 1 + m.value / 100;
      electrocuteBuildup *= 1 + m.value / 100;
    }
  }

  // Add damage-based buildup
  if (ctx.target) {
    const threshold = ctx.target.ailmentThreshold;
    if (dmgType === 'Physical' || card.tags.includes('Slam')) {
      stunBuildup += (finalDamage / threshold) * 100;
    }
    if (dmgType === 'Cold') {
      freezeBuildup += (finalDamage / threshold) * 100;
    }
    if (dmgType === 'Lightning') {
      electrocuteBuildup += (finalDamage / threshold) * 100;
    }
  }

  return {
    finalDamage,
    damageType: dmgType,
    crit,
    blocked: 0,
    hpLost: 0,
    esLost: 0,
    guardLost: 0,
    rawDamage: Math.floor(rawDamage),
    stunBuildup: Math.floor(stunBuildup),
    freezeBuildup: Math.floor(freezeBuildup),
    electrocuteBuildup: Math.floor(electrocuteBuildup),
  };
}

export function previewCardResolution(
  cardDef: CardDefinition,
  cardInstance: CardInstance,
  socketedSupports: SupportDefinition[],
  attackerModifiers: Modifier[],
  target: EnemyState | null,
  combat: CombatState,
  run: RunState,
): { minDamage: number; maxDamage: number; avgDamage: number; critChance: number; stunBuildup: number; freezeBuildup: number; electrocuteBuildup: number } {
  const dummyRng = new Rng(0);

  const baseCtx: DamageContext = {
    cardDef,
    cardInstance,
    socketedSupports,
    attackerModifiers,
    target,
    isPlayerTarget: false,
    combat,
    run,
    rng: dummyRng,
    disableCrit: true,
  };

  const baseResult = calculateDamage(baseCtx);

  // Calculate crit chance
  const mods = collectModifiers(baseCtx).filter((m) => checkCondition(m, baseCtx));
  let critChance = 5;
  let critMult = 1.5;
  let forceNoCrit = false;
  for (const m of mods) {
    if (m.stat === 'crit_chance' && m.op === 'flat') critChance += m.value;
    if (m.stat === 'crit_mult' && m.op === 'flat') critMult += m.value / 100;
    if (m.stat === 'no_crit' && m.op === 'override') forceNoCrit = true;
  }
  critChance = Math.max(0, Math.min(100, forceNoCrit ? 0 : critChance));

  const critDamage = Math.floor(baseResult.finalDamage * critMult);

  return {
    minDamage: baseResult.finalDamage,
    maxDamage: critDamage,
    avgDamage: Math.floor(baseResult.finalDamage * (1 - critChance / 100) + critDamage * (critChance / 100)),
    critChance,
    stunBuildup: baseResult.stunBuildup,
    freezeBuildup: baseResult.freezeBuildup,
    electrocuteBuildup: baseResult.electrocuteBuildup,
  };
}

export function applyDamageToEnemy(enemy: EnemyState, result: DamageResult): { hpLost: number; esLost: number; guardLost: number; died: boolean } {
  let remaining = result.finalDamage;
  let guardLost = 0;
  let esLost = 0;
  let hpLost = 0;

  // Guard first
  if (enemy.guard > 0 && remaining > 0) {
    const absorbed = Math.min(enemy.guard, remaining);
    enemy.guard -= absorbed;
    guardLost = absorbed;
    remaining -= absorbed;
  }

  // Energy Shield second
  if (enemy.energyShield > 0 && remaining > 0) {
    const absorbed = Math.min(enemy.energyShield, remaining);
    enemy.energyShield -= absorbed;
    esLost = absorbed;
    remaining -= absorbed;
  }

  // HP last
  if (remaining > 0) {
    hpLost = Math.min(enemy.hp, remaining);
    enemy.hp -= hpLost;
  }

  return { hpLost, esLost, guardLost, died: enemy.hp <= 0 };
}

export function applyDamageToPlayer(combat: CombatState, run: RunState, damage: number, damageType: DamageType): { hpLost: number; esLost: number; guardLost: number; evaded: boolean; companionTook: number } {
  let remaining = damage;
  let guardLost = 0;
  let esLost = 0;
  let hpLost = 0;
  let evaded = false;
  let companionTook = 0;

  // Evasion check
  if (combat.evasionCharges > 0) {
    combat.evasionCharges--;
    evaded = true;
    return { hpLost: 0, esLost: 0, guardLost: 0, evaded: true, companionTook: 0 };
  }

  // Companion intercept
  if (combat.companion && combat.companion.interceptsHits && combat.companion.hp > 0) {
    const interceptAmount = Math.floor(remaining * combat.companion.interceptPct);
    const actualIntercept = Math.min(combat.companion.hp, interceptAmount);
    combat.companion.hp -= actualIntercept;
    companionTook = actualIntercept;
    remaining -= actualIntercept;
  }

  // Guard
  const totalGuard = combat.guard + combat.elementalGuard;
  if (totalGuard > 0 && remaining > 0) {
    const absorbed = Math.min(totalGuard, remaining);
    if (combat.elementalGuard > 0) {
      const elemAbsorbed = Math.min(combat.elementalGuard, absorbed);
      combat.elementalGuard -= elemAbsorbed;
      guardLost += elemAbsorbed;
      remaining -= elemAbsorbed;
    }
    if (remaining > 0 && combat.guard > 0) {
      const guardAbsorbed = Math.min(combat.guard, remaining);
      combat.guard -= guardAbsorbed;
      guardLost += guardAbsorbed;
      remaining -= guardAbsorbed;
    }
  }

  // Energy Shield
  if (combat.energyShield > 0 && remaining > 0) {
    const absorbed = Math.min(combat.energyShield, remaining);
    combat.energyShield -= absorbed;
    esLost = absorbed;
    remaining -= absorbed;
  }

  // HP
  if (remaining > 0) {
    hpLost = Math.min(run.hp, remaining);
    run.hp -= hpLost;
  }

  if (esLost > 0 || hpLost > 0) {
    combat.tookUnblockedDamageLastTurn = true;
  }

  return { hpLost, esLost, guardLost, evaded, companionTook };
}
