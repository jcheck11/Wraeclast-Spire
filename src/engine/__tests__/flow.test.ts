import { describe, it, expect } from 'vitest';
import { createNewRun, stepRun } from '../run';
import { createDefaultMetaProfile } from '../meta';
import { getAvailableNodes } from '../mapGen';
import type { RunState, MetaProfile } from '../types';

function freshRun(seed = 'flow-seed'): { run: RunState; meta: MetaProfile } {
  const meta = createDefaultMetaProfile();
  const run = createNewRun('titan', seed, 0, meta);
  return { run, meta };
}

describe('Gameplay flow: ancient intro -> map -> combat', () => {
  it('new run starts at ancient_intro with a generated map', () => {
    const { run } = freshRun();
    expect(run.phase).toBe('ancient_intro');
    expect(run.map.nodes.length).toBeGreaterThan(0);
    expect(run.map.currentNodeId).toBeNull();
  });

  it('after picking a blessing, the map has at least one selectable node', () => {
    const { run, meta } = freshRun();
    const after = stepRun(run, { type: 'PICK_ANCIENT_RELIC', relicId: 'bless_mire_hp' }, meta).state;
    expect(after.phase).toBe('map');
    const available = getAvailableNodes(after.map);
    expect(available.length).toBeGreaterThan(0);
  });

  it('moving to an available node advances the floor and enters an encounter', () => {
    const { run, meta } = freshRun();
    let state = stepRun(run, { type: 'PICK_ANCIENT_RELIC', relicId: 'bless_mire_hp' }, meta).state;
    const available = getAvailableNodes(state.map);
    expect(available.length).toBeGreaterThan(0);

    state = stepRun(state, { type: 'MOVE_TO_NODE', nodeId: available[0].id }, meta).state;
    expect(state.map.currentNodeId).toBe(available[0].id);
    expect(state.floor).toBe(1);
    // row-0 nodes are combat, so we should be in combat now
    expect(state.phase).toBe('combat');
    expect(state.combat).not.toBeNull();
  });

  it('every generated map is navigable from the start (regression: no dead maps)', () => {
    for (let i = 0; i < 25; i++) {
      const { run, meta } = freshRun(`nav-seed-${i}`);
      const state = stepRun(run, { type: 'PICK_ANCIENT_RELIC', relicId: 'bless_mire_hp' }, meta).state;
      expect(getAvailableNodes(state.map).length).toBeGreaterThan(0);
    }
  });

  it('map nodes form a connected path from entry row to boss row', () => {
    const { run } = freshRun('connect-seed');
    const boss = run.map.nodes.find((n) => n.type === 'boss');
    expect(boss).toBeDefined();
    // BFS from any row-0 node should reach the boss
    const starts = run.map.nodes.filter((n) => n.row === 0);
    const visited = new Set<string>();
    const queue = [...starts.map((n) => n.id)];
    starts.forEach((n) => visited.add(n.id));
    while (queue.length > 0) {
      const id = queue.shift()!;
      const node = run.map.nodes.find((n) => n.id === id)!;
      for (const c of node.connections) {
        if (!visited.has(c)) {
          visited.add(c);
          queue.push(c);
        }
      }
    }
    expect(visited.has(boss!.id)).toBe(true);
  });
});
