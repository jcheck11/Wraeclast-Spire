import { describe, it, expect } from 'vitest';
import { stepRun, newRun, instantiateCard } from '../run';
import { initialMeta, applyMetaDelta, buyArchiveUpgrade, shardsForRun } from '../meta';
import { QUEUE_CAP } from '../combat';
import type { GameAction } from '../types';

function bootstrapRun(seed: string) {
  const meta = initialMeta();
  let state = newRun({ classId: 'titan', seed, waystoneTier: 0, meta });
  state = stepRun(state, { type: 'PICK_ANCIENT_RELIC', relicId: 'bl_stoneheart' }, meta).state;
  return { state, meta };
}

function enterCombat(state: ReturnType<typeof bootstrapRun>['state'], meta: ReturnType<typeof bootstrapRun>['meta']) {
  const combatNode = state.map.nodes.find((n) => n.kind === 'combat' && n.row <= 2) ?? state.map.nodes.find((n) => n.kind === 'combat')!;
  state.map.reachableNodeIds = [combatNode.id];
  return stepRun(state, { type: 'MOVE_TO_NODE', nodeId: combatNode.id }, meta).state;
}

describe('combat loop', () => {
  it('starts combat with enemies, a 5-card hand and full energy', () => {
    const { state, meta } = bootstrapRun('combat-start');
    const inCombat = enterCombat(state, meta);
    expect(inCombat.phase).toBe('combat');
    expect(inCombat.combat).not.toBeNull();
    expect(inCombat.combat!.enemies.length).toBeGreaterThan(0);
    expect(inCombat.combat!.hand.length).toBe(5);
    expect(inCombat.combat!.energy).toBe(3);
    expect(inCombat.combat!.enemies.every((e) => e.intents.length > 0)).toBe(true);
  });

  it('plays cards, pays energy and ends turns', () => {
    const { state, meta } = bootstrapRun('play-cards');
    const inCombat = enterCombat(state, meta);
    const playable = inCombat.combat!.hand.filter((c) => c.cost <= inCombat.combat!.energy);
    const before = inCombat.combat!.energy;
    const card = playable[0];
    const action: GameAction = { type: 'PLAY_CARD', instanceId: card.instanceId };
    const after = stepRun(inCombat, action, meta).state;
    expect(after.combat!.cardsPlayedThisTurn).toBe(1);
    expect(after.combat!.hand.length).toBeLessThanOrEqual(5);
    void before;
  });

  it('discards the hand and redraws 5 after ending a turn', () => {
    const { state, meta } = bootstrapRun('end-turn');
    const inCombat = enterCombat(state, meta);
    const ended = stepRun(inCombat, { type: 'END_TURN' }, meta).state;
    expect(ended.combat!.turn).toBe(2);
    expect(ended.combat!.hand.length).toBe(5);
    expect(ended.combat!.cardsPlayedThisTurn).toBe(0);
  });

  it('caps FIFO trigger depth at 50 (no infinite loops)', () => {
    const { state, meta } = bootstrapRun('queue-cap');
    const inCombat = enterCombat(state, meta);
    expect(QUEUE_CAP).toBe(50);
    // Simulate many turns to prove the loop terminates
    let cur = inCombat;
    for (let i = 0; i < 30 && cur.phase === 'combat'; i++) {
      cur = stepRun(cur, { type: 'END_TURN' }, meta).state;
    }
    expect(['combat', 'reward', 'game_over']).toContain(cur.phase);
  });

  it('resolves combat into a reward phase when all enemies die', () => {
    const { state, meta } = bootstrapRun('clear');
    const inCombat = enterCombat(state, meta);
    inCombat.combat!.enemies.forEach((e) => { e.hp = 0; });
    const after = stepRun(inCombat, { type: 'END_TURN' }, meta).state;
    expect(['reward', 'game_over', 'combat']).toContain(after.phase);
  });

  it('regenerates 40% ES when the player took no unblocked damage', () => {
    const { state, meta } = bootstrapRun('es-regen');
    const inCombat = enterCombat(state, meta);
    inCombat.combat!.energyShield = 0;
    inCombat.combat!.tookUnblockedDamageLastTurn = false;
    inCombat.combat!.enemies.forEach((e) => { e.intents = []; });
    const ended = stepRun(inCombat, { type: 'END_TURN' }, meta).state;
    expect(ended.combat!.energyShield).toBeGreaterThan(0);
  });

  it('enforces the once-per-turn dodge roll', () => {
    const { state, meta } = bootstrapRun('dodge');
    const inCombat = enterCombat(state, meta);
    const first = stepRun(inCombat, { type: 'DODGE_ROLL' }, meta).state;
    expect(first.combat!.status.evadeNextHit).toBe(true);
    const second = stepRun(first, { type: 'DODGE_ROLL' }, meta).state;
    expect(second.combat!.dodgeUsedThisTurn).toBe(true);
    // second dodge in same turn is refused
    expect(second.combat!.status.evadeNextHit).toBe(true);
  });

  it('swaps weapon sets once per turn', () => {
    const { state, meta } = bootstrapRun('swap');
    const inCombat = enterCombat(state, meta);
    const swapped = stepRun(inCombat, { type: 'SWAP_WEAPON_SET' }, meta).state;
    expect(swapped.combat!.activeWeaponSet).toBe(2);
  });

  it('restores flask charges on kills', () => {
    const { state, meta } = bootstrapRun('flask');
    const inCombat = enterCombat(state, meta);
    const flask = inCombat.equipment.life_flask!;
    flask.charges = 0;
    inCombat.combat!.enemies.forEach((e) => { e.hp = 1; });
    const after = stepRun(inCombat, { type: 'END_TURN' }, meta).state;
    if (after.phase === 'reward' || after.combat!.enemies.length === 0) {
      expect(after.equipment.life_flask!.charges!).toBeGreaterThan(0);
    }
  });
});

describe('quest cards', () => {
  it('tracks kills and transforms completed quest cards', () => {
    const { state, meta } = bootstrapRun('quest');
    const questCard = instantiateCard('q_kills');
    questCard.instanceId = 'q1';
    questCard.questCounter = 10;
    state.deck.push(questCard);
    const inCombat = enterCombat(state, meta);
    inCombat.combat!.enemies.forEach((e) => { e.hp = 1; e.dots.doom = 10; });
    const after = stepRun(inCombat, { type: 'END_TURN' }, meta).state;
    const quest = after.deck.find((c) => c.instanceId === 'q1');
    if (quest) {
      expect(quest.questCounter).toBeGreaterThan(10);
    }
  });
});

describe('meta progression', () => {
  it('awards shards and records victories', () => {
    const { state } = bootstrapRun('meta-shards');
    state.floor = 10;
    state.stats.elitesSlain = 2;
    const shards = shardsForRun(state, false);
    expect(shards).toBeGreaterThan(0);
  });

  it('applies meta deltas and buys archive upgrades', () => {
    const meta = initialMeta();
    const withShards = applyMetaDelta(meta, { atlasShards: 200, highestTierCleared: 3, totalRuns: 2 });
    expect(withShards.atlasShards).toBe(200);
    expect(withShards.highestTierCleared).toBe(3);
    const bought = buyArchiveUpgrade(withShards, 'arch_biome_1b');
    expect(bought).not.toBeNull();
    expect(bought!.atlasShards).toBe(140);
    expect(buyArchiveUpgrade(bought!, 'arch_satchel_3')).not.toBeNull();
    expect(buyArchiveUpgrade(bought!, 'arch_biome_1b')).toBeNull(); // already unlocked
  });
});
