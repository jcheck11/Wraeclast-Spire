import type { ActMapGraph, MapNode } from './types';
import { Rng } from './rng';

const MAP_WIDTH = 7;
const MAP_HEIGHT = 15;

type NodeType = MapNode['type'];

const NODE_WEIGHTS: Record<NodeType, number> = {
  combat: 45,
  elite: 14,
  event: 18,
  campfire: 12,
  merchant: 7,
  treasure: 4,
  boss: 0,
};

function rollNodeType(rng: Rng, row: number): NodeType {
  if (row === 0) return 'combat';
  if (row === MAP_HEIGHT - 1) return 'boss';
  if (row === MAP_HEIGHT - 2) return 'campfire';
  if (row === 7) return 'treasure';

  const entries = Object.entries(NODE_WEIGHTS).filter(([type]) => type !== 'boss');
  const totalWeight = entries.reduce((sum, [, w]) => sum + w, 0);
  let roll = rng.next() * totalWeight;

  for (const [type, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return type as NodeType;
  }
  return 'combat';
}

export function generateActMap(act: 1 | 2 | 3, biomeVariant: 'A' | 'B', rng: Rng): ActMapGraph {
  const nodes: MapNode[] = [];

  // Generate nodes row by row
  for (let row = 0; row < MAP_HEIGHT; row++) {
    const nodesInRow = row === 0 ? rng.nextInt(3, 4) : row === MAP_HEIGHT - 1 ? 1 : rng.nextInt(2, 4);

    for (let i = 0; i < nodesInRow; i++) {
      const col = nodesInRow === 1 ? 3 : Math.floor((i / (nodesInRow - 1)) * (MAP_WIDTH - 1));
      const id = `n_${row}_${col}_${i}`;
      const type = rollNodeType(rng, row);
      nodes.push({
        id,
        row,
        col,
        type,
        connections: [],
        visited: false,
      });
    }
  }

  // Connect nodes between rows
  for (let row = 0; row < MAP_HEIGHT - 1; row++) {
    const currentRow = nodes.filter((n) => n.row === row);
    const nextRow = nodes.filter((n) => n.row === row + 1);

    for (const node of currentRow) {
      // Connect to 1-2 nearest nodes in next row
      const sortedNext = [...nextRow].sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
      const numConnections = rng.nextInt(1, Math.min(2, sortedNext.length));
      for (let i = 0; i < numConnections; i++) {
        if (sortedNext[i] && !node.connections.includes(sortedNext[i].id)) {
          node.connections.push(sortedNext[i].id);
        }
      }
    }

    // Ensure all next-row nodes have at least one incoming connection
    for (const nextNode of nextRow) {
      const hasIncoming = currentRow.some((n) => n.connections.includes(nextNode.id));
      if (!hasIncoming && currentRow.length > 0) {
        const nearest = [...currentRow].sort((a, b) => Math.abs(a.col - nextNode.col) - Math.abs(b.col - nextNode.col))[0];
        nearest.connections.push(nextNode.id);
      }
    }
  }

  return {
    nodes,
    currentNodeId: null,
    act,
    biomeVariant,
  };
}

export function getAvailableNodes(map: ActMapGraph): MapNode[] {
  if (map.currentNodeId === null) {
    // First move - can go to any row 0 node
    return map.nodes.filter((n) => n.row === 0);
  }

  const currentNode = map.nodes.find((n) => n.id === map.currentNodeId);
  if (!currentNode) return [];

  return map.nodes.filter((n) => currentNode.connections.includes(n.id));
}

export function canMoveToNode(map: ActMapGraph, nodeId: string): boolean {
  const available = getAvailableNodes(map);
  return available.some((n) => n.id === nodeId);
}

export function moveToNode(map: ActMapGraph, nodeId: string): { success: boolean; node?: MapNode; error?: string } {
  if (!canMoveToNode(map, nodeId)) {
    return { success: false, error: 'Cannot move to that node' };
  }

  const node = map.nodes.find((n) => n.id === nodeId);
  if (!node) return { success: false, error: 'Node not found' };

  // Mark current as visited
  if (map.currentNodeId) {
    const current = map.nodes.find((n) => n.id === map.currentNodeId);
    if (current) current.visited = true;
  }

  map.currentNodeId = nodeId;
  return { success: true, node };
}

export function getNodeTypeEncounter(nodeType: NodeType): string {
  switch (nodeType) {
    case 'combat': return 'combat';
    case 'elite': return 'elite';
    case 'event': return 'event';
    case 'campfire': return 'campfire';
    case 'merchant': return 'merchant';
    case 'treasure': return 'treasure';
    case 'boss': return 'boss';
    default: return 'combat';
  }
}
