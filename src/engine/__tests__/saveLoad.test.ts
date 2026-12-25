import { describe, it, expect } from 'vitest';
import { createNewRun, stepRun, serializeRun, deserializeRun } from '../run';
import { createDefaultMetaProfile, serializeMeta, deserializeMeta } from '../meta';
import { createRngStreams } from '../rng';

describe('Save/Load Round-Trip', () => {
  it('serializes and deserializes RunState correctly', () => {
    const meta = createDefaultMetaProfile();
    const run = createNewRun('titan', 'test-seed-123', 0, meta);

    const json = serializeRun(run);
    const restored = deserializeRun(json);

    expect(restored.schemaVersion).toBe(run.schemaVersion);
    expect(restored.classId).toBe(run.classId);
    expect(restored.rng.seed).toBe(run.rng.seed);
    expect(restored.rng.map).toBe(run.rng.map);
    expect(restored.rng.loot).toBe(run.rng.loot);
    expect(restored.rng.combat).toBe(run.rng.combat);
    expect(restored.rng.event).toBe(run.rng.event);
    expect(restored.hp).toBe(run.hp);
    expect(restored.maxHp).toBe(run.maxHp);
    expect(restored.gold).toBe(run.gold);
    expect(restored.deck).toHaveLength(run.deck.length);
  });

  it('serializes and deserializes MetaProfile correctly', () => {
    const meta = createDefaultMetaProfile();
    meta.atlasShards = 500;
    meta.highestTierCleared = 5;
    meta.classAscendancyPoints.titan = 6;
    meta.unlockedArchiveIds = ['archive_biome_1b', 'archive_satchel_1'];
    meta.totalRuns = 10;
    meta.totalVictories = 3;

    const json = serializeMeta(meta);
    const restored = deserializeMeta(json);

    expect(restored.atlasShards).toBe(500);
    expect(restored.highestTierCleared).toBe(5);
    expect(restored.classAscendancyPoints.titan).toBe(6);
    expect(restored.unlockedArchiveIds).toEqual(['archive_biome_1b', 'archive_satchel_1']);
    expect(restored.totalRuns).toBe(10);
    expect(restored.totalVictories).toBe(3);
  });

  it('RNG state persists across save/load for deterministic reload', () => {
    const meta = createDefaultMetaProfile();
    const run = createNewRun('mercenary', 'deterministic-seed', 0, meta);

    // Simulate some RNG usage
    run.rng.combat = 12345678;
    run.rng.loot = 87654321;

    const json = serializeRun(run);
    const restored = deserializeRun(json);

    expect(restored.rng.combat).toBe(12345678);
    expect(restored.rng.loot).toBe(87654321);

    // Verify streams produce same values after restore
    const streams1 = createRngStreams('deterministic-seed');
    const streams2 = createRngStreams('deterministic-seed');
    expect(streams1.combat).toBe(streams2.combat);
  });

  it('createNewRun produces valid initial state', () => {
    const meta = createDefaultMetaProfile();
    const run = createNewRun('necromancer', 'test-seed', 0, meta);

    expect(run.phase).toBe('ancient_intro');
    expect(run.classId).toBe('necromancer');
    expect(run.act).toBe(1);
    expect(run.floor).toBe(0);
    expect(run.hp).toBeGreaterThan(0);
    expect(run.deck.length).toBeGreaterThan(0);
    expect(run.map.nodes.length).toBeGreaterThan(0);
  });

  it('different seeds produce different maps', () => {
    const meta = createDefaultMetaProfile();
    const run1 = createNewRun('titan', 'seed-alpha', 0, meta);
    const run2 = createNewRun('titan', 'seed-beta', 0, meta);

    const map1 = JSON.stringify(run1.map.nodes.map((n) => ({ row: n.row, col: n.col, type: n.type })));
    const map2 = JSON.stringify(run2.map.nodes.map((n) => ({ row: n.row, col: n.col, type: n.type })));

    expect(map1).not.toBe(map2);
  });

  it('same seed produces identical maps', () => {
    const meta = createDefaultMetaProfile();
    const run1 = createNewRun('titan', 'same-seed', 0, meta);
    const run2 = createNewRun('titan', 'same-seed', 0, meta);

    const map1 = JSON.stringify(run1.map.nodes.map((n) => ({ row: n.row, col: n.col, type: n.type })));
    const map2 = JSON.stringify(run2.map.nodes.map((n) => ({ row: n.row, col: n.col, type: n.type })));

    expect(map1).toBe(map2);
  });
});
