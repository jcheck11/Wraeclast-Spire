import type { PassiveTreeState, RunState } from './types';
import { PASSIVE_NODE_BY_ID, ORIGIN_IDS } from '../content/registry';

export const WEAPON_SET_CAP = 8;

export function buildGraph(): Map<string, string[]> {
  const graph = new Map<string, string[]>();
  for (const node of Object.values(PASSIVE_NODE_BY_ID)) {
    const links = new Set<string>(node.connections);
    for (const otherId of node.connections) {
      const other = PASSIVE_NODE_BY_ID[otherId];
      if (other) links.add(other.id);
    }
    graph.set(node.id, [...links]);
  }
  // make bidirectional
  for (const [id, links] of graph) {
    for (const l of links) {
      const other = graph.get(l);
      if (other && !other.includes(id)) other.push(id);
    }
  }
  return graph;
}

export const PASSIVE_GRAPH = buildGraph();

export function originIdFor(classId: string): string {
  return ORIGIN_IDS[classId] ?? ORIGIN_IDS.titan;
}

export function allocatedIds(pt: PassiveTreeState): string[] {
  return [...pt.allocatedShared, ...pt.allocatedSet1, ...pt.allocatedSet2];
}

export function bfsReachable(start: string, allocated: Set<string>): Set<string> {
  const visited = new Set<string>([start]);
  const queue = [start];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const next of PASSIVE_GRAPH.get(cur) ?? []) {
      if (allocated.has(next) && !visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return visited;
}

export function isNodeAllocatable(state: RunState, nodeId: string, mode: 'shared' | 'set1' | 'set2'): { ok: boolean; reason?: string } {
  const pt = state.passiveTree;
  const node = PASSIVE_NODE_BY_ID[nodeId];
  if (!node) return { ok: false, reason: 'unknown node' };
  const origin = originIdFor(state.classId);
  if (node.kind === 'origin' && nodeId !== origin) return { ok: false, reason: 'foreign origin' };
  const all = allocatedIds(pt);
  if (all.includes(nodeId)) return { ok: false, reason: 'already allocated' };
  if (pt.unspentPoints <= 0) return { ok: false, reason: 'no points' };
  if (mode !== 'shared') {
    const setList = mode === 'set1' ? pt.allocatedSet1 : pt.allocatedSet2;
    if (setList.length >= WEAPON_SET_CAP) return { ok: false, reason: 'weapon set cap of 8 reached' };
  }
  const allocated = new Set<string>([origin, ...all]);
  const neighbors = PASSIVE_GRAPH.get(nodeId) ?? [];
  const adjacent = neighbors.some((n) => allocated.has(n));
  if (!adjacent) return { ok: false, reason: 'not connected to allocated nodes' };
  return { ok: true };
}

export function allocatePassive(state: RunState, nodeId: string, mode: 'shared' | 'set1' | 'set2'): boolean {
  const check = isNodeAllocatable(state, nodeId, mode);
  if (!check.ok) return false;
  state.passiveTree.unspentPoints -= 1;
  if (mode === 'shared') state.passiveTree.allocatedShared.push(nodeId);
  else if (mode === 'set1') state.passiveTree.allocatedSet1.push(nodeId);
  else state.passiveTree.allocatedSet2.push(nodeId);
  return true;
}

export function refundPassive(state: RunState, nodeId: string): boolean {
  const pt = state.passiveTree;
  const origin = originIdFor(state.classId);
  if (nodeId === origin) return false;
  const inShared = pt.allocatedShared.includes(nodeId);
  const inSet1 = pt.allocatedSet1.includes(nodeId);
  const inSet2 = pt.allocatedSet2.includes(nodeId);
  if (!inShared && !inSet1 && !inSet2) return false;
  const remaining = allocatedIds(pt).filter((id) => id !== nodeId);
  const reachable = bfsReachable(origin, new Set(remaining));
  if (!remaining.every((id) => reachable.has(id))) return false;
  if (inShared) pt.allocatedShared = pt.allocatedShared.filter((id) => id !== nodeId);
  if (inSet1) pt.allocatedSet1 = pt.allocatedSet1.filter((id) => id !== nodeId);
  if (inSet2) pt.allocatedSet2 = pt.allocatedSet2.filter((id) => id !== nodeId);
  pt.unspentPoints += 1;
  return true;
}

export function freeRespec(state: RunState, nodeId: string): boolean {
  if (state.passiveTree.freeRespecsRemaining <= 0) return false;
  if (!refundPassive(state, nodeId)) return false;
  state.passiveTree.freeRespecsRemaining -= 1;
  return true;
}

export function passivePointsForFloor(floor: number): number {
  return floor % 2 === 0 ? 1 : 0;
}

export function allNodesReachableFromOrigin(): boolean {
  const origins = Object.values(ORIGIN_IDS);
  const allIds = Object.keys(PASSIVE_NODE_BY_ID);
  for (const origin of origins) {
    const reachable = bfsReachableAll(origin);
    for (const id of allIds) {
      if (!reachable.has(id)) return false;
    }
  }
  return true;
}

function bfsReachableAll(start: string): Set<string> {
  const visited = new Set<string>([start]);
  const queue = [start];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const next of PASSIVE_GRAPH.get(cur) ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return visited;
}
