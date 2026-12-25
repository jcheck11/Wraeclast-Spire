import { produce, setAutoFreeze, type Draft } from 'immer';

setAutoFreeze(false);
import { z } from 'zod';
import type {
  CardInstance, ClassId, EquipmentItem, GameAction, MetaProfile, RewardBundle,
  RunState, VisualEvent, MetaDelta, ActMapGraph, EventState, MerchantState,
} from './types';
import { CountingRng, createRng, rngFromStreams, rngToStreams } from './rng';
import type { RngStream } from './rng';
import { generateActMap } from './mapGen';
import { startCombat, endTurn, playCard, useFlask, dodgeRoll, swapWeaponSet, trackQuest, healPlayer } from './combat';
import { computeDerived, playerMaxEnergy } from './damage';
import { allocatePassive, refundPassive, freeRespec } from './passiveTree';
import { applyCurrency } from './crafting';
import { rollWaystone, WAYSTONE_SCALING, ascendancyPointsForTier } from './waystone';
import {
  ANCIENTS, ARCHIVE_UPGRADES, BASE_SUPPORT_GEMS, CARD_BY_ID, CLASS_CARDS, ELITE_ENEMIES,
  BOSS_ENEMIES, STANDARD_ENEMIES, ITEM_BY_ID, UNIQUE_ITEMS, BASE_ITEMS, EVENTS, SPIRIT_BY_ID,
  CLASS_SPIRIT_SKILLS, STARTER_DECKS, AFFLICTIONS, ALL_CARDS, QUEST_TRANSFORMS, ASCENDANCY_BY_ID,
} from '../content/registry';
import type { EventDef } from '../content/schema';

let instanceCounter = 0;
function nextId(prefix: string): string {
  instanceCounter += 1;
  return `${prefix}_${instanceCounter}`;
}

export function instantiateCard(defId: string): CardInstance {
  const def = CARD_BY_ID[defId];
  return {
    instanceId: nextId('c'),
    defId,
    name: def?.name ?? defId,
    rarity: def?.rarity ?? 'Normal',
    cost: def?.cost ?? 1,
    hpCost: 0,
    maxHpCost: 0,
    maxSockets: def?.sockets ?? 1,
    socketedSupportIds: [],
    affixes: [],
    corrupted: false,
    exhausts: def?.exhausts ?? false,
    retains: def?.retains ?? false,
    hasCooldown: 0,
    cooldownRemaining: 0,
    exhaustsAfterPlays: null,
    playsRemaining: 2,
    affliction: null,
    questCounter: def?.isQuest ? 0 : undefined,
  };
}

export function instantiateEquipment(defId: string, rng: RngStream): EquipmentItem {
  const def = ITEM_BY_ID[defId];
  return {
    instanceId: nextId('eq'),
    defId,
    name: def?.name ?? defId,
    slot: def?.slot ?? 'armor',
    rarity: def?.unique ? 'Unique' : 'Normal',
    affixes: [],
    corrupted: false,
    charges: def?.flask?.maxCharges,
    maxCharges: def?.flask?.maxCharges,
    chargesPerUse: def?.flask?.chargesPerUse,
  };
}

