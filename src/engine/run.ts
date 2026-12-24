import type { RunState, GameAction, VisualEvent, MetaProfile, MetaDelta, CardInstance, ClassId, EquipmentItem, CurrencyId } from './types';
import { SCHEMA_VERSION } from './types';
import { createRngStreams, Rng, streamRng, updateStream } from './rng';
import { generateActMap, moveToNode, getAvailableNodes } from './mapGen';
import { createWaystone, getTierInfo } from './waystone';
import { createDefaultMetaProfile, concludeRun, getStartingCurrencies, getExtraRespecs } from './meta';
import { getClassDef } from '../content/classes';
import { getCardDef, allCards } from '../content/cards/allCards';
import { getEnemyDef, getEnemiesByAct, enemies, rareMods } from '../content/enemies';
import { getAncientDef, getAncientsByAct, getEventDef, getEventsByAct } from '../content/ancients';
import { getSpiritDef, getSpiritsByClass } from '../content/spiritSkills';
import { getSupportDef, allSupports } from '../content/supports';
import { allocateNode, refundNode, getActivePassiveModifiers } from './passiveTree';
import { getActiveAscendancyModifiers, getUsableAscendancyPoints, canAllocateAscendancyNode } from './ascendancy';
import { applyCurrencyToCard, applyCurrencyToEquipment, canSocketSupport } from './crafting';
import { createEnemyState, rollEnemyIntent, startPlayerTurn, playCard, endPlayerTurn, executeEnemyTurn, checkCombatEnd, drawCards } from './combat';
import type { CombatState, EnemyState } from './types';

let instanceCounter = 0;
function nextInstanceId(prefix: string): string {
  return `${prefix}_${++instanceCounter}_${Date.now().toString(36)}`;
}

function createCardInstance(defId: string, rng: Rng): CardInstance {
  const def = getCardDef(defId);
  return {
    instanceId: nextInstanceId('card'),
    defId,
    rarity: def.rarity,
    maxSockets: def.defaultSockets,
    socketedSupportIds: [],
    affixes: [],
    corrupted: false,
    cooldown: 0,
    exhaustCount: 0,
    affliction: null,
  };
}

export interface StepResult {
  state: RunState;
  events: VisualEvent[];
  metaDelta?: MetaDelta;
}

export function createNewRun(
  classId: ClassId,
  seed: string,
  tier: number,
  meta: MetaProfile,
  ascendancyId: import('./types').AscendancyId | null = null,
  allocatedAscendancyNodes: string[] = [],
): RunState {
  const classDef = getClassDef(classId);
  const streams = createRngStreams(seed);
  const mapRng = streamRng(streams, 'map');
  const lootRng = streamRng(streams, 'loot');

  const waystone = createWaystone(tier, seed, lootRng);
  const biomeVariant: 'A' | 'B' = 'A';
  const map = generateActMap(1, biomeVariant, mapRng);

  const startingCurrencies = getStartingCurrencies(meta);
  const startingDeck = classDef.startingDeckIds.map((id) => createCardInstance(id, lootRng));

  // Starting spirit cards
  const availableSpirits = getSpiritsByClass(classId);
  const spiritCards = availableSpirits.slice(0, 2).map((s) => ({ defId: s.id, active: false, socketedSupportIds: [] }));

  // Starting equipment
  const equipment: RunState['equipment'] = {
    life_flask: {
      instanceId: nextInstanceId('eq'),
      defId: 'base_life_flask_sm',
      name: 'Small Life Flask',
      slot: 'life_flask',
      rarity: 'Normal',
      affixes: [],
      corrupted: false,
      charges: 3,
      maxCharges: 3,
      chargesPerUse: 1,
    },
    utility_flask: {
      instanceId: nextInstanceId('eq'),
      defId: 'base_utility_flask_armor',
      name: 'Granite Flask',
      slot: 'utility_flask',
      rarity: 'Normal',
      affixes: [],
      corrupted: false,
      charges: 2,
      maxCharges: 2,
      chargesPerUse: 1,
    },
  };

  const maxHp = classDef.baseHp + (waystone.modifierIds.includes('mod_spirit_tax') ? 0 : 0);
  const maxSpirit = classDef.baseSpirit - (waystone.modifierIds.includes('mod_spirit_tax') ? 15 : 0);

  return {
    schemaVersion: SCHEMA_VERSION,
    phase: 'ancient_intro',
    rng: streams,
    classId,
    ascendancyId,
    allocatedAscendancyNodes,
    waystone,
    act: 1,
    biomeVariant,
    floor: 0,
    endlessWave: 0,
    gold: 50,
    hp: maxHp,
    maxHp,
    baseEs: classDef.baseEnergyShield,
    maxSpirit,
    deck: startingDeck,
    supportInventory: [],
    spiritCards,
    equipment,
    currencies: {
      transmute: startingCurrencies.transmute,
      augment: 0,
      regal: 0,
      chaos: 0,
      jeweller: startingCurrencies.jeweller,
      vaal: startingCurrencies.vaal,
    },
    relicIds: [],
    passiveTree: {
      unspentPoints: 0,
      allocatedShared: [],
      allocatedSet1: [],
      allocatedSet2: [],
      freeRespecsRemaining: getExtraRespecs(meta),
    },
    map,
    combat: null,
    pendingReward: null,
    activeEvent: null,
    merchantState: null,
    stats: { elitesSlain: 0, bossesSlain: 0, cardsPlayed: 0, totalDamageDealt: 0 },
  };
}

