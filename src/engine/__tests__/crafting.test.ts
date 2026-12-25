import { describe, it, expect } from 'vitest';
import { applyCurrency } from '../crafting';
import { stepRun, newRun, instantiateCard, serializeRun, deserializeRun } from '../run';
import { initialMeta } from '../meta';
import type { GameAction, MetaProfile } from '../types';
import { CountingRng } from '../rng';

function startTitanRun(seed = 'craft-test', phase: 'map' | 'combat' = 'map') {
  const state = newRun({ classId: 'titan', seed, waystoneTier: 0, meta: initialMeta() });
  const meta = initialMeta();
  let cur = stepRun(state, { type: 'PICK_ANCIENT_RELIC', relicId: 'bl_stoneheart' }, meta).state;
  if (phase === 'map') return { state: cur, meta };
  // move into a combat
  const target = cur.map.reachableNodeIds.find((id) => cur.map.nodes.find((n) => n.id === id)?.kind === 'combat') ?? cur.map.reachableNodeIds[0];
  cur = stepRun(cur, { type: 'MOVE_TO_NODE', nodeId: target }, meta).state;
  return { state: cur, meta };
}

describe('currency crafting', () => {
  it('Transmutation upgrades a Normal card to Magic with 1 affix', () => {
    const { state } = startTitanRun('transmute');
    const card = instantiateCard('t_strike');
    state.deck.push(card);
    state.currencies.transmute = 1;
    const rng = new CountingRng(1);
    const events: never[] = [];
    const ok = applyCurrency(state, rng, 'transmute', 'card', card.instanceId, events);
    expect(ok).toBe(true);
    expect(card.rarity).toBe('Magic');
    expect(card.affixes.length).toBe(1);
    expect(state.currencies.transmute).toBe(0);
  });

  it('Augmentation adds a second affix of the opposite slot to a Magic card', () => {
    const { state } = startTitanRun('augment');
    const card = instantiateCard('t_sweep');
    card.rarity = 'Magic';
    card.affixes = [{ id: 'afx_cruel', name: 'Cruel', isPrefix: true, modifiers: [] }];
    state.deck.push(card);
    state.currencies.augment = 1;
    const ok = applyCurrency(state, new CountingRng(2), 'augment', 'card', card.instanceId, []);
    expect(ok).toBe(true);
    expect(card.affixes.length).toBe(2);
    expect(card.affixes[1].isPrefix).toBe(false);
  });

  it('Regal upgrades Magic to Rare with a third affix', () => {
    const { state } = startTitanRun('regal');
    const card = instantiateCard('t_cleave');
    card.rarity = 'Magic';
    card.affixes = [{ id: 'afx_cruel', name: 'Cruel', isPrefix: true, modifiers: [] }];
    state.deck.push(card);
    state.currencies.regal = 1;
    expect(applyCurrency(state, new CountingRng(3), 'regal', 'card', card.instanceId, [])).toBe(true);
    expect(card.rarity).toBe('Rare');
    expect(card.affixes.length).toBeGreaterThanOrEqual(2);
  });

  it('Chaos replaces one affix on a Rare card', () => {
    const { state } = startTitanRun('chaos');
    const card = instantiateCard('t_bone_shatter');
    card.rarity = 'Rare';
    card.affixes = [
      { id: 'afx_cruel', name: 'Cruel', isPrefix: true, modifiers: [] },
      { id: 'afx_prudent', name: 'Prudent', isPrefix: false, modifiers: [] },
      { id: 'afx_heavy', name: 'Heavy', isPrefix: true, modifiers: [] },
    ];
    state.deck.push(card);
    state.currencies.chaos = 1;
    const before = card.affixes.map((a) => a.id);
    expect(applyCurrency(state, new CountingRng(4), 'chaos', 'card', card.instanceId, [])).toBe(true);
    expect(card.affixes.some((a) => !before.includes(a.id))).toBe(true);
  });

  it("Jeweller's Orb adds a socket up to 3", () => {
    const { state } = startTitanRun('jeweller');
    const card = instantiateCard('t_strike');
    card.maxSockets = 1;
    state.deck.push(card);
    state.currencies.jeweller = 2;
    expect(applyCurrency(state, new CountingRng(5), 'jeweller', 'card', card.instanceId, [])).toBe(true);
    expect(card.maxSockets).toBe(2);
    expect(applyCurrency(state, new CountingRng(6), 'jeweller', 'card', card.instanceId, [])).toBe(true);
    expect(card.maxSockets).toBe(3);
    state.currencies.jeweller = 1;
    expect(applyCurrency(state, new CountingRng(7), 'jeweller', 'card', card.instanceId, [])).toBe(false);
  });

  it('Vaal Orb marks the card corrupted and rolls one of 4 outcomes', () => {
    const { state } = startTitanRun('vaal');
    const card = instantiateCard('t_riposte');
    state.deck.push(card);
    state.currencies.vaal = 1;
    const events: { type: string }[] = [];
    expect(applyCurrency(state, new CountingRng(99), 'vaal', 'card', card.instanceId, events as never[])).toBe(true);
    expect(card.corrupted).toBe(true);
    expect(events.some((e) => e.type === 'CORRUPTION_RESULT')).toBe(true);
    // corrupted cards are immutable
    state.currencies.chaos = 1;
    expect(applyCurrency(state, new CountingRng(10), 'chaos', 'card', card.instanceId, [])).toBe(false);
  });

  it('rejects illegal orbs (e.g., Regal on a Normal card)', () => {
    const { state } = startTitanRun('illegal');
    const card = instantiateCard('t_mend');
    state.deck.push(card);
    state.currencies.regal = 1;
    expect(applyCurrency(state, new CountingRng(11), 'regal', 'card', card.instanceId, [])).toBe(false);
  });
});

