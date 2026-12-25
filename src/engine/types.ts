export type ClassId = 'titan' | 'necromancer' | 'mercenary';
export type AscendancyId =
  | 'earthshaker' | 'warbringer'
  | 'lich' | 'infernalist'
  | 'tactician' | 'witchhunter';
export type Tag =
  | 'Attack' | 'Spell' | 'Melee' | 'Projectile' | 'AoE' | 'Strike' | 'Slam'
  | 'Physical' | 'Fire' | 'Cold' | 'Lightning' | 'Chaos'
  | 'Minion' | 'Curse' | 'Guard' | 'Movement' | 'Sly' | 'Ammo' | 'Spirit';
export type Rarity = 'Normal' | 'Uncommon' | 'Magic' | 'Rare' | 'Unique';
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
    | 'first_card_turn' | 'target_frozen' | 'target_stunned'
    | 'target_low_hp' | 'target_full_hp' | 'weapon_set_1' | 'weapon_set_2';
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
  isPrefix: boolean;
  modifiers: Modifier[];
}

export interface CardInstance {
  instanceId: string;
  defId: string;
  name: string;
  rarity: Rarity;
  cost: number;
  hpCost: number;
  maxHpCost: number;
  maxSockets: number;
  socketedSupportIds: string[];
  affixes: CardAffix[];
  corrupted: boolean;
  exhausts: boolean;
  retains: boolean;
  hasCooldown: number;
  cooldownRemaining: number;
  exhaustsAfterPlays: number | null;
  playsRemaining: number;
  affliction: CardAffliction | null;
  questCounter?: number;
  transformed?: boolean;
}

export interface CardAffliction {
  id: string;
  name: string;
  penalty: string;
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

export interface Companion {
  id: string;
  defId: string;
  name: string;
  hp: number;
  maxHp: number;
  damage: number;
  interceptsHits: boolean;
  interceptRatio: number;
  applyIgnite: number;
  respawnTimer: number;
  isStationary: boolean;
  shots: number;
}

export type EnemyIntentKind =
  | 'attack' | 'multi_attack' | 'slam_aoe' | 'guard' | 'buff' | 'debuff' | 'afflict_card';

export interface EnemyIntent {
  kind: EnemyIntentKind;
  damage: number;
  times: number;
  guard: number;
  afflictionId?: string;
  telegraphTurns: number;
}

export interface EnemyDoTs {
  ignite: number;
  bleed: number;
  poison: number;
  doom: number;
}

export interface Enemy {
  id: string;
  defId: string;
  name: string;
  isElite: boolean;
  isBoss: boolean;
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
  stunImmunity: number;
  freezeImmunity: number;
  electrocuteImmunity: number;
  locked: 'stun' | 'freeze' | 'electrocute' | null;
  dots: EnemyDoTs;
  vulnerable: number;
  weak: number;
  rareModIds: string[];
  intents: EnemyIntent[];
  phase: number;
  spriteRig: string;
}

export interface PlayerCombatStatus {
  vulnerable: number;
  weak: number;
  evadeNextHit: boolean;
  ailmentBuildupBuff: number;
  armorBuff: number;
  elementalGuard: number;
  energyBuff: number;
  buffTurns: number;
}

export interface CombatState {
  encounterId: string;
  enemies: Enemy[];
  drawPile: CardInstance[];
  hand: CardInstance[];
  discardPile: CardInstance[];
  exhaustPile: CardInstance[];
  energy: number;
  maxEnergy: number;
  guard: number;
  retainGuardRatio: number;
  energyShield: number;
  ammo: number;
  maxAmmo: number;
  activeWeaponSet: 1 | 2;
  turn: number;
  tookUnblockedDamageLastTurn: boolean;
  cardsPlayedThisTurn: number;
  dodgeUsedThisTurn: boolean;
  weaponSwapUsedThisTurn: boolean;
  dodgeCooldown: number;
  companion: Companion | null;
  status: PlayerCombatStatus;
  playerDots: { ignite: number; bleed: number; poison: number };
  volatileSelfDamage: number;
  questTracking: Record<string, number>;
  encounterTurn: number;
}

export interface RewardBundle {
  gold: number;
  cardChoices: { defId: string; kind: 'skill' | 'support' }[];
  currencyDrops: Partial<Record<CurrencyId, number>>;
  equipmentDrop: EquipmentItem | null;
  passivePointsAwarded: number;
}

export interface EventOption {
  text: string;
  effect: string;
}

export interface EventState {
  eventId: string;
  name: string;
  text: string;
  options: EventOption[];
}

export interface MerchantItem {
  kind: 'card' | 'support' | 'equipment' | 'currency';
  defId: string;
  price: number;
  item?: EquipmentItem;
  card?: CardInstance;
}

export interface MerchantState {
  items: MerchantItem[];
  removalCost: number;
  removalsDone: number;
}

export interface MapNode {
  id: string;
  row: number;
  col: number;
  kind: 'combat' | 'elite' | 'event' | 'campfire' | 'merchant' | 'treasure' | 'boss' | 'start';
  next: string[];
}

export interface ActMapGraph {
  act: 1 | 2 | 3;
  nodes: MapNode[];
  currentNodeId: string | null;
  visitedNodeIds: string[];
  reachableNodeIds: string[];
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

export interface MetaDelta {
  atlasShards: number;
  highestTierCleared?: number;
  classAscendancyPoints?: Partial<Record<ClassId, number>>;
  totalRuns?: number;
  totalVictories?: number;
  bestEndlessWave?: number;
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

export const SAVE_KEY_RUN = 'wraeclast_spire_run_v1';
export const SAVE_KEY_META = 'wraeclast_spire_meta_v1';