function getAttackerModifiers(state: RunState): import('./types').Modifier[] {
  const mods: import('./types').Modifier[] = [];
  const activeSet = state.combat?.activeWeaponSet ?? 1;

  // Passive tree modifiers
  mods.push(...getActivePassiveModifiers(state.passiveTree, activeSet, state.classId));

  // Ascendancy modifiers
  mods.push(...getActiveAscendancyModifiers(state.ascendancyId, state.allocatedAscendancyNodes));

  // Equipment modifiers
  for (const item of Object.values(state.equipment)) {
    if (item) {
      for (const affix of item.affixes) {
        mods.push(...affix.modifiers);
      }
    }
  }

  // Active spirit modifiers
  for (const spirit of state.spiritCards) {
    if (spirit.active) {
      const def = getSpiritDef(spirit.defId);
      mods.push(...def.modifiers);
    }
  }

  return mods;
}

function startCombat(state: RunState, enemyDefIds: string[], isElite: boolean, isBoss: boolean): { state: RunState; events: VisualEvent[] } {
  const events: VisualEvent[] = [];
  const combatRng = streamRng(state.rng, 'combat');
  const tierInfo = getTierInfo(state.waystone.tier);

  const newState = { ...state, rng: updateStream(state.rng, 'combat', combatRng) };

  // Create enemies
  const enemies: EnemyState[] = enemyDefIds.map((defId, idx) => {
    const def = getEnemyDef(defId);
    let rareModIds: string[] = [];
    if (isElite || isBoss) {
      const numMods = isBoss ? 2 : 1 + (tierInfo.eliteExtraMods > 0 ? 1 : 0);
      const shuffled = combatRng.shuffle(rareMods);
      rareModIds = shuffled.slice(0, numMods).map((m) => m.id);
    }
    const enemy = createEnemyState(def, `enemy_${idx}`, tierInfo.enemyHpMult, tierInfo.enemyDmgMult, combatRng, rareModIds);

    // Apply waystone mods
    if (state.waystone.modifierIds.includes('mod_enemy_es')) {
      enemy.energyShield = Math.floor(enemy.maxHp * 0.2);
      enemy.maxEnergyShield = enemy.energyShield;
    }
    if (state.waystone.modifierIds.includes('mod_enemy_armor')) {
      enemy.armor += 15;
    }
    if (state.waystone.modifierIds.includes('mod_enemy_res')) {
      for (const key of Object.keys(enemy.resistances)) {
        enemy.resistances[key as keyof typeof enemy.resistances] += 25;
      }
    }
    if (state.waystone.modifierIds.includes('mod_ailment_thresh')) {
      enemy.ailmentThreshold = Math.floor(enemy.ailmentThreshold * 1.35);
    }

    enemy.intent = rollEnemyIntent(enemy, def, combatRng, tierInfo.enemyDmgMult);
    return enemy;
  });

  // Build draw pile from deck
  const drawPile = combatRng.shuffle([...state.deck.map((c) => ({ ...c, cooldown: 0, exhaustCount: 0 }))]);

  // Apply innocent cards to top
  const innateCards = drawPile.filter((c) => getCardDef(c.defId).innate);
  const nonInnate = drawPile.filter((c) => !getCardDef(c.defId).innate);
  const orderedDrawPile = [...nonInnate];
  for (let i = innateCards.length - 1; i >= 0; i--) {
    orderedDrawPile.unshift(innateCards[i]);
  }

  const classDef = getClassDef(state.classId);
  const maxEnergy = classDef.baseEnergy;
  const maxEs = state.baseEs;
  const maxAmmo = classDef.baseAmmo;

  // Companion from active spirits
  let companion: CombatState['companion'] = null;
  for (const spirit of state.spiritCards) {
    if (spirit.active) {
      const def = getSpiritDef(spirit.defId);
      if (def.companionDef) {
        companion = {
          defId: spirit.defId,
          name: def.companionDef.name,
          hp: def.companionDef.maxHp,
          maxHp: def.companionDef.maxHp,
          damage: def.companionDef.attackDamage,
          interceptsHits: def.companionDef.interceptsHits,
          interceptPct: def.companionDef.interceptPct,
          respawnTurns: 0,
          isStationary: def.companionDef.isStationary,
        };
      }
    }
  }

  const combat: CombatState = {
    enemies,
    drawPile: orderedDrawPile,
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: maxEnergy,
    maxEnergy,
    guard: 0,
    energyShield: maxEs,
    maxEnergyShield: maxEs,
    ammo: maxAmmo,
    maxAmmo,
    evasionCharges: 0,
    activeWeaponSet: 1,
    turn: 1,
    cardsPlayedThisTurn: 0,
    dodgeUsedThisTurn: false,
    weaponSwapUsedThisTurn: false,
    tookUnblockedDamageLastTurn: false,
    companion,
    actionQueue: [],
    queueDepth: 0,
    playerIgniteTurns: 0,
    playerIgniteDmg: 0,
    playerBleedTurns: 0,
    playerBleedDmg: 0,
    playerPoisonTurns: 0,
    playerPoisonDmg: 0,
    playerVulnerable: 0,
    playerWeak: 0,
    elementalGuard: 0,
    aftershocks: [],
    castOnFreezeTriggered: false,
    firstSpellUsed: false,
    firstAttackUsed: false,
    slyWindowActive: true,
    legionBuff: null,
  };

  newState.combat = combat;
  newState.phase = 'combat';

  // Start first turn
  const turnEvents = startPlayerTurn(combat, newState, combatRng);
  events.push(...turnEvents);

  return { state: newState, events };
}

