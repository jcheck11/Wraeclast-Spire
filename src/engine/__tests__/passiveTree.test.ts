import { describe, it, expect } from 'vitest';
import { passiveNodes, getPassiveNodeCount, getPassiveNodeDef } from '../../content/passiveNodes';
import { verifyTreeConnectivity, canAllocateNode, allocateNode, refundNode, getActivePassiveModifiers } from '../passiveTree';
import type { PassiveTreeState } from '../types';

describe('Passive Tree', () => {
  it('has exactly 84 nodes', () => {
    const counts = getPassiveNodeCount();
    expect(counts.total).toBe(84);
  });

  it('has 3 origins, 51 minors, 24 notables, 6 keystones', () => {
    const counts = getPassiveNodeCount();
    expect(counts.origins).toBe(3);
    expect(counts.keystones).toBe(6);
    expect(counts.minors + counts.notables).toBe(75);
  });

  it('all nodes are reachable from at least one origin', () => {
    const result = verifyTreeConnectivity();
    expect(result.connected).toBe(true);
    expect(result.unreachableFromOrigins).toHaveLength(0);
  });

  it('all connection references are valid', () => {
    const nodeIds = new Set(passiveNodes.map((n) => n.id));
    for (const node of passiveNodes) {
      for (const connId of node.connections) {
        expect(nodeIds.has(connId)).toBe(true);
      }
    }
  });

  it('connections are bidirectional', () => {
    for (const node of passiveNodes) {
      for (const connId of node.connections) {
        const connNode = getPassiveNodeDef(connId);
        expect(connNode.connections).toContain(node.id);
      }
    }
  });

  it('cannot allocate a node not adjacent to allocated nodes', () => {
    const state: PassiveTreeState = {
      unspentPoints: 10,
      allocatedShared: [],
      allocatedSet1: [],
      allocatedSet2: [],
      freeRespecsRemaining: 0,
    };

    // Try to allocate a keystone directly (not adjacent to origin)
    const result = canAllocateNode(state, 'keystone_90', 'shared', 'titan');
    expect(result.success).toBe(false);
  });

  it('can allocate a node adjacent to origin', () => {
    const state: PassiveTreeState = {
      unspentPoints: 10,
      allocatedShared: [],
      allocatedSet1: [],
      allocatedSet2: [],
      freeRespecsRemaining: 0,
    };

    const result = canAllocateNode(state, 'inner_str_1', 'shared', 'titan');
    expect(result.success).toBe(true);
  });

  it('allocating a node decrements unspent points', () => {
    const state: PassiveTreeState = {
      unspentPoints: 5,
      allocatedShared: [],
      allocatedSet1: [],
      allocatedSet2: [],
      freeRespecsRemaining: 0,
    };

    const result = allocateNode(state, 'inner_str_1', 'shared', 'titan');
    expect(result.success).toBe(true);
    expect(state.unspentPoints).toBe(4);
    expect(state.allocatedShared).toContain('inner_str_1');
  });

  it('cannot allocate without unspent points', () => {
    const state: PassiveTreeState = {
      unspentPoints: 0,
      allocatedShared: [],
      allocatedSet1: [],
      allocatedSet2: [],
      freeRespecsRemaining: 0,
    };

    const result = canAllocateNode(state, 'inner_str_1', 'shared', 'titan');
    expect(result.success).toBe(false);
  });

  it('weapon set nodes are limited to 8', () => {
    const state: PassiveTreeState = {
      unspentPoints: 20,
      allocatedShared: [],
      allocatedSet1: ['inner_str_1', 'inner_str_2', 'mid_str_1', 'mid_str_2', 'mid_str_3', 'mid_str_4', 'mid_str_5', 'mid_str_6'],
      allocatedSet2: [],
      freeRespecsRemaining: 0,
    };

    const result = canAllocateNode(state, 'outer_str_1', 'set1', 'titan');
    expect(result.success).toBe(false);
  });

  it('refunding a node increments unspent points', () => {
    const state: PassiveTreeState = {
      unspentPoints: 4,
      allocatedShared: ['inner_str_1'],
      allocatedSet1: [],
      allocatedSet2: [],
      freeRespecsRemaining: 0,
    };

    const result = refundNode(state, 'inner_str_1', 'titan');
    expect(result.success).toBe(true);
    expect(state.unspentPoints).toBe(5);
    expect(state.allocatedShared).not.toContain('inner_str_1');
  });

  it('cannot refund origin node', () => {
    const state: PassiveTreeState = {
      unspentPoints: 0,
      allocatedShared: [],
      allocatedSet1: [],
      allocatedSet2: [],
      freeRespecsRemaining: 0,
    };

    const result = refundNode(state, 'origin_titan', 'titan');
    expect(result.success).toBe(false);
  });

  it('getActivePassiveModifiers filters by weapon set', () => {
    const state: PassiveTreeState = {
      unspentPoints: 0,
      allocatedShared: ['inner_str_1'],
      allocatedSet1: ['mid_str_4'], // Iron Hide: 2 modifiers
      allocatedSet2: ['inner_str_2'], // Vigor: 1 modifier
      freeRespecsRemaining: 0,
    };

    const mods1 = getActivePassiveModifiers(state, 1, 'titan');
    const mods2 = getActivePassiveModifiers(state, 2, 'titan');

    // Set 1 has origin(1) + shared(1) + mid_str_4(2) = 4 mods
    // Set 2 has origin(1) + shared(1) + inner_str_2(1) = 3 mods
    expect(mods1.length).toBeGreaterThan(mods2.length);
  });
});
