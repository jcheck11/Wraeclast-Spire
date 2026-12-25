export type ClassId = 'titan' | 'necromancer' | 'mercenary';
export type AscendancyId =
  | 'earthshaker' | 'warbringer'
  | 'lich' | 'infernalist'
  | 'tactician' | 'witchhunter';

export type Tag =
  | 'Attack' | 'Spell' | 'Melee' | 'Projectile' | 'AoE' | 'Strike' | 'Slam'
  | 'Physical' | 'Fire' | 'Cold' | 'Lightning' | 'Chaos'
  | 'Minion' | 'Curse' | 'Guard' | 'Movement' | 'Sly' | 'Ammo' | 'Spirit';

export type Rarity = 'Normal' | 'Magic' | 'Rare' | 'Unique';
export type DamageType = 'Physical' | 'Fire' | 'Cold' | 'Lightning' | 'Chaos';
export type CurrencyId = 'transmute' | 'augment' | 'regal' | 'chaos' | 'jeweller' | 'vaal';

export interface RngStreams {
  seed: string;
  map: number;
  loot: number;
  combat: number;
  event: number;
}

export interface Modifier {
  id: string;
  source: string;
  stat: string;
  op: 'flat' | 'increased' | 'more' | 'override';
  value: number;
  requiredTags?: Tag[];
  condition?:
    | 'first_card_turn'
    | 'target_frozen'
    | 'target_stunned'
    | 'target_low_hp'
    | 'target_full_hp'
    | 'weapon_set_1'
    | 'weapon_set_2';
}

export interface MetaProfile {
  version: number;
  atlasShards: number;
  highestTierCleared: number;
  classAscendancyPoints: Record<ClassId, number>;
  unlockedArchiveIds: string[];
  totalRuns: number;
  totalVictories: number;
  bestEndlessWave: number;
}

export interface WaystoneConfig {
  tier: number;
  modifierIds: string[];
  corrupted: boolean;
  bonusRewardMult: number;
  startingBonus?: 'corrupted_3socket_card' | 'unique_gear';
}

export interface PassiveTreeState {
  unspentPoints: number;
  allocatedShared: string[];
  allocatedSet1: string[];
  allocatedSet2: string[];
  freeRespecsRemaining: number;
}

export interface CardAffix {
  id: string;
  name: string;
  slot: 'prefix' | 'suffix';
  modifiers: Modifier[];
}

export interface EquipmentItem {
  instanceId: string;
  defId: string;
  name: string;
  slot: 'weapon' | 'armor' | 'amulet' | 'ring' | 'life_flask' | 'utility_flask';
  rarity: Rarity;
  affixes: CardAffix[];
  corrupted: boolean;
  charges?: number;
  maxCharges?: number;
  chargesPerUse?: number;
}

export interface CardInstance {
  instanceId: string;
  defId: string;
  rarity: Rarity;
  maxSockets: number;
  socketedSupportIds: string[];
  affixes: CardAffix[];
  corrupted: boolean;
  cooldown: number;
  exhaustCount: number;
  affliction: string | null;
  questProgress?: number;
  questTarget?: number;
  transformedIntoDefId?: string;
}

export interface EnemyState {
  instanceId: string;
  defId: string;
  name: string;
  hp: number;
  maxHp: number;
  guard: number;
  energyShield: number;
  maxEnergyShield: number;
  armor: number;
  resistances: Record<DamageType, number>;
  ailmentThreshold: number;
  stunBuildup: number;
  freezeBuildup: number;
  electrocuteBuildup: number;
  igniteTurns: number;
  igniteDmg: number;
  bleedTurns: number;
  bleedDmg: number;
  poisonTurns: number;
  poisonDmg: number;
  doom: number;
  heavyStunned: boolean;
  frozen: boolean;
  electrocuted: boolean;
  stunImmunity: number;
  freezeImmunity: number;
  electrocuteImmunity: number;
  vulnerable: number;
  weak: number;
  rareModIds: string[];
  intent: EnemyIntent | null;
  isElite: boolean;
  isBoss: boolean;
  phase: number;
}