export function newRun(opts: {
  classId: ClassId;
  seed: string;
  waystoneTier: number;
  meta: MetaProfile;
  ascendancyId?: string | null;
}): RunState {
  const rng = createRng(opts.seed);
  const biomeBUnlocked = ARCHIVE_UPGRADES.filter((u) => u.kind === 'biome').every((u) => opts.meta.unlockedArchiveIds.includes(u.id));
  const waystone = rollWaystone(rng.map, opts.waystoneTier, 0, false);
  const hasSatchel = (tier: number) => {
    const ids = ARCHIVE_UPGRADES.filter((u) => u.kind === 'currency_satchel').map((u) => u.id);
    const satchels = ids.filter((id) => opts.meta.unlockedArchiveIds.includes(id));
    return satchels.length >= tier;
  };
  const currencies = { transmute: 0, augment: 0, regal: 0, chaos: 0, jeweller: 0, vaal: 0 };
  if (hasSatchel(1)) currencies.transmute += 1;
  if (hasSatchel(2)) currencies.jeweller += 1;
  if (hasSatchel(3)) currencies.vaal += 1;

  const biomeVariant: 'A' | 'B' = biomeBUnlocked && rng.map.chance(50) ? 'B' : 'A';
  const act = 1 as 1 | 2 | 3;
  const map = generateActMap(act, rngToStreams(rng));
  const derivedBase = opts.classId;
  void derivedBase;

  const deck = STARTER_DECKS[opts.classId].map((id) => instantiateCard(id));
  const spiritCards = CLASS_SPIRIT_SKILLS[opts.classId].map((s) => ({
    defId: s.id,
    active: false,
    socketedSupportIds: [],
  }));

  const lifeFlaskDefId = opts.classId === 'mercenary' ? 'f_sanctified_vial' : 'f_sanctified_vial';
  const utilityDefId = 'f_quartz_flask';
  const equipment: Partial<Record<EquipmentItem['slot'], EquipmentItem>> = {
    life_flask: instantiateEquipment(lifeFlaskDefId, rng.map),
    utility_flask: instantiateEquipment(utilityDefId, rng.map),
  };
  if (opts.classId === 'titan') equipment.armor = instantiateEquipment('a_riad_plate', rng.map);
  if (opts.classId === 'necromancer') equipment.armor = instantiateEquipment('a_shaded_vestments', rng.map);
  if (opts.classId === 'mercenary') equipment.armor = instantiateEquipment('a_skirmish_coat', rng.map);

  const maxHp = opts.classId === 'titan' ? 100 : opts.classId === 'mercenary' ? 85 : 80;
  const state: RunState = {
    schemaVersion: 1,
    phase: 'ancient_intro',
    rng: rngToStreams(rng),
    classId: opts.classId,
    ascendancyId: (opts.ascendancyId ?? null) as RunState['ascendancyId'],
    allocatedAscendancyNodes: [],
    waystone,
    act,
    biomeVariant,
    floor: 0,
    endlessWave: 0,
    gold: 99,
    hp: maxHp,
    maxHp,
    baseEs: opts.classId === 'necromancer' ? 15 : 8,
    maxSpirit: opts.classId === 'necromancer' ? 120 : 100,
    deck,
    supportInventory: [],
    spiritCards,
    equipment,
    currencies,
    relicIds: [],
    passiveTree: {
      unspentPoints: 0,
      allocatedShared: [opts.classId === 'titan' ? 'o_titan' : opts.classId === 'mercenary' ? 'o_mercenary' : 'o_necromancer'],
      allocatedSet1: [],
      allocatedSet2: [],
      freeRespecsRemaining: opts.meta.unlockedArchiveIds.includes('arch_respec') ? 6 : 0,
    },
    map,
    combat: null,
    pendingReward: null,
    activeEvent: null,
    merchantState: null,
    stats: { elitesSlain: 0, bossesSlain: 0, cardsPlayed: 0, totalDamageDealt: 0 },
  };
  // Pre-allocated origin is free
  // Ascendancy auto-allocation: full earned points usable on Tier 1+ runs
  if (state.ascendancyId) {
    const earned = opts.meta.classAscendancyPoints[opts.classId] ?? 0;
    const usable = opts.waystoneTier === 0 ? 0 : earned;
    const nodeCount = Math.floor(usable / 2);
    const asc = ASCENDANCY_BY_ID[state.ascendancyId];
    if (asc) {
      for (let i = 0; i < nodeCount && i < asc.nodes.length; i++) {
        state.allocatedAscendancyNodes.push(asc.nodes[i].id);
      }
    }
  }
  return state;
}

export function currentAncient(state: RunState) {
  const actAncients = ANCIENTS.filter((a) => a.act === state.act);
  return actAncients[state.act === 1 ? 0 : Math.min(1, actAncients.length - 1)];
}

