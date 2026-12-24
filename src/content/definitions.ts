import type { Tag, DamageType, Rarity, ClassId, AscendancyId, CurrencyId, Modifier } from '../engine/types';

export interface CardDefinition {
  id: string;
  name: string;
  classId: ClassId | 'neutral';
  rarity: Rarity;
  tags: Tag[];
  energyCost: number;
  ammoCost?: number;
  hpCost?: number;
  description: string;
  flavorText?: string;
  baseDamage: number;
  damageType: DamageType;
  hits: number;
  isAoE: boolean;
  guardGain: number;
  energyShieldGain: number;
  healAmount: number;
  drawCards: number;
  gainEnergy: number;
  gainAmmo: number;
  applyStunBuildup: number;
  applyFreezeBuildup: number;
  applyElectrocuteBuildup: number;
  applyIgnite: { damage: number; turns: number };
  applyBleed: { damage: number; turns: number };
  applyPoison: { damage: number; turns: number };
  applyDoom: number;
  applyVulnerable: number;
  applyWeak: number;
  selfDamage: number;
  exhausts: boolean;
  retain: boolean;
  innate: boolean;
  cooldown: number;
  sly: boolean;
  modifiers: Modifier[];
  defaultSockets: number;
  isQuest: boolean;
  questDescription?: string;
  questTarget?: number;
  transformsInto?: string;
  isStarter: boolean;
}

export interface SupportDefinition {
  id: string;
  name: string;
  color: 'red' | 'green' | 'blue';
  description: string;
  requiredTags: Tag[];
  excludedTags: Tag[];
  modifiers: Modifier[];
  energyCostDelta: number;
  spiritCostDelta: number;
  grantsEvasionCharge: boolean;
  cooldownDelta: number;
  exhaustAfterPlays: number;
  isTrigger: boolean;
  triggerCondition?: 'on_freeze';
  availableFromStart: boolean;
}

export interface SpiritDefinition {
  id: string;
  name: string;
  classId: ClassId;
  spiritCost: number;
  description: string;
  tags: Tag[];
  modifiers: Modifier[];
  companionDef?: {
    name: string;
    maxHp: number;
    damage: number;
    interceptsHits: boolean;
    interceptPct: number;
    respawnTurns: number;
    isStationary: boolean;
    attackDamage: number;
    attackHits: number;
    attackDamageType: DamageType;
  };
  onKillEffect?: 'explode_ignite' | 'herald_thunder' | 'grim_feast' | 'contagion';
  onTurnEffect?: 'heal_cure' | 'apply_doom' | 'evasion_charge' | 'restore_ammo' | 'ballista_fire' | 'enfeeble';
  auraEffect?: 'ailment_threshold_debuff' | 'armor_on_stun' | 'less_damage';
}

export interface PassiveNodeDefinition {
  id: string;
  name: string;
  type: 'origin' | 'minor' | 'notable' | 'keystone';
  sector: 'str' | 'dex' | 'int' | 'hybrid_str_dex' | 'hybrid_dex_int' | 'hybrid_int_str' | 'center';
  x: number;
  y: number;
  radius: number;
  angle: number;
  connections: string[];
  description: string;
  modifiers: Modifier[];
  classOrigin?: ClassId;
  isWeaponSetExclusive: boolean;
}

export interface AscendancyNodeDefinition {
  id: string;
  name: string;
  ascendancyId: AscendancyId;
  tier: number;
  cost: number;
  description: string;
  modifiers: Modifier[];
  specialEffect?: string;
}

export interface AscendancyDefinition {
  id: AscendancyId;
  name: string;
  classId: ClassId;
  description: string;
  nodeIds: string[];
}

export interface WaystoneModDefinition {
  id: string;
  name: string;
  slot: 'prefix' | 'suffix';
  description: string;
  effect: string;
  rewardBonus: number;
}

export interface EnemyDefinition {
  id: string;
  name: string;
  act: 1 | 2 | 3;
  biomeVariant: 'A' | 'B' | 'both';
  tier: 'standard' | 'elite' | 'boss';
  baseHp: number;
  baseDamage: number;
  armor: number;
  energyShield: number;
  resistances: Record<DamageType, number>;
  ailmentThreshold: number;
  intents: EnemyIntentDefinition[];
  description: string;
}

export interface EnemyIntentDefinition {
  type: 'attack' | 'multi_attack' | 'slam_aoe' | 'guard' | 'buff' | 'debuff' | 'afflict_card';
  damage: number;
  damageType: DamageType;
  hits: number;
  weight: number;
  description: string;
  minPhase: number;
}

export interface RareModDefinition {
  id: string;
  name: string;
  description: string;
  modifiers: Modifier[];
  onDeathEffect?: 'volatile' | 'soul_eater' | 'vampiric';
  onHitEffect?: 'frostweaver' | 'hexer';
  statEffect?: 'hasted' | 'mana_siphoner' | 'armored';
}

export interface ItemBaseDefinition {
  id: string;
  name: string;
  slot: 'weapon' | 'armor' | 'amulet' | 'ring' | 'life_flask' | 'utility_flask';
  baseModifiers: Modifier[];
  description: string;
}

export interface UniqueItemDefinition {
  id: string;
  name: string;
  baseId: string;
  slot: 'weapon' | 'armor' | 'amulet' | 'ring' | 'life_flask' | 'utility_flask';
  uniqueModifiers: Modifier[];
  description: string;
  flavorText: string;
  requiredLevel: number;
}

export interface AffixDefinition {
  id: string;
  name: string;
  slot: 'prefix' | 'suffix';
  tier: number;
  modifiers: Modifier[];
  applicableTo: ('card' | 'weapon' | 'armor' | 'amulet' | 'ring' | 'life_flask' | 'utility_flask')[];
}

export interface AncientDefinition {
  id: string;
  name: string;
  act: 1 | 2 | 3;
  biomeVariant: 'A' | 'B';
  description: string;
  blessings: BlessingDefinition[];
}

export interface BlessingDefinition {
  id: string;
  name: string;
  description: string;
  upside: string;
  downside: string;
  modifiers: Modifier[];
  specialEffect?: string;
}

export interface EventDefinition {
  id: string;
  act: 1 | 2 | 3;
  title: string;
  description: string;
  options: EventOptionDefinition[];
}

export interface EventOptionDefinition {
  label: string;
  description: string;
  upside: string;
  downside: string;
  effects: EventEffect[];
}

export interface EventEffect {
  kind: 'hp' | 'gold' | 'max_hp' | 'card' | 'curse_card' | 'quest_card' | 'relic' | 'currency' | 'affliction' | 'heal' | 'remove_card';
  value: number;
  cardId?: string;
  currencyId?: CurrencyId;
  description: string;
}

export interface ArchiveUpgradeDefinition {
  id: string;
  name: string;
  description: string;
  cost: number;
  category: 'biome' | 'gem_pool' | 'unique_pool' | 'currency_satchel' | 'respec_wells';
  tier: number;
  effect: string;
}

export interface ClassDefinition {
  id: ClassId;
  name: string;
  description: string;
  baseHp: number;
  baseEnergyShield: number;
  baseSpirit: number;
  baseEnergy: number;
  baseAmmo: number;
  startingDeckIds: string[];
  startingRelicId?: string;
  color: string;
}