export interface EnemyIntent {
  type: 'attack' | 'multi_attack' | 'slam_aoe' | 'guard' | 'buff' | 'debuff' | 'afflict_card';
  damage: number;
  damageType: DamageType;
  hits: number;
  description: string;
}

export interface CompanionState {
  defId: string;
  name: string;
  hp: number;
  maxHp: number;
  damage: number;
  interceptsHits: boolean;
  interceptPct: number;
  respawnTurns: number;
  isStationary: boolean;
}

export interface CombatState {
  enemies: EnemyState[];
  drawPile: CardInstance[];
  hand: CardInstance[];
  discardPile: CardInstance[];
  exhaustPile: CardInstance[];
  energy: number;
  maxEnergy: number;
  guard: number;
  energyShield: number;
  maxEnergyShield: number;
  ammo: number;
  maxAmmo: number;
  evasionCharges: number;
  activeWeaponSet: 1 | 2;
  turn: number;
  cardsPlayedThisTurn: number;
  dodgeUsedThisTurn: boolean;
  weaponSwapUsedThisTurn: boolean;
  tookUnblockedDamageLastTurn: boolean;
  companion: CompanionState | null;
  actionQueue: QueuedAction[];
  queueDepth: number;
  playerIgniteTurns: number;
  playerIgniteDmg: number;
  playerBleedTurns: number;
  playerBleedDmg: number;
  playerPoisonTurns: number;
  playerPoisonDmg: number;
  playerVulnerable: number;
  playerWeak: number;
  elementalGuard: number;
  aftershocks: { damage: number; damageType: DamageType }[];
  castOnFreezeTriggered: boolean;
  firstSpellUsed: boolean;
  firstAttackUsed: boolean;
  slyWindowActive: boolean;
  legionBuff: { armorBonus: number; energyBonus: number; ailmentBonus: number; cureDots: boolean } | null;
}

export interface QueuedAction {
  kind: 'card' | 'aftershock' | 'companion' | 'dot' | 'doom' | 'trigger';
  cardInstanceId?: string;
  targetEnemyId?: string;
  damage?: number;
  damageType?: DamageType;
  description: string;
}

export interface MapNode {
  id: string;
  row: number;
  col: number;
  type: 'combat' | 'elite' | 'event' | 'campfire' | 'merchant' | 'treasure' | 'boss';
  connections: string[];
  visited: boolean;
}

export interface ActMapGraph {
  nodes: MapNode[];
  currentNodeId: string | null;
  act: 1 | 2 | 3;
  biomeVariant: 'A' | 'B';
}

export interface RewardBundle {
  gold: number;
  cardChoices: string[];
  supportChoices: string[];
  currencyDrop: CurrencyId | null;
  equipmentDrop: EquipmentItem | null;
  claimed: boolean;
}

export interface EventState {
  eventId: string;
  title: string;
  description: string;
  options: EventOption[];
}

export interface EventOption {
  label: string;
  description: string;
  effect: string;
}

export interface MerchantState {
  inventory: MerchantItem[];
  removeCardCost: number;
  removalsPurchased: number;
}

export interface MerchantItem {
  kind: 'card' | 'support' | 'equipment' | 'currency';
  defId: string;
  price: number;
  sold: boolean;
}

