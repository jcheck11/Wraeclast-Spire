import { z } from 'zod';
import type { Modifier } from '../engine/types';

export const TagSchema = z.enum([
  'Attack', 'Spell', 'Melee', 'Projectile', 'AoE', 'Strike', 'Slam',
  'Physical', 'Fire', 'Cold', 'Lightning', 'Chaos',
  'Minion', 'Curse', 'Guard', 'Movement', 'Sly', 'Ammo', 'Spirit',
]);

export const ModifierSchema: z.ZodType<Modifier> = z.object({
  id: z.string(),
  source: z.string(),
  stat: z.string(),
  op: z.enum(['flat', 'increased', 'more', 'override']),
  value: z.number(),
  requiredTags: z.array(TagSchema).optional(),
  condition: z.enum([
    'first_card_turn', 'target_frozen', 'target_stunned',
    'target_low_hp', 'target_full_hp', 'weapon_set_1', 'weapon_set_2',
  ]).optional(),
});

export const CardDefSchema = z.object({
  id: z.string(),
  classId: z.enum(['titan', 'necromancer', 'mercenary', 'neutral']),
  name: z.string(),
  rarity: z.enum(['Normal', 'Uncommon', 'Magic', 'Rare', 'Unique']),
  cost: z.number().int().min(0).max(5),
  tags: z.array(TagSchema),
  damageType: z.enum(['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos']).optional(),
  damage: z.number().optional(),
  times: z.number().int().min(1).max(5).optional(),
  targets: z.enum(['one', 'all']).default('one'),
  guard: z.number().optional(),
  draw: z.number().int().optional(),
  heal: z.number().optional(),
  energyGain: z.number().optional(),
  ammoGain: z.number().optional(),
  applyDoom: z.number().optional(),
  vuln: z.number().optional(),
  healPerKill: z.number().optional(),
  isQuest: z.boolean().default(false),
  questGoal: z.number().int().optional(),
  questTrack: z.string().optional(),
  exhausts: z.boolean().default(false),
  retains: z.boolean().default(false),
  sockets: z.number().int().min(1).max(2).default(1),
  text: z.string(),
});
export type CardDef = z.infer<typeof CardDefSchema>;

export const SupportDefSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.enum(['red', 'green', 'blue']),
  requiredTags: z.array(TagSchema),
  excludedTags: z.array(TagSchema),
  spiritCostDelta: z.number().default(0),
  costDelta: z.number().default(0),
  extraRepeat: z.number().int().default(0),
  chainBounce: z.boolean().default(false),
  fork: z.boolean().default(false),
  convertsToChaos: z.boolean().default(false),
  triggerOnFreeze: z.boolean().default(false),
  triggerCastOnFreeze: z.boolean().default(false),
  cullPct: z.number().default(0),
  cullPctBoss: z.number().default(0),
  grantsEvasion: z.boolean().default(false),
  aoeConversionPct: z.number().default(0),
  cooldown: z.number().default(0),
  exhaustAfterPlays: z.number().optional(),
  modifiers: z.array(ModifierSchema),
  gatedByArchive: z.boolean().default(false),
  text: z.string(),
});
export type SupportDef = z.infer<typeof SupportDefSchema>;

export const CompanionDefSchema = z.object({
  hp: z.number(),
  damage: z.number(),
  shots: z.number().default(1),
  interceptsHits: z.boolean().default(false),
  interceptRatio: z.number().default(1),
  applyIgnite: z.number().default(0),
  isStationary: z.boolean().default(false),
  respawnTimer: z.number().default(0),
});

export const SpiritDefSchema = z.object({
  id: z.string(),
  classId: z.enum(['titan', 'necromancer', 'mercenary']),
  name: z.string(),
  spiritCost: z.number(),
  healOnTick: z.number().default(0),
  tickEveryTurns: z.number().default(0),
  gainArmorOnStun: z.number().default(0),
  esOnKill: z.number().default(0),
  doomPerTurn: z.number().default(0),
  enemiesStartWeak: z.boolean().default(false),
  weakTurns: z.number().default(0),
  thunderOnKill: z.number().default(0),
  evadeEveryTurns: z.number().default(0),
  retaliate: z.number().default(0),
  ammoOnFreeze: z.boolean().default(false),
  ailmentThresholdReduction: z.number().default(0),
  overkillIgnite: z.boolean().default(false),
  companion: CompanionDefSchema.optional(),
  modifiers: z.array(ModifierSchema),
  text: z.string(),
});
export type SpiritDef = z.infer<typeof SpiritDefSchema>;

export const PassiveNodeSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(['origin', 'minor', 'notable', 'keystone']),
  sector: z.enum(['titan', 'mercenary', 'necromancer', 'shared']),
  radius: z.number(),
  angle: z.number(),
  text: z.string(),
  modifiers: z.array(ModifierSchema),
  connections: z.array(z.string()),
});
export type PassiveNode = z.infer<typeof PassiveNodeSchema>;

export const AscendancyNodeSchema = z.object({
  id: z.string(),
  name: z.string(),
  points: z.literal(2),
  text: z.string(),
  modifiers: z.array(ModifierSchema),
  special: z.string().optional(),
});