function generateReward(state: RunState, nodeType: string, rng: Rng): RunState['pendingReward'] {
  const gold = nodeType === 'elite' ? rng.nextInt(40, 70) : nodeType === 'boss' ? rng.nextInt(100, 150) : rng.nextInt(15, 30);

  const classCards = allCards.filter((c) => c.classId === state.classId && !c.isStarter && !c.isQuest);
  const cardChoices = rng.shuffle(classCards).slice(0, 3).map((c) => c.id);

  const availableSupports = allSupports.filter((s) => s.availableFromStart);
  const supportChoices = rng.shuffle(availableSupports).slice(0, 2).map((s) => s.id);

  const currencyDrop = rng.chance(0.35) ? rng.pick(['transmute', 'augment', 'regal', 'chaos', 'jeweller'] as CurrencyId[]) : null;

  return {
    gold,
    cardChoices,
    supportChoices,
    currencyDrop,
    equipmentDrop: null,
    claimed: false,
  };
}

export function stepRun(state: RunState, action: GameAction, meta: MetaProfile): StepResult {
  const events: VisualEvent[] = [];
  let newState = { ...state };
  let metaDelta: MetaDelta | undefined;

  const combatRng = streamRng(newState.rng, 'combat');
  const lootRng = streamRng(newState.rng, 'loot');
  const eventRng = streamRng(newState.rng, 'event');
  const mapRng = streamRng(newState.rng, 'map');

  switch (action.type) {
    case 'PICK_ANCIENT_RELIC': {
      newState.relicIds.push(action.relicId);
      newState.phase = 'map';
      // Grant passive point for floor 1
      newState.passiveTree.unspentPoints += 1;
      break;
    }

    case 'MOVE_TO_NODE': {
      const result = moveToNode(newState.map, action.nodeId);
      if (!result.success || !result.node) break;

      newState.floor = result.node.row + 1;
      newState.passiveTree.unspentPoints += Math.floor(newState.floor / 2) - Math.floor((newState.floor - 1) / 2);

      const nodeType = result.node.type;
      switch (nodeType) {
        case 'combat':
        case 'elite':
        case 'boss': {
          const actEnemies = getEnemiesByAct(newState.act, newState.biomeVariant, nodeType === 'boss' ? 'boss' : nodeType === 'elite' ? 'elite' : 'standard');
          const numEnemies = nodeType === 'boss' ? 1 : nodeType === 'elite' ? 1 : mapRng.nextInt(1, newState.act === 1 ? 3 : 2);
          const selectedEnemies = mapRng.shuffle(actEnemies).slice(0, numEnemies).map((e) => e.id);
          const combatResult = startCombat(newState, selectedEnemies, nodeType === 'elite', nodeType === 'boss');
          newState = combatResult.state;
          events.push(...combatResult.events);
          break;
        }
        case 'event': {
          const actEvents = getEventsByAct(newState.act);
          const selectedEvent = eventRng.pick(actEvents);
          newState.activeEvent = {
            eventId: selectedEvent.id,
            title: selectedEvent.title,
            description: selectedEvent.description,
            options: selectedEvent.options.map((o) => ({ label: o.label, description: o.description, effect: o.upside })),
          };
          newState.phase = 'event';
          break;
        }
        case 'campfire': {
          newState.phase = 'campfire';
          break;
        }
        case 'merchant': {
          newState.merchantState = {
            inventory: [],
            removeCardCost: 75,
            removalsPurchased: 0,
          };
          newState.phase = 'merchant';
          break;
        }
        case 'treasure': {
          newState.pendingReward = generateReward(newState, 'treasure', lootRng);
          newState.phase = 'treasure';
          break;
        }
      }
      break;
    }

    case 'PLAY_CARD': {
      if (!newState.combat) break;
      const result = playCard(newState.combat, newState, action.instanceId, action.targetEnemyId, combatRng, getAttackerModifiers(newState));
      events.push(...result.events);
      newState.rng = updateStream(newState.rng, 'combat', combatRng);

      const endStatus = checkCombatEnd(newState.combat, newState);
      if (endStatus === 'victory') {
        newState.pendingReward = generateReward(newState, 'combat', lootRng);
        newState.phase = 'reward';
        newState.combat = null;
      } else if (endStatus === 'defeat') {
        newState.phase = 'game_over';
      }
      break;
    }

    case 'END_TURN': {
      if (!newState.combat) break;
      const endEvents = endPlayerTurn(newState.combat, newState, combatRng);
      events.push(...endEvents);

      const enemyDefs = new Map(enemies.map((e) => [e.id, e]));
      const tierInfo = getTierInfo(newState.waystone.tier);
      const enemyEvents = executeEnemyTurn(newState.combat, newState, combatRng, enemyDefs, tierInfo.enemyDmgMult);
      events.push(...enemyEvents);

      newState.rng = updateStream(newState.rng, 'combat', combatRng);

      const endStatus = checkCombatEnd(newState.combat, newState);
      if (endStatus === 'defeat') {
        newState.phase = 'game_over';
        newState.combat = null;
      } else if (endStatus === 'victory') {
        newState.pendingReward = generateReward(newState, 'combat', lootRng);
        newState.phase = 'reward';
        newState.combat = null;
      } else {
        // Start next player turn
        newState.combat.turn++;
        const turnEvents = startPlayerTurn(newState.combat, newState, combatRng);
        events.push(...turnEvents);
        newState.rng = updateStream(newState.rng, 'combat', combatRng);
      }
      break;
    }

    case 'DODGE_ROLL': {
      if (!newState.combat) break;
      if (newState.combat.dodgeUsedThisTurn) break;
      if (newState.combat.energy < 1) break;
      newState.combat.energy -= 1;
      newState.combat.evasionCharges++;
      newState.combat.dodgeUsedThisTurn = true;
      break;
    }

    case 'SWAP_WEAPON_SET': {
      if (!newState.combat) break;
      if (newState.combat.weaponSwapUsedThisTurn) break;
      newState.combat.activeWeaponSet = newState.combat.activeWeaponSet === 1 ? 2 : 1;
      newState.combat.weaponSwapUsedThisTurn = true;
      break;
    }

    case 'USE_FLASK': {
      const flask = newState.equipment[action.slot];
      if (!flask || flask.charges === undefined || flask.charges <= 0) break;
      flask.charges--;
      if (action.slot === 'life_flask') {
        const heal = 40;
        newState.hp = Math.min(newState.maxHp, newState.hp + heal);
      } else {
        if (newState.combat) {
          newState.combat.guard += 20;
        }
      }
      break;
    }

    case 'CLAIM_REWARD': {
      if (!newState.pendingReward) break;
      switch (action.kind) {
        case 'gold':
          newState.gold += newState.pendingReward.gold;
          break;
        case 'card':
          if (action.id) {
            newState.deck.push(createCardInstance(action.id, lootRng));
          }
          break;
        case 'support':
          if (action.id) {
            newState.supportInventory.push(action.id);
          }
          break;
        case 'currency':
          if (newState.pendingReward.currencyDrop) {
            newState.currencies[newState.pendingReward.currencyDrop]++;
          }
          break;
      }
      newState.rng = updateStream(newState.rng, 'loot', lootRng);
      break;
    }

    case 'FINISH_REWARD': {
      newState.pendingReward = null;
      // Check if this was a boss
      const currentNode = newState.map.nodes.find((n) => n.id === newState.map.currentNodeId);
      if (currentNode?.type === 'boss') {
        newState.stats.bossesSlain++;
        newState.passiveTree.unspentPoints += 2;
        if (newState.act === 3) {
          newState.phase = 'victory';
        } else {
          // Advance to next act
          newState.act = (newState.act + 1) as 1 | 2 | 3;
          newState.floor = 0;
          newState.map = generateActMap(newState.act, newState.biomeVariant, mapRng);
          newState.rng = updateStream(newState.rng, 'map', mapRng);
          newState.phase = 'ancient_intro';
        }
      } else {
        newState.phase = 'map';
      }
      break;
    }

    case 'ALLOCATE_PASSIVE': {
      const result = allocateNode(newState.passiveTree, action.nodeId, action.mode, newState.classId);
      if (!result.success) break;
      break;
    }

    case 'REFUND_PASSIVE': {
      const result = refundNode(newState.passiveTree, action.nodeId, newState.classId);
      if (!result.success) break;
      break;
    }

    case 'SOCKET_SUPPORT': {
      const support = getSupportDef(action.supportId);
      if (action.targetKind === 'card') {
        const card = newState.deck.find((c) => c.instanceId === action.targetId);
        if (!card) break;
        const cardDef = getCardDef(card.defId);
        const check = canSocketSupport(card, action.supportId, support.requiredTags, support.excludedTags, cardDef.tags);
        if (check.legal) {
          card.socketedSupportIds.push(action.supportId);
          newState.supportInventory = newState.supportInventory.filter((id) => id !== action.supportId);
        }
      }
      break;
    }

    case 'UNSOCKET_SUPPORT': {
      if (action.targetKind === 'card') {
        const card = newState.deck.find((c) => c.instanceId === action.targetId);
        if (!card) break;
        const removed = card.socketedSupportIds.splice(action.socketIndex, 1);
        if (removed.length > 0) {
          newState.supportInventory.push(removed[0]);
        }
      }
      break;
    }

    case 'TOGGLE_SPIRIT_CARD': {
      const spirit = newState.spiritCards.find((s) => s.defId === action.defId);
      if (!spirit) break;
      const def = getSpiritDef(action.defId);
      if (!spirit.active) {
        // Check spirit cost
        const activeCost = newState.spiritCards
          .filter((s) => s.active)
          .reduce((sum, s) => sum + getSpiritDef(s.defId).spiritCost, 0);
        if (activeCost + def.spiritCost > newState.maxSpirit) break;
      }
      spirit.active = !spirit.active;
      break;
    }

    case 'APPLY_CURRENCY': {
      if (newState.currencies[action.orb] <= 0) break;
      if (action.targetKind === 'card') {
        const card = newState.deck.find((c) => c.instanceId === action.targetId);
        if (!card) break;
        const result = applyCurrencyToCard(action.orb, card, lootRng);
        if (result.success) {
          newState.currencies[action.orb]--;
          if (result.corruptionOutcome) {
            events.push({ type: 'CORRUPTION_RESULT', outcome: result.corruptionOutcome });
          }
        }
      } else {
        const item = Object.values(newState.equipment).find((e) => e?.instanceId === action.targetId);
        if (!item) break;
        const result = applyCurrencyToEquipment(action.orb, item, lootRng);
        if (result.success) {
          newState.currencies[action.orb]--;
        }
      }
      newState.rng = updateStream(newState.rng, 'loot', lootRng);
      break;
    }

    case 'CAMPFIRE_ACTION': {
      if (action.choice === 'rest') {
        const healPct = newState.waystone.modifierIds.includes('mod_less_heal') ? 0.2 : 0.3;
        newState.hp = Math.min(newState.maxHp, newState.hp + Math.floor(newState.maxHp * healPct));
        const lifeFlask = newState.equipment.life_flask;
        const utilityFlask = newState.equipment.utility_flask;
        if (lifeFlask) lifeFlask.charges = lifeFlask.maxCharges;
        if (utilityFlask) utilityFlask.charges = utilityFlask.maxCharges;
      }
      newState.phase = 'map';
      break;
    }

    case 'EVENT_CHOICE': {
      if (!newState.activeEvent) break;
      const eventDef = getEventDef(newState.activeEvent.eventId);
      const option = eventDef.options[action.optionIndex];
      if (!option) break;

      for (const effect of option.effects) {
        switch (effect.kind) {
          case 'hp':
            newState.hp = Math.max(0, Math.min(newState.maxHp, newState.hp + effect.value));
            break;
          case 'heal':
            newState.hp = Math.min(newState.maxHp, newState.hp + (effect.value >= 999 ? newState.maxHp : Math.floor(newState.maxHp * effect.value / 100)));
            break;
          case 'gold':
            newState.gold = Math.max(0, newState.gold + effect.value);
            break;
          case 'max_hp':
            if (effect.value <= -9999) {
              newState.maxHp = 30;
              newState.hp = Math.min(newState.hp, 30);
            } else {
              newState.maxHp = Math.max(1, newState.maxHp + effect.value);
              newState.hp = Math.min(newState.hp, newState.maxHp);
            }
            break;
          case 'currency':
            if (effect.currencyId) {
              newState.currencies[effect.currencyId] += effect.value;
            }
            break;
        }
      }

      newState.activeEvent = null;
      newState.phase = 'map';
      break;
    }

    case 'LEAVE_MERCHANT': {
      newState.merchantState = null;
      newState.phase = 'map';
      break;
    }

    case 'CONCLUDE_RUN': {
      const result = concludeRun(newState, meta, false);
      metaDelta = {
        atlasShards: result.atlasShardsEarned,
        highestTierCleared: result.newHighestTier,
        totalRuns: 1,
      };
      newState.phase = 'game_over';
      break;
    }

    case 'ENTER_ENDLESS_WAVE': {
      newState.endlessWave++;
      newState.phase = 'map';
      break;
    }
  }

  return { state: newState, events, metaDelta };
}

export function serializeRun(state: RunState): string {
  return JSON.stringify(state);
}

export function deserializeRun(json: string): RunState {
  return JSON.parse(json) as RunState;
}
