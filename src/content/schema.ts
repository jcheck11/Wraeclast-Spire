import { z } from 'zod';

const TagSchema = z.enum([
  'Attack', 'Spell', 'Melee', 'Projectile', 'AoE', 'Strike', 'Slam',
  'Physical', 'Fire', 'Cold', 'Lightning', 'Chaos',
  'Minion', 'Curse', 'Guard', 'Movement', 'Sly', 'Ammo', 'Spirit',
]);

const DamageTypeSchema = z.enum(['Physical', 'Fire', 'Cold', 'Lightning', 'Chaos']);
const RaritySchema = z.enum(['Normal', 'Magic', 'Rare', 'Unique']);
const ClassIdSchema = z.enum(['titan', 'necromancer', 'mercenary']);
const AscendancyIdSchema = z.enum(['earthshaker', 'warbringer', 'lich', 'infernalist', 'tactician', 'witchhunter']);
const CurrencyIdSchema = z.enum(['transmute', 'augment', 'regal', 'chaos', 'jeweller', 'vaal']);

const ModifierSchema = z.object({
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

export const CardDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  classId: z.union([ClassIdSchema, z.literal('neutral')]),
  rarity: RaritySchema,
  tags: z.array(TagSchema),
  energyCost: z.number().min(0),
  ammoCost: z.number().min(0).optional(),
  hpCost: z.number().min(0).optional(),
  description: z.string(),
  flavorText: z.string().optional(),
  baseDamage: z.number().min(0),
  damageType: DamageTypeSchema,
  hits: z.number().min(1),
  isAoE: z.boolean(),
  guardGain: z.number().min(0),
  energyShieldGain: z.number().min(0),
  healAmount: z.number().min(0),
  drawCards: z.number().min(0),
  gainEnergy: z.number(),
  gainAmmo: z.number(),
  applyStunBuildup: z.number().min(0),
  applyFreezeBuildup: z.number().min(0),
  applyElectrocuteBuildup: z.number().min(0),
  applyIgnite: z.object({ damage: z.number(), turns: z.number() }),
  applyBleed: z.object({ damage: z.number(), turns: z.number() }),
  applyPoison: z.object({ damage: z.number(), turns: z.number() }),
  applyDoom: z.number().min(0),
  applyVulnerable: z.number().min(0),
  applyWeak: z.number().min(0),
  selfDamage: z.number().min(0),
  exhausts: z.boolean(),
  retain: z.boolean(),
  innate: z.boolean(),
  cooldown: z.number().min(0),
  sly: z.boolean(),
  modifiers: z.array(ModifierSchema),
  defaultSockets: z.number().min(0).max(4),
  isQuest: z.boolean(),
  questDescription: z.string().optional(),
  questTarget: z.number().optional(),
  transformsInto: z.string().optional(),
  isStarter: z.boolean(),
});

export const SupportDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  color: z.enum(['red', 'green', 'blue']),
  description: z.string(),
  requiredTags: z.array(TagSchema),
  excludedTags: z.array(TagSchema),
  modifiers: z.array(ModifierSchema),
  energyCostDelta: z.number(),
  spiritCostDelta: z.number(),
  grantsEvasionCharge: z.boolean(),
  cooldownDelta: z.number(),
  exhaustAfterPlays: z.number(),
  isTrigger: z.boolean(),
  triggerCondition: z.literal('on_freeze').optional(),
  availableFromStart: z.boolean(),
});

export const SpiritDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  classId: ClassIdSchema,
  spiritCost: z.number().min(0),
  description: z.string(),
  tags: z.array(TagSchema),
  modifiers: z.array(ModifierSchema),
  companionDef: z.object({
    name: z.string(),
    maxHp: z.number(),
    damage: z.number(),
    interceptsHits: z.boolean(),
    interceptPct: z.number(),
    respawnTurns: z.number(),
    isStationary: z.boolean(),
    attackDamage: z.number(),
    attackHits: z.number(),
    attackDamageType: DamageTypeSchema,
  }).optional(),
  onKillEffect: z.enum(['explode_ignite', 'herald_thunder', 'grim_feast', 'contagion']).optional(),
  onTurnEffect: z.enum(['heal_cure', 'apply_doom', 'evasion_charge', 'restore_ammo', 'ballista_fire', 'enfeeble']).optional(),
  auraEffect: z.enum(['ailment_threshold_debuff', 'armor_on_stun', 'less_damage']).optional(),
});

export const PassiveNodeDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.enum(['origin', 'minor', 'notable', 'keystone']),
  sector: z.enum(['str', 'dex', 'int', 'hybrid_str_dex', 'hybrid_dex_int', 'hybrid_int_str', 'center']),
  x: z.number(),
  y: z.number(),
  radius: z.number(),
  angle: z.number(),
  connections: z.array(z.string()),
  description: z.string(),
  modifiers: z.array(ModifierSchema),
  classOrigin: ClassIdSchema.optional(),
  isWeaponSetExclusive: z.boolean(),
});

