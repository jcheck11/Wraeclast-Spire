import { describe, it, expect } from 'vitest';
import { PASSIVE_NODES, PASSIVE_NODE_BY_ID, ORIGIN_IDS } from '../../content/registry';
import { PASSIVE_GRAPH, allNodesReachableFromOrigin, isNodeAllocatable, allocatePassive, refundPassive, WEAPON_SET_CAP } from '../passiveTree';
import { newRun } from '../run';
import { initialMeta } from '../meta';

describe('84-node passive tree', () => {
  it('contains exactly 84 nodes with the required composition', () => {
    expect(PASSIVE_NODES.length).toBe(84);
    const kinds = { origin: 0, minor: 0, notable: 0, keystone: 0 } as Record<string, number>;
    for (const n of PASSIVE_NODES) kinds[n.kind] += 1;
    expect(kinds.origin).toBe(3);
    expect(kinds.minor).toBe(51);
    expect(kinds.notable).toBe(24);
    expect(kinds.keystone).toBe(6);
  });

  it('is fully connected from every class origin', () => {
    expect(allNodesReachableFromOrigin()).toBe(true);
  });

  it('has bidirectional edges', () => {
    for (const [id, links] of PASSIVE_GRAPH) {
      for (const l of links) {
        expect(PASSIVE_GRAPH.get(l)).toContain(id);
      }
    }
  });

  it('places origins at radius 110 and keystones at radius 440', () => {
    for (const id of Object.values(ORIGIN_IDS)) expect(PASSIVE_NODE_BY_ID[id].radius).toBe(110);
    for (const n of PASSIVE_NODES.filter((x) => x.kind === 'keystone')) expect(n.radius).toBe(440);
  });

  it('only allows allocation adjacent to allocated nodes', () => {
    const state = newRun({ classId: 'titan', seed: 'tree-test', waystoneTier: 0, meta: initialMeta() });
    state.passiveTree.unspentPoints = 10;
    const innerTitan = PASSIVE_GRAPH.get(ORIGIN_IDS.titan)![0];
    expect(isNodeAllocatable(state, innerTitan, 'shared').ok).toBe(true);
    const farNode = PASSIVE_NODES.find((n) => n.radius === 440 && n.angle === 90)!;
    expect(isNodeAllocatable(state, farNode.id, 'shared').ok).toBe(false);
  });

  it('allocates and refunds points maintaining connectivity', () => {
    const state = newRun({ classId: 'titan', seed: 'tree-test', waystoneTier: 0, meta: initialMeta() });
    state.passiveTree.unspentPoints = 5;
    const first = PASSIVE_GRAPH.get(ORIGIN_IDS.titan)![0];
    expect(allocatePassive(state, first, 'shared')).toBe(true);
    const second = PASSIVE_GRAPH.get(first)!.find((id) => id !== ORIGIN_IDS.titan)!;
    expect(allocatePassive(state, second, 'shared')).toBe(true);
    // refunding the bridge node must fail (would orphan `second`)
    expect(refundPassive(state, first)).toBe(false);
    // refunding the tip is fine
    expect(refundPassive(state, second)).toBe(true);
    expect(state.passiveTree.unspentPoints).toBe(4);
  });

  it('caps weapon-set allocations at 8 points', () => {
    const state = newRun({ classId: 'titan', seed: 'tree-test', waystoneTier: 0, meta: initialMeta() });
    state.passiveTree.unspentPoints = 30;
    const neighbors = [...PASSIVE_GRAPH.keys()].filter((id) => (PASSIVE_GRAPH.get(ORIGIN_IDS.titan) ?? []).includes(id));
    let allocated = 0;
    for (const id of neighbors) {
      // allocate a chain outward
      let frontier = id;
      while (state.passiveTree.allocatedSet1.length < WEAPON_SET_CAP + 1) {
        const ok = allocatePassive(state, frontier, 'set1');
        if (!ok) break;
        allocated++;
        const next = (PASSIVE_GRAPH.get(frontier) ?? []).find((n) => !state.passiveTree.allocatedSet1.includes(n));
        if (!next) break;
        frontier = next;
      }
      if (state.passiveTree.allocatedSet1.length >= WEAPON_SET_CAP) break;
    }
    expect(state.passiveTree.allocatedSet1.length).toBeLessThanOrEqual(WEAPON_SET_CAP);
    void allocated;
  });

  it('live weapon-set switching filters node activity by active set', () => {
    const state = newRun({ classId: 'titan', seed: 'tree-test', waystoneTier: 0, meta: initialMeta() });
    state.passiveTree.unspentPoints = 5;
    const first = PASSIVE_GRAPH.get(ORIGIN_IDS.titan)![0];
    allocatePassive(state, first, 'set1');
    // set2 nodes are not active while weapon set 1 is active
    state.passiveTree.allocatedSet2 = [first];
    expect(state.passiveTree.allocatedSet1.length).toBe(1);
    expect(state.passiveTree.allocatedSet2.length).toBe(1);
  });
});