export interface RunState {
  schemaVersion: number;
  phase:
    | 'ancient_intro' | 'map' | 'combat' | 'reward'
    | 'event' | 'campfire' | 'merchant' | 'treasure'
    | 'victory' | 'endless_choice' | 'game_over';
  rng: RngStreams;
  classId: ClassId;
  ascendancyId: AscendancyId | null;
  allocatedAscendancyNodes: string[];
  waystone: WaystoneConfig;
  act: 1 | 2 | 3;
  biomeVariant: 'A' | 'B';
  floor: number;
  endlessWave: number;
  gold: number;
  hp: number;
  maxHp: number;
  baseEs: number;
  maxSpirit: number;
  deck: CardInstance[];
  supportInventory: string[];
  spiritCards: { defId: string; active: boolean; socketedSupportIds: string[] }[];
  equipment: Partial<Record<EquipmentItem['slot'], EquipmentItem>>;
  currencies: Record<CurrencyId, number>;
  relicIds: string[];
  passiveTree: PassiveTreeState;
  map: ActMapGraph;
  combat: CombatState | null;
  pendingReward: RewardBundle | null;
  activeEvent: EventState | null;
  merchantState: MerchantState | null;
  stats: { elitesSlain: number; bossesSlain: number; cardsPlayed: number; totalDamageDealt: number };
}

export type GameAction =
  | { type: 'PICK_ANCIENT_RELIC'; relicId: string }
  | { type: 'MOVE_TO_NODE'; nodeId: string }
  | { type: 'PLAY_CARD'; instanceId: string; targetEnemyId?: string }
  | { type: 'USE_FLASK'; slot: 'life_flask' | 'utility_flask' }
  | { type: 'DODGE_ROLL' }
  | { type: 'SWAP_WEAPON_SET' }
  | { type: 'END_TURN' }
  | { type: 'CLAIM_REWARD'; kind: 'gold' | 'card' | 'support' | 'currency' | 'equipment' | 'skip'; id?: string }
  | { type: 'FINISH_REWARD' }
  | { type: 'SOCKET_SUPPORT'; targetKind: 'card' | 'spirit'; targetId: string; supportId: string }
  | { type: 'UNSOCKET_SUPPORT'; targetKind: 'card' | 'spirit'; targetId: string; socketIndex: number }
  | { type: 'TOGGLE_SPIRIT_CARD'; defId: string }
  | { type: 'APPLY_CURRENCY'; orb: CurrencyId; targetKind: 'card' | 'equipment'; targetId: string }
  | { type: 'ALLOCATE_PASSIVE'; nodeId: string; mode: 'shared' | 'set1' | 'set2' }
  | { type: 'REFUND_PASSIVE'; nodeId: string }
  | { type: 'CAMPFIRE_ACTION'; choice: 'rest' | 'craft_done' | 'advance_quest'; questCardId?: string }
  | { type: 'EVENT_CHOICE'; optionIndex: number }
  | { type: 'MERCHANT_BUY'; itemIndex: number }
  | { type: 'MERCHANT_REMOVE_CARD'; cardInstanceId: string }
  | { type: 'LEAVE_MERCHANT' }
  | { type: 'ENTER_ENDLESS_WAVE' }
  | { type: 'CONCLUDE_RUN' };

export type VisualEvent =
  | { type: 'DAMAGE_DEALT'; targetId: string; amount: number; damageType: DamageType; crit: boolean; blocked: number }
  | { type: 'AILMENT_APPLIED'; targetId: string; ailment: 'stun' | 'freeze' | 'electrocute' | 'ignite' | 'bleed' | 'poison' | 'doom'; triggered: boolean }
  | { type: 'CARD_PLAYED'; cardId: string; tags: Tag[]; targetId?: string }
  | { type: 'COMPANION_ACTION'; damage: number; targetId: string }
  | { type: 'ENEMY_DIED'; enemyId: string; explosionType?: DamageType }
  | { type: 'AFFLICTION_APPLIED'; cardInstanceId: string; afflictionName: string }
  | { type: 'CORRUPTION_RESULT'; outcome: 'empowered' | 'socket' | 'mutation' | 'brick' }
  | { type: 'LOOP_CAP_REACHED' };

export interface MetaDelta {
  atlasShards?: number;
  highestTierCleared?: number;
  classAscendancyPoints?: Partial<Record<ClassId, number>>;
  unlockedArchiveIds?: string[];
  totalRuns?: number;
  totalVictories?: number;
  bestEndlessWave?: number;
}

export const SCHEMA_VERSION = 1;