function pickEncounter(state: RunState, rng: RngStream, kind: 'combat' | 'elite' | 'boss'): string[] {
  const biome = state.biomeVariant;
  const act = state.act;
  if (kind === 'boss') {
    const bosses = BOSS_ENEMIES.filter((e) => e.act === act && e.biome === biome);
    return [rng.pick(bosses).id];
  }
  if (kind === 'elite') {
    const elites = ELITE_ENEMIES.filter((e) => e.act === act && (e.biome === biome || e.biome === 'any'));
    return [rng.pick(elites).id];
  }
  const pool = STANDARD_ENEMIES.filter((e) => e.act === act && e.biome === biome);
  const count = rng.next() < 0.5 ? 1 : rng.next() < 0.8 ? 2 : 3;
  const out: string[] = [];
  for (let i = 0; i < count; i++) out.push(rng.pick(pool).id);
  return [...new Set(out)];
}

function rollReward(state: RunState, rng: RngStream, kind: 'combat' | 'elite' | 'treasure' | 'boss'): RewardBundle {
  const scaling = WAYSTONE_SCALING(state.waystone.tier);
  const goldMult = 1 + (state.waystone.startingBonus === 'unique_gear' ? 0.25 : 0);
  const gold = Math.floor((15 + state.floor * 2 + rng.int(0, 10)) * (kind === 'elite' ? 2 : kind === 'boss' ? 4 : 1) * goldMult);
  const classPool = CLASS_CARDS[state.classId].filter((c) => c.rarity !== 'Unique');
  const rarityRoll = rng.next() * 100;
  const wantedRarity = kind === 'elite'
    ? rarityRoll < 40 ? 'Rare' : rarityRoll < 80 ? 'Uncommon' : 'Normal'
    : rarityRoll < 12 ? 'Rare' : rarityRoll < 50 ? 'Uncommon' : 'Normal';
  const cardPool = classPool.filter((c) => c.rarity === wantedRarity);
  const cardChoices: RewardBundle['cardChoices'] = [];
  const cardCount = 3;
  const seenDefs = new Set<string>();
  let guard = 0;
  while (cardChoices.length < cardCount && guard < 50) {
    guard++;
    const def = rng.pick(cardPool.length > 0 ? cardPool : classPool);
    if (seenDefs.has(def.id)) continue;
    seenDefs.add(def.id);
    cardChoices.push({ defId: def.id, kind: 'skill' });
  }
  // Elite: elevated rare card odds + guaranteed equipment + currency
  const currencyDrops: Partial<Record<keyof RewardBundle['currencyDrops'], number>> = {};
  const currencyChance = kind === 'elite' ? 100 : kind === 'boss' ? 100 : 35;
  if (rng.next() * 100 < currencyChance) {
    const orbs = ['transmute', 'augment', 'regal', 'chaos', 'jeweller'] as const;
    const orb = rng.pick(orbs);
    currencyDrops[orb] = (currencyDrops[orb] ?? 0) + 1;
  }
  let equipmentDrop: EquipmentItem | null = null;
  const equipChance = kind === 'combat' ? 20 : 100;
  if (rng.next() * 100 < equipChance) {
    const uniquePool = UNIQUE_ITEMS.filter((i) => i.slot !== 'life_flask');
    const useUnique = kind !== 'combat' && rng.next() * 100 < 25;
    const def = useUnique ? rng.pick(uniquePool) : rng.pick(BASE_ITEMS.filter((i) => i.slot !== 'life_flask' && i.slot !== 'utility_flask'));
    equipmentDrop = instantiateEquipment(def.id, rng);
  }
  const passivePointsAwarded = 0;
  void scaling;
  return { gold, cardChoices, currencyDrops, equipmentDrop, passivePointsAwarded };
}

function eventForAct(state: RunState, rng: RngStream): EventState {
  const pool = EVENTS.filter((e) => e.act === state.act);
  const def = rng.pick(pool) as EventDef;
  return { eventId: def.id, name: def.name, text: def.text, options: def.options.map((o) => ({ text: o.text, effect: o.text })) };
}