describe('support gem socketing legality', () => {
  it('sockets and unsockets supports via actions', () => {
    const { state, meta } = startTitanRun('socket');
    state.supportInventory.push('sup_brutality');
    const card = state.deck.find((c) => c.defId === 't_strike')!;
    const a: GameAction = { type: 'SOCKET_SUPPORT', targetKind: 'card', targetId: card.instanceId, supportId: 'sup_brutality' };
    const next = stepRun(state, a, meta).state;
    const sock = next.deck.find((c) => c.instanceId === card.instanceId)!;
    expect(sock.socketedSupportIds).toContain('sup_brutality');
    expect(next.supportInventory).not.toContain('sup_brutality');
    const b: GameAction = { type: 'UNSOCKET_SUPPORT', targetKind: 'card', targetId: card.instanceId, socketIndex: 0 };
    const after = stepRun(next, b, meta).state;
    expect(after.deck.find((c) => c.instanceId === card.instanceId)!.socketedSupportIds).toHaveLength(0);
    expect(after.supportInventory).toContain('sup_brutality');
  });

  it('refuses to socket the same support twice', () => {
    const { state, meta } = startTitanRun('dup');
    state.supportInventory.push('sup_brutality', 'sup_brutality');
    const card = state.deck.find((c) => c.defId === 't_strike')!;
    const a: GameAction = { type: 'SOCKET_SUPPORT', targetKind: 'card', targetId: card.instanceId, supportId: 'sup_brutality' };
    const once = stepRun(state, a, meta).state;
    const twice = stepRun(once, a, meta).state;
    const sock = twice.deck.find((c) => c.instanceId === card.instanceId)!;
    expect(sock.socketedSupportIds.filter((s) => s === 'sup_brutality')).toHaveLength(1);
  });
});

describe('save/load round trip', () => {
  it('serializes and restores run state exactly', () => {
    const { state } = startTitanRun('save-round-trip');
    const json = serializeRun(state);
    const restored = deserializeRun(json)!;
    expect(restored).toEqual(state);
    const json2 = serializeRun(restored);
    expect(json2).toBe(json);
  });

  it('rejects corrupt save data', () => {
    expect(deserializeRun('not json')).toBeNull();
    expect(deserializeRun('{"foo":1}')).toBeNull();
  });

  it('keeps runs deterministic for the same seed and action sequence', () => {
    const meta: MetaProfile = initialMeta();
    const runA = newRun({ classId: 'mercenary', seed: 'determinism', waystoneTier: 0, meta });
    const runB = newRun({ classId: 'mercenary', seed: 'determinism', waystoneTier: 0, meta });
    let a = stepRun(runA, { type: 'PICK_ANCIENT_RELIC', relicId: 'bl_stoneheart' }, meta).state;
    let b = stepRun(runB, { type: 'PICK_ANCIENT_RELIC', relicId: 'bl_stoneheart' }, meta).state;
    const target = a.map.reachableNodeIds[0];
    a = stepRun(a, { type: 'MOVE_TO_NODE', nodeId: target }, meta).state;
    b = stepRun(b, { type: 'MOVE_TO_NODE', nodeId: target }, meta).state;
    expect(a.rng).toEqual(b.rng);
    expect(a.map.nodes).toEqual(b.map.nodes);
    if (a.combat && b.combat) {
      expect(a.combat.enemies.map((e) => e.hp)).toEqual(b.combat.enemies.map((e) => e.hp));
      expect(a.combat.hand.map((c) => c.defId)).toEqual(b.combat.hand.map((c) => c.defId));
    }
  });
});