export const AscendancyNodeDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  ascendancyId: AscendancyIdSchema,
  tier: z.number().min(1).max(4),
  cost: z.number().min(0),
  description: z.string(),
  modifiers: z.array(ModifierSchema),
  specialEffect: z.string().optional(),
});

export const AscendancyDefinitionSchema = z.object({
  id: AscendancyIdSchema,
  name: z.string().min(1),
  classId: ClassIdSchema,
  description: z.string(),
  nodeIds: z.array(z.string()),
});

export const WaystoneModDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slot: z.enum(['prefix', 'suffix']),
  description: z.string(),
  effect: z.string(),
  rewardBonus: z.number(),
});

export const EnemyIntentDefinitionSchema = z.object({
  type: z.enum(['attack', 'multi_attack', 'slam_aoe', 'guard', 'buff', 'debuff', 'afflict_card']),
  damage: z.number(),
  damageType: DamageTypeSchema,
  hits: z.number().min(1),
  weight: z.number().min(0),
  description: z.string(),
  minPhase: z.number().min(1),
});

export const EnemyDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  act: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  biomeVariant: z.enum(['A', 'B', 'both']),
  tier: z.enum(['standard', 'elite', 'boss']),
  baseHp: z.number().min(1),
  baseDamage: z.number().min(0),
  armor: z.number(),
  energyShield: z.number().min(0),
  resistances: z.record(DamageTypeSchema, z.number()),
  ailmentThreshold: z.number().min(1),
  intents: z.array(EnemyIntentDefinitionSchema),
  description: z.string(),
});

export const RareModDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  modifiers: z.array(ModifierSchema),
  onDeathEffect: z.enum(['volatile', 'soul_eater', 'vampiric']).optional(),
  onHitEffect: z.enum(['frostweaver', 'hexer']).optional(),
  statEffect: z.enum(['hasted', 'mana_siphoner', 'armored']).optional(),
});

export const ItemBaseDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slot: z.enum(['weapon', 'armor', 'amulet', 'ring', 'life_flask', 'utility_flask']),
  baseModifiers: z.array(ModifierSchema),
  description: z.string(),
});

export const UniqueItemDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  baseId: z.string(),
  slot: z.enum(['weapon', 'armor', 'amulet', 'ring', 'life_flask', 'utility_flask']),
  uniqueModifiers: z.array(ModifierSchema),
  description: z.string(),
  flavorText: z.string(),
  requiredLevel: z.number(),
});

export const AffixDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slot: z.enum(['prefix', 'suffix']),
  tier: z.number().min(1),
  modifiers: z.array(ModifierSchema),
  applicableTo: z.array(z.enum(['card', 'weapon', 'armor', 'amulet', 'ring', 'life_flask', 'utility_flask'])),
});

export const BlessingDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  upside: z.string(),
  downside: z.string(),
  modifiers: z.array(ModifierSchema),
  specialEffect: z.string().optional(),
});

export const AncientDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  act: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  biomeVariant: z.enum(['A', 'B']),
  description: z.string(),
  blessings: z.array(BlessingDefinitionSchema).length(3),
});

export const EventEffectSchema = z.object({
  kind: z.enum(['hp', 'gold', 'max_hp', 'card', 'curse_card', 'quest_card', 'relic', 'currency', 'affliction', 'heal', 'remove_card']),
  value: z.number(),
  cardId: z.string().optional(),
  currencyId: CurrencyIdSchema.optional(),
  description: z.string(),
});

export const EventOptionDefinitionSchema = z.object({
  label: z.string(),
  description: z.string(),
  upside: z.string(),
  downside: z.string(),
  effects: z.array(EventEffectSchema),
});

export const EventDefinitionSchema = z.object({
  id: z.string().min(1),
  act: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  title: z.string(),
  description: z.string(),
  options: z.array(EventOptionDefinitionSchema).min(2),
});

export const ArchiveUpgradeDefinitionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  cost: z.number().min(0),
  category: z.enum(['biome', 'gem_pool', 'unique_pool', 'currency_satchel', 'respec_wells']),
  tier: z.number().min(1),
  effect: z.string(),
});

export const ClassDefinitionSchema = z.object({
  id: ClassIdSchema,
  name: z.string().min(1),
  description: z.string(),
  baseHp: z.number().min(1),
  baseEnergyShield: z.number().min(0),
  baseSpirit: z.number().min(0),
  baseEnergy: z.number().min(1),
  baseAmmo: z.number().min(0),
  startingDeckIds: z.array(z.string()),
  startingRelicId: z.string().optional(),
  color: z.string(),
});
