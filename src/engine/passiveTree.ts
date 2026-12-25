import type { PassiveTreeState, ClassId, Modifier } from './types';
import { passiveNodes, getPassiveNodeDef } from '../content/passiveNodes';

export interface PassiveTreeResult {
  success: boolean;
  error?: string;
}

export function getAllocatedNodes(state: PassiveTreeState, activeWeaponSet: 1 | 2, classId: ClassId): Set<string> {
  const allocated = new Set<string>();

  // Class origin is always allocated
  const originId = `origin_${classId}`;
  allocated.add(originId);

  // Shared nodes
  for (const id of state.allocatedShared) allocated.add(id);

  // Weapon set nodes
  if (activeWeaponSet === 1) {
    for (const id of state.allocatedSet1) allocated.add(id);
  } else {
    for (const id of state.allocatedSet2) allocated.add(id);
  }

  return allocated;
}

export function getAllAllocatedNodes(state: PassiveTreeState, classId: ClassId): Set<string> {
  const allocated = new Set<string>();
  allocated.add(`origin_${classId}`);
  for (const id of state.allocatedShared) allocated.add(id);
  for (const id of state.allocatedSet1) allocated.add(id);
  for (const id of state.allocatedSet2) allocated.add(id);
  return allocated;
}

export function canAllocateNode(state: PassiveTreeState, nodeId: string, mode: 'shared' | 'set1' | 'set2', classId: ClassId): PassiveTreeResult {
  const node = getPassiveNodeDef(nodeId);
  if (!node) return { success: false, error: 'Node not found' };

  if (node.type === 'origin') return { success: false, error: 'Origin nodes are pre-allocated' };

  const targetList = mode === 'shared' ? state.allocatedShared : mode === 'set1' ? state.allocatedSet1 : state.allocatedSet2;
  if (targetList.includes(nodeId)) return { success: false, error: 'Node already allocated' };

  // Check points available
  if (state.unspentPoints <= 0) return { success: false, error: 'No unspent points' };

  // Weapon set limits
  if (mode === 'set1' && state.allocatedSet1.length >= 8) return { success: false, error: 'Weapon Set I is full (max 8)' };
  if (mode === 'set2' && state.allocatedSet2.length >= 8) return { success: false, error: 'Weapon Set II is full (max 8)' };

  // Check reachability - must be adjacent to an allocated node
  const allAllocated = getAllAllocatedNodes(state, classId);
  const isAdjacent = node.connections.some((connId) => allAllocated.has(connId));
  if (!isAdjacent) return { success: false, error: 'Node is not adjacent to any allocated node' };

  return { success: true };
}

export function allocateNode(state: PassiveTreeState, nodeId: string, mode: 'shared' | 'set1' | 'set2', classId: ClassId): PassiveTreeResult {
  const check = canAllocateNode(state, nodeId, mode, classId);
  if (!check.success) return check;

  state.unspentPoints--;
  if (mode === 'shared') state.allocatedShared.push(nodeId);
  else if (mode === 'set1') state.allocatedSet1.push(nodeId);
  else state.allocatedSet2.push(nodeId);

  return { success: true };
}

export function canRefundNode(state: PassiveTreeState, nodeId: string, classId: ClassId): PassiveTreeResult {
  const allAllocated = getAllAllocatedNodes(state, classId);
  if (!allAllocated.has(nodeId)) return { success: false, error: 'Node not allocated' };

  const node = getPassiveNodeDef(nodeId);
  if (node?.type === 'origin') return { success: false, error: 'Cannot refund origin node' };

  // Check if refunding would disconnect the tree
  // Temporarily remove and check connectivity via BFS from origin
  const testAllocated = new Set(allAllocated);
  testAllocated.delete(nodeId);

  const originId = `origin_${classId}`;
  const visited = new Set<string>();
  const queue = [originId];
  visited.add(originId);

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentNode = getPassiveNodeDef(current);
    if (!currentNode) continue;
    for (const connId of currentNode.connections) {
      if (testAllocated.has(connId) && !visited.has(connId)) {
        visited.add(connId);
        queue.push(connId);
      }
    }
  }

  // Check if all remaining allocated nodes are still reachable
  for (const id of testAllocated) {
    if (!visited.has(id)) {
      return { success: false, error: 'Refunding would disconnect the tree' };
    }
  }

  return { success: true };
}

export function refundNode(state: PassiveTreeState, nodeId: string, classId: ClassId): PassiveTreeResult {
  const check = canRefundNode(state, nodeId, classId);
  if (!check.success) return check;

  const sharedIdx = state.allocatedShared.indexOf(nodeId);
  if (sharedIdx !== -1) {
    state.allocatedShared.splice(sharedIdx, 1);
  } else {
    const set1Idx = state.allocatedSet1.indexOf(nodeId);
    if (set1Idx !== -1) {
      state.allocatedSet1.splice(set1Idx, 1);
    } else {
      const set2Idx = state.allocatedSet2.indexOf(nodeId);
      if (set2Idx !== -1) state.allocatedSet2.splice(set2Idx, 1);
    }
  }

  state.unspentPoints++;
  return { success: true };
}

export function getActivePassiveModifiers(state: PassiveTreeState, activeWeaponSet: 1 | 2, classId: ClassId): Modifier[] {
  const allocated = getAllocatedNodes(state, activeWeaponSet, classId);
  const modifiers: Modifier[] = [];

  for (const nodeId of allocated) {
    const node = getPassiveNodeDef(nodeId);
    if (node) {
      modifiers.push(...node.modifiers);
    }
  }

  return modifiers;
}

export function verifyTreeConnectivity(): { connected: boolean; unreachableFromOrigins: string[] } {
  const origins = passiveNodes.filter((n) => n.type === 'origin');
  const unreachable: string[] = [];

  for (const node of passiveNodes) {
    if (node.type === 'origin') continue;
    let reachable = false;

    for (const origin of origins) {
      const visited = new Set<string>();
      const queue = [origin.id];
      visited.add(origin.id);

      while (queue.length > 0) {
        const current = queue.shift()!;
        if (current === node.id) {
          reachable = true;
          break;
        }
        const currentNode = getPassiveNodeDef(current);
        if (!currentNode) continue;
        for (const connId of currentNode.connections) {
          if (!visited.has(connId)) {
            visited.add(connId);
            queue.push(connId);
          }
        }
      }
      if (reachable) break;
    }

    if (!reachable) unreachable.push(node.id);
  }

  return { connected: unreachable.length === 0, unreachableFromOrigins: unreachable };
}