function merchantForFloor(state: RunState, rng: RngStream): MerchantState {
  const priceMult = state.waystone.modifierIds.includes('mod_merchant_tax') ? 1.25 : 1;
  const items: MerchantState['items'] = [];
  const classPool = CLASS_CARDS[state.classId];
  for (let i = 0; i < 3; i++) {
    const def = rng.pick(classPool.filter((c) => c.rarity !== 'Unique'));
    items.push({ kind: 'card', defId: def.id, price: Math.floor((45 + rng.int(0, 25)) * priceMult) });
  }
  const supportPool = BASE_SUPPORT_GEMS;
  items.push({ kind: 'support', defId: rng.pick(supportPool), price: Math.floor(60 * priceMult) });
  const equipDef = rng.next() * 100 < 20 ? rng.pick(UNIQUE_ITEMS) : rng.pick(BASE_ITEMS.filter((i) => i.slot !== 'life_flask' && i.slot !== 'utility_flask'));
  items.push({ kind: 'equipment', defId: equipDef.id, price: Math.floor((90 + rng.int(0, 60)) * priceMult), item: instantiateEquipment(equipDef.id, rng) });
  const orb = rng.pick(['transmute', 'augment', 'regal', 'chaos', 'jeweller', 'vaal'] as const);
  items.push({ kind: 'currency', defId: orb, price: Math.floor((orb === 'vaal' ? 120 : 50) * priceMult) });
  return { items, removalCost: 75, removalsDone: 0 };
}