export const AscendancySchema = z.object({
  id: z.enum(['earthshaker', 'warbringer', 'lich', 'infernalist', 'tactician', 'witchhunter']),
  classId: z.enum(['titan', 'necromancer', 'mercenary']),
  name: z.string(),
  nodes: z.array(AscendancyNodeSchema).length(4),
});
export type Ascendancy = z.infer<typeof AscendancySchema>;

export const WaystoneModSchema = z.object({
  id: z.string(),
  name: z.string(),
  slot: z.enum(['prefix', 'suffix']),
  effect: z.string(),
  shardBonusPct: z.number(),
});
export type WaystoneMod = z.infer<typeof WaystoneModSchema>;

export const EnemyIntentDefSchema = z.object({
  kind: z.enum(['attack', 'multi_attack', 'slam_aoe', 'guard', 'buff', 'debuff', 'afflict_card']),
  damage: z.number().default(0),
  times: z.number().int().default(1),
  guard: z.number().default(0),
  telegraphTurns: z.number().int().default(0),
});

export const EnemyDefSchema = z.object({
  id: z.string(),
  act: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  biome: z.enum(['A', 'B', 'any']),
  tier: z.enum(['standard', 'elite', 'boss']),
  name: z.string(),
  hp: z.number(),
  damage: z.number(),
  armor: z.number().default(0),
  esPct: z.number().default(0),
  ailmentThreshold: z.number(),
  intentPool: z.array(EnemyIntentDefSchema).min(1),
  phase2: z.boolean().default(false),
  rig: z.string(),
});
export type EnemyDef = z.infer<typeof EnemyDefSchema>;

export const RareModSchema = z.object({
  id: z.string(),
  name: z.string(),
  effect: z.string(),
  hpMult: z.number().default(1),
  dmgMult: z.number().default(1),
});
export type RareMod = z.infer<typeof RareModSchema>;

export const AffixDefSchema = z.object({
  id: z.string(),
  name: z.string(),
  isPrefix: z.boolean(),
  onCard: z.boolean(),
  onGear: z.boolean(),
  modifiers: z.array(ModifierSchema),
});

export const ItemDefSchema = z.object({
  id: z.string(),
  name: z.string(),
  slot: z.enum(['weapon', 'armor', 'amulet', 'ring', 'life_flask', 'utility_flask']),
  unique: z.boolean().default(false),
  affixCount: z.number().int().default(2),
  flask: z.object({
    maxCharges: z.number(),
    chargesPerUse: z.number(),
    restore: z.number().optional(),
    utilityBuff: z.string().optional(),
    utilityArmor: z.number().default(0),
    utilityEnergy: z.number().default(0),
    utilityAilment: z.number().default(0),
    cures: z.array(z.string()).default([]),
  }).optional(),
  modifiers: z.array(ModifierSchema),
  text: z.string(),
});
export type ItemDef = z.infer<typeof ItemDefSchema>;

export const BlessingSchema = z.object({
  id: z.string(),
  name: z.string(),
  upside: z.string(),
  downside: z.string(),
  maxHpDelta: z.number().default(0),
  maxEnergyDelta: z.number().default(0),
  gold: z.number().default(0),
  startCorrodedCards: z.number().default(0),
  modifiers: z.array(ModifierSchema).default([]),
});

export const AncientSchema = z.object({
  id: z.string(),
  act: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  name: z.string(),
  blessings: z.array(BlessingSchema).length(3),
});
export type Ancient = z.infer<typeof AncientSchema>;

export const EventOptionSchema = z.object({
  text: z.string(),
  hpDelta: z.number().default(0),
  maxHpDelta: z.number().default(0),
  goldDelta: z.number().default(0),
  currency: z.string().optional(),
  currencyCount: z.number().default(0),
  addCardId: z.string().optional(),
  removeRandomCard: z.boolean().default(false),
  addAffliction: z.boolean().default(false),
  addRelicId: z.string().optional(),
  passivePoint: z.number().default(0),
});

export const EventDefSchema = z.object({
  id: z.string(),
  act: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  name: z.string(),
  text: z.string(),
  options: z.array(EventOptionSchema).min(2).max(3),
});
export type EventDef = z.infer<typeof EventDefSchema>;

export const ArchiveUpgradeSchema = z.object({
  id: z.string(),
  name: z.string(),
  kind: z.enum(['biome', 'gem_pool', 'unique_pool', 'currency_satchel', 'respec_wells']),
  cost: z.number(),
  tier: z.number().default(0),
  text: z.string(),
});
export type ArchiveUpgrade = z.infer<typeof ArchiveUpgradeSchema>;

export const AfflictionDefSchema = z.object({
  id: z.string(),
  name: z.string(),
  penalty: z.string(),
  energyDelta: z.number().default(0),
  costDelta: z.number().default(0),
  damageOnTurnEnd: z.number().default(0),
  unplayable: z.boolean().default(false),
  retain: z.boolean().default(false),
});
export type AfflictionDef = z.infer<typeof AfflictionDefSchema>;
