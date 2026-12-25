import type { ActMapGraph, MapNode, RngStreams } from './types';
import { CountingRng } from './rng';

export type NodeKind = MapNode['kind'];

// 7 columns wide x 15 rows DAG per Act.
// Row 1: 3-4 entry nodes; Row 8: guaranteed Treasure; Row 14: Campfire; Row 15: Act Boss.

export function generateActMap(act: 1 | 2 | 3, rngStreams: RngStreams): ActMapGraph {
  const rng = new CountingRng(rngStreams.map);
  const nodes: MapNode[] = [];
  const rows: string[][] = [];

  const entryCount = rng.int(3, 4);
  for (let row = 1; row <= 15; row++) {
    const rowIds: string[] = [];
    if (row === 15) {
      nodes.push({ id: `n_${act}_15_3`, row, col: 3, kind: 'boss', next: [] });
      rowIds.push(`n_${act}_15_3`);
      rows.push(rowIds);
      continue;
    }
    const width = row === 1 ? entryCount : row === 14 ? rng.int(2, 3) : rng.int(3, 5);
    const cols = pickCols(rng, width, 0, 6);
    for (const col of cols) {
      const id = `n_${act}_${row}_${col}`;
      let kind: NodeKind;
      if (row === 14) kind = 'campfire';
      else if (row === 8) kind = 'treasure';
      else kind = rollKind(rng, row);
      nodes.push({ id, row, col, kind, next: [] });
      rowIds.push(id);
    }
    rows.push(rowIds);
  }

  // Connect rows into a DAG: each node connects to 1-2 nodes in next row with col affinity.
  for (let r = 0; r < rows.length - 1; r++) {
    const current = rows[r];
    const next = rows[r + 1];
    for (const id of current) {
      const col = Number(id.split('_')[3]);
      const sorted = [...next].sort((a, b) => Math.abs(Number(a.split('_')[3]) - col) - Math.abs(Number(b.split('_')[3]) - col));
      const links = rng.chance(60) && sorted.length > 1 ? 2 : 1;
      for (let i = 0; i < links && i < sorted.length; i++) {
        const target = sorted[i];
        if (!nodes.find((n) => n.id === id)!.next.includes(target)) {
          nodes.find((n) => n.id === id)!.next.push(target);
        }
      }
    }
    // Ensure every next-row node has at least one parent
    for (const id of next) {
      if (!nodes.some((n) => n.next.includes(id))) {
        const col = Number(id.split('_')[3]);
        const parent = [...current].sort((a, b) => Math.abs(Number(a.split('_')[3]) - col) - Math.abs(Number(b.split('_')[3]) - col))[0];
        nodes.find((n) => n.id === parent)!.next.push(id);
      }
    }
  }

  return {
    act,
    nodes,
    currentNodeId: null,
    visitedNodeIds: [],
    reachableNodeIds: rows[0],
  };
}

function pickCols(rng: CountingRng, count: number, min: number, max: number): number[] {
  const cols = new Set<number>();
  let guard = 0;
  while (cols.size < count && guard < 100) {
    cols.add(rng.int(min, max));
    guard++;
  }
  return [...cols].sort((a, b) => a - b);
}

function rollKind(rng: CountingRng, row: number): NodeKind {
  if (row === 15) return 'boss';
  const roll = rng.next() * 100;
  if (roll < 45) return 'combat';
  if (roll < 59) return 'elite';
  if (roll < 77) return 'event';
  if (roll < 89) return 'campfire';
  if (roll < 96) return 'merchant';
  return 'treasure';
}

export function reachableFrom(graph: ActMapGraph): string[] {
  if (!graph.currentNodeId) return graph.nodes.filter((n) => n.row === 1).map((n) => n.id);
  const cur = graph.nodes.find((n) => n.id === graph.currentNodeId);
  return cur?.next ?? [];
}