export function stepRun(
  state: RunState,
  action: GameAction,
  meta: MetaProfile,
): { state: RunState; events: VisualEvent[]; metaDelta?: MetaDelta } {
  const events: VisualEvent[] = [];
  let metaDelta: MetaDelta | undefined;

  const next = produce(state, (draft: Draft<RunState>) => {
    const rng = rngFromStreams(draft.rng);
    const streams = () => rngToStreams(rng);

    switch (action.type) {
      case 'PICK_ANCIENT_RELIC': {
        if (draft.phase !== 'ancient_intro') return;
        const ancient = ANCIENTS.find((a) => a.blessings.some((b) => b.id === action.relicId));
        const blessing = ancient?.blessings.find((b) => b.id === action.relicId);
        if (!blessing) return;
        draft.relicIds.push(blessing.id);
        if (blessing.maxHpDelta) {
          draft.maxHp += blessing.maxHpDelta;
          draft.hp = Math.min(draft.maxHp, draft.hp + Math.max(0, blessing.maxHpDelta));
          if (draft.hp <= 0) draft.hp = 1;
        }
        if (blessing.maxEnergyDelta) {
          // Energy bonus is derived via modifiers; stored in blessing modifiers
        }
        if (blessing.gold) draft.gold += blessing.gold;
        if (blessing.startCorrodedCards) {
          for (let i = 0; i < blessing.startCorrodedCards; i++) {
            const c = draft.deck[rng.event.int(0, draft.deck.length - 1)];
            if (c) c.affliction = { id: 'aff_corroded', name: 'Corroded', penalty: 'Exhausts after 2 plays' };
          }
        }
        draft.phase = 'map';
        draft.rng = streams();
        break;
      }

      case 'MOVE_TO_NODE': {
        if (draft.phase !== 'map') return;
        const node = draft.map.nodes.find((n) => n.id === action.nodeId);
        if (!node || !draft.map.reachableNodeIds.includes(action.nodeId)) return;
        draft.map.currentNodeId = action.nodeId;
        draft.map.visitedNodeIds.push(action.nodeId);
        draft.map.reachableNodeIds = [];
        draft.floor += 1;
        if (draft.floor % 2 === 0) draft.passiveTree.unspentPoints += 1;
        switch (node.kind) {
          case 'combat':
          case 'elite':
          case 'boss': {
            const ids = pickEncounter(draft, rng.map, node.kind);
            draft.phase = 'combat';
            startCombat(draft, rng.combat, ids, node.kind === 'boss');
            break;
          }
          case 'event':
            draft.phase = 'event';
            draft.activeEvent = eventForAct(draft, rng.event);
            break;
          case 'campfire':
            draft.phase = 'campfire';
            break;
          case 'merchant':
            draft.phase = 'merchant';
            draft.merchantState = merchantForFloor(draft, rng.loot);
            break;
          case 'treasure':
            draft.phase = 'treasure';
            draft.pendingReward = rollReward(draft, rng.loot, 'treasure');
            draft.pendingReward.gold *= 2;
            break;
          default:
            break;
        }
        draft.rng = streams();
        break;
      }

      case 'PLAY_CARD': {
        if (draft.phase !== 'combat') return;
        playCard(draft, rng.combat, events, action.instanceId, action.targetEnemyId);
        draft.rng = streams();
        break;
      }

      case 'USE_FLASK': {
        if (draft.phase !== 'combat') return;
        useFlask(draft, action.slot);
        draft.rng = streams();
        break;
      }

      case 'DODGE_ROLL': {
        if (draft.phase !== 'combat') return;
        dodgeRoll(draft);
        draft.rng = streams();
        break;
      }

      case 'SWAP_WEAPON_SET': {
        if (draft.phase !== 'combat') return;
        swapWeaponSet(draft);
        draft.rng = streams();
        break;
      }

      case 'END_TURN': {
        if (draft.phase !== 'combat') return;
        endTurn(draft, rng.combat, events);
        draft.rng = streams();
        if (draft.hp <= 0) {
          draft.phase = 'game_over';
        } else if (draft.combat && draft.combat.enemies.length === 0) {
          const encounter = draft.combat.encounterId;
          const wasBoss = BOSS_ENEMIES.some((b) => encounter.includes(b.id));
          const wasElite = ELITE_ENEMIES.some((b) => encounter.includes(b.id));
          if (wasBoss) { draft.stats.bossesSlain += 1; draft.passiveTree.unspentPoints += 2; }
          if (wasElite) draft.stats.elitesSlain += 1;
          draft.combat = null;
          if (wasBoss && draft.act === 3) {
            draft.phase = 'victory';
          } else {
            draft.phase = 'reward';
            draft.pendingReward = rollReward(draft, rng.loot, wasBoss ? 'boss' : wasElite ? 'elite' : 'combat');
          }
        }
        break;
      }

      case 'CLAIM_REWARD': {
        if ((draft.phase !== 'reward' && draft.phase !== 'treasure') || !draft.pendingReward) return;
        const reward = draft.pendingReward;
        if (action.kind === 'gold') {
          draft.gold += reward.gold;
        } else if (action.kind === 'card' && action.id) {
          draft.deck.push(instantiateCard(action.id));
        } else if (action.kind === 'support' && action.id) {
          draft.supportInventory.push(action.id);
        } else if (action.kind === 'currency' && action.id) {
          const orb = action.id as keyof typeof draft.currencies;
          draft.currencies[orb] = (draft.currencies[orb] ?? 0) + (reward.currencyDrops[orb] ?? 1);
        } else if (action.kind === 'equipment' && reward.equipmentDrop) {
          const item = reward.equipmentDrop;
          draft.equipment[item.slot] = item;
        }
        draft.passiveTree.unspentPoints += reward.passivePointsAwarded;
        draft.pendingReward = null;
        draft.phase = 'map';
        draft.map.reachableNodeIds = draft.map.nodes.find((n) => n.id === draft.map.currentNodeId)?.next ?? [];
        if (!draft.map.reachableNodeIds.length) advanceAct(draft, rng.map, streams);
        draft.rng = streams();
        break;
      }

      case 'FINISH_REWARD': {
        if (draft.phase !== 'reward' && draft.phase !== 'treasure') return;
        draft.pendingReward = null;
        draft.phase = 'map';
        draft.map.reachableNodeIds = draft.map.nodes.find((n) => n.id === draft.map.currentNodeId)?.next ?? [];
        if (!draft.map.reachableNodeIds.length) advanceAct(draft, rng.map, streams);
        draft.rng = streams();
        break;
      }

      case 'SOCKET_SUPPORT': {
        if (action.targetKind === 'card') {
          const card = draft.deck.find((c) => c.instanceId === action.targetId);
          if (!card || card.socketedSupportIds.length >= card.maxSockets) return;
          if (!draft.supportInventory.includes(action.supportId)) return;
          if (card.socketedSupportIds.includes(action.supportId)) return;
          card.socketedSupportIds.push(action.supportId);
          draft.supportInventory = draft.supportInventory.filter((s) => s !== action.supportId);
        } else {
          const sp = draft.spiritCards.find((s) => s.defId === action.targetId);
          if (!sp || !draft.supportInventory.includes(action.supportId)) return;
          const def = SPIRIT_BY_ID[sp.defId];
          if (!def) return;
          sp.socketedSupportIds.push(action.supportId);
          draft.supportInventory = draft.supportInventory.filter((s) => s !== action.supportId);
        }
        draft.rng = streams();
        break;
      }

      case 'UNSOCKET_SUPPORT': {
        if (action.targetKind === 'card') {
          const card = draft.deck.find((c) => c.instanceId === action.targetId);
          if (!card) return;
          const removed = card.socketedSupportIds.splice(action.socketIndex, 1);
          draft.supportInventory.push(...removed);
        } else {
          const sp = draft.spiritCards.find((s) => s.defId === action.targetId);
          if (!sp) return;
          const removed = sp.socketedSupportIds.splice(action.socketIndex, 1);
          draft.supportInventory.push(...removed);
        }
        draft.rng = streams();
        break;
      }

      case 'TOGGLE_SPIRIT_CARD': {
        const sp = draft.spiritCards.find((s) => s.defId === action.defId);
        if (!sp) return;
        const def = SPIRIT_BY_ID[sp.defId];
        if (!def) return;
        let cost = def.spiritCost;
        for (const sid of sp.socketedSupportIds) {
          const sup = BASE_SUPPORT_GEMS.includes(sid) ? undefined : undefined;
          void sup;
        }
        // Solid Plan: 30% less spirit
        const specials = new Set<string>();
        const asc = draft.ascendancyId;
        void asc;
        if (draft.allocatedAscendancyNodes.includes('asc_solid_plan')) cost = Math.floor(cost * 0.7);
        const reserved = draft.spiritCards.filter((s) => s.active).reduce((acc, s) => {
          const d = SPIRIT_BY_ID[s.defId];
          let c = d?.spiritCost ?? 0;
          if (draft.allocatedAscendancyNodes.includes('asc_solid_plan')) c = Math.floor(c * 0.7);
          return acc + c;
        }, 0);
        if (draft.waystone.modifierIds.includes('mod_spirit_tax')) {
          if (!sp.active) cost += 0;
        }
        if (!sp.active) {
          const cap = draft.maxSpirit - (draft.waystone.modifierIds.includes('mod_spirit_tax') ? 15 : 0);
          if (reserved + cost > cap) return;
          sp.active = true;
        } else {
          sp.active = false;
        }
        void specials;
        draft.rng = streams();
        break;
      }

      case 'APPLY_CURRENCY': {
        applyCurrency(draft, rng.loot, action.orb, action.targetKind, action.targetId, events);
        draft.rng = streams();
        break;
      }

      case 'ALLOCATE_PASSIVE': {
        allocatePassive(draft, action.nodeId, action.mode);
        draft.rng = streams();
        break;
      }

      case 'REFUND_PASSIVE': {
        if (draft.passiveTree.freeRespecsRemaining > 0) freeRespec(draft, action.nodeId);
        else refundPassive(draft, action.nodeId);
        draft.rng = streams();
        break;
      }

      case 'CAMPFIRE_ACTION': {
        if (draft.phase !== 'campfire') return;
        if (action.choice === 'rest') {
          const healPct = draft.waystone.modifierIds.includes('mod_less_heal') ? 0.2 : 0.3;
          healPlayer(draft, Math.floor(draft.maxHp * healPct));
          for (const slot of ['life_flask', 'utility_flask'] as const) {
            const flask = draft.equipment[slot];
            if (flask?.maxCharges) flask.charges = flask.maxCharges;
          }
          draft.phase = 'map';
          draft.map.reachableNodeIds = draft.map.nodes.find((n) => n.id === draft.map.currentNodeId)?.next ?? [];
          if (!draft.map.reachableNodeIds.length) advanceAct(draft, rng.map, streams);
        } else if (action.choice === 'advance_quest' && action.questCardId) {
          const card = draft.deck.find((c) => c.instanceId === action.questCardId);
          if (card) trackQuest(draft, 'campfire_advance', 0);
          draft.phase = 'map';
          draft.map.reachableNodeIds = draft.map.nodes.find((n) => n.id === draft.map.currentNodeId)?.next ?? [];
        }
        draft.rng = streams();
        break;
      }

      case 'EVENT_CHOICE': {
        if (draft.phase !== 'event' || !draft.activeEvent) return;
        const def = EVENTS.find((e) => e.id === draft.activeEvent!.eventId);
        if (!def) return;
        const opt = def.options[action.optionIndex];
        if (!opt) return;
        if (opt.hpDelta) {
          if (opt.hpDelta > 0) healPlayer(draft, opt.hpDelta);
          else draft.hp += opt.hpDelta;
        }
        if (opt.maxHpDelta) {
          draft.maxHp += opt.maxHpDelta;
          draft.hp = Math.min(draft.maxHp, Math.max(1, draft.hp));
        }
        if (opt.goldDelta) draft.gold = Math.max(0, draft.gold + opt.goldDelta);
        if (opt.currency) {
          const orb = opt.currency as keyof typeof draft.currencies;
          draft.currencies[orb] = (draft.currencies[orb] ?? 0) + opt.currencyCount;
        }
        if (opt.addCardId && CARD_BY_ID[opt.addCardId]) draft.deck.push(instantiateCard(opt.addCardId));
        if (opt.removeRandomCard && draft.deck.length > 1) {
          draft.deck.splice(rng.event.int(0, draft.deck.length), 1);
        }
        if (opt.addAffliction && draft.deck.length > 0) {
          const c = draft.deck[rng.event.int(0, draft.deck.length - 1)];
          const aff = AFFLICTIONS[rng.event.int(0, AFFLICTIONS.length - 1)];
          c.affliction = { id: aff.id, name: aff.name, penalty: aff.penalty };
        }
        if (opt.passivePoint) draft.passiveTree.unspentPoints += opt.passivePoint;
        draft.activeEvent = null;
        draft.phase = 'map';
        draft.map.reachableNodeIds = draft.map.nodes.find((n) => n.id === draft.map.currentNodeId)?.next ?? [];
        if (!draft.map.reachableNodeIds.length) advanceAct(draft, rng.map, streams);
        draft.rng = streams();
        break;
      }

      case 'MERCHANT_BUY': {
        if (draft.phase !== 'merchant' || !draft.merchantState) return;
        const item = draft.merchantState.items[action.itemIndex];
        if (!item || draft.gold < item.price) return;
        draft.gold -= item.price;
        if (item.kind === 'card') draft.deck.push(instantiateCard(item.defId));
        else if (item.kind === 'support') draft.supportInventory.push(item.defId);
        else if (item.kind === 'equipment' && item.item) draft.equipment[item.item.slot] = item.item;
        else if (item.kind === 'currency') {
          const orb = item.defId as keyof typeof draft.currencies;
          draft.currencies[orb] = (draft.currencies[orb] ?? 0) + 1;
        }
        draft.merchantState.items.splice(action.itemIndex, 1);
        draft.rng = streams();
        break;
      }

      case 'MERCHANT_REMOVE_CARD': {
        if (draft.phase !== 'merchant' || !draft.merchantState) return;
        const cost = draft.merchantState.removalCost + draft.merchantState.removalsDone * 25;
        if (draft.gold < cost) return;
        const idx = draft.deck.findIndex((c) => c.instanceId === action.cardInstanceId);
        if (idx === -1) return;
        draft.gold -= cost;
        draft.deck.splice(idx, 1);
        draft.merchantState.removalsDone += 1;
        draft.rng = streams();
        break;
      }

      case 'LEAVE_MERCHANT': {
        if (draft.phase !== 'merchant') return;
        draft.merchantState = null;
        draft.phase = 'map';
        draft.map.reachableNodeIds = draft.map.nodes.find((n) => n.id === draft.map.currentNodeId)?.next ?? [];
        if (!draft.map.reachableNodeIds.length) advanceAct(draft, rng.map, streams);
        draft.rng = streams();
        break;
      }

      case 'ENTER_ENDLESS_WAVE': {
        if (draft.phase !== 'endless_choice' && draft.phase !== 'victory') return;
        draft.endlessWave += 1;
        const scaling = WAYSTONE_SCALING(draft.waystone.tier);
        const waveMult = 1 + draft.endlessWave * 0.2;
        const pool = STANDARD_ENEMIES.filter((e) => e.act === 3);
        const count = Math.min(4, 1 + draft.endlessWave);
        const ids: string[] = [];
        for (let i = 0; i < count; i++) ids.push(rng.map.pick(pool).id);
        draft.phase = 'combat';
        startCombat(draft, rng.combat, ids, false);
        // Escalating endless waves
        for (const e of draft.combat!.enemies) {
          e.hp = Math.floor(e.hp * waveMult);
          e.maxHp = Math.floor(e.maxHp * waveMult);
        }
        void scaling;
        draft.rng = streams();
        break;
      }

      case 'CONCLUDE_RUN': {
        metaDelta = concludeRun(draft, meta, false);
        break;
      }
    }
  });

  // Victory detection on boss kill handled after END_TURN; check phase transitions for victory/meta deltas
  if (next.phase === 'game_over' && state.phase !== 'game_over') {
    metaDelta = concludeRun(next, meta, false);
  }
  if (next.phase === 'victory' && state.phase !== 'victory') {
    metaDelta = concludeRun(next, meta, true);
  }
  return { state: next, events, metaDelta };
}

function concludeRun(draft: RunState, meta: MetaProfile, victory: boolean): MetaDelta {
  // Compute shards
  const scaling = WAYSTONE_SCALING(draft.waystone.tier);
  const base = draft.floor * 3 + draft.stats.elitesSlain * 8 + draft.stats.bossesSlain * 25 + (victory ? 60 : 0);
  const shards = Math.floor(base * scaling.shardMult * draft.waystone.bonusRewardMult);
  const delta: MetaDelta = {
    atlasShards: shards,
    totalRuns: 1,
    totalVictories: victory ? 1 : 0,
    bestEndlessWave: draft.endlessWave,
  };
  if (victory) {
    const cleared = Math.min(15, draft.waystone.tier);
    delta.highestTierCleared = cleared;
    delta.classAscendancyPoints = {
      [draft.classId]: Math.max(meta.classAscendancyPoints[draft.classId] ?? 0, ascendancyPointsForTier(cleared)),
    };
  }
  return delta;
}

function advanceAct(draft: Draft<RunState>, rng: RngStream, streams: () => RunState['rng']): void {
  const bossNode = draft.map.nodes.find((n) => n.kind === 'boss');
  const atBoss = draft.map.currentNodeId === bossNode?.id;
  if (atBoss) {
    if (draft.act >= 3) {
      draft.phase = 'victory';
      draft.stats.bossesSlain += 0;
      return;
    }
    draft.act = (draft.act + 1) as 1 | 2 | 3;
    draft.stats.bossesSlain += 0;
    draft.phase = 'ancient_intro';
    draft.map = generateActMap(draft.act, streams());
    draft.biomeVariant = rng.chance(50) ? 'A' : 'B';
    return;
  }
  draft.map.reachableNodeIds = draft.map.nodes.filter((n) => n.row === 1).map((n) => n.id);
}

export const RunStateSchema = z.object({}).passthrough().transform((v) => v as unknown as RunState);

export function serializeRun(state: RunState): string {
  return JSON.stringify(state);
}

export function deserializeRun(json: string): RunState | null {
  try {
    const parsed = JSON.parse(json) as RunState;
    if (typeof parsed.schemaVersion !== 'number' || !parsed.rng) return null;
    return parsed;
  } catch {
    return null;
  }
}

export { rollWaystone, WAYSTONE_SCALING };
export type { ActMapGraph, EventDef };
