import { describe, it, expect } from 'vitest';
import { getTierInfo, rollWaystoneModifiers, createWaystone, canSelectTier, calculateAtlasShards, getWaystoneRewardBonus } from '../waystone';
import { createDefaultMetaProfile } from '../meta';
import { Rng } from '../rng';
import { waystoneMods } from '../../content/waystoneMods';

describe('Waystone System', () => {
  it('has 16 tiers (0-15)', () => {
    for (let t = 0; t <= 15; t++) {
      const info = getTierInfo(t);
      expect(info.tier).toBe(t);
    }
  });

  it('tier 0 has no modifiers and 1.0x multipliers', () => {
    const info = getTierInfo(0);
    expect(info.enemyHpMult).toBe(1.0);
    expect(info.enemyDmgMult).toBe(1.0);
    expect(info.mandatoryMods).toBe(0);
    expect(info.atlasShardMult).toBe(1.0);
  });

  it('higher tiers have increased difficulty', () => {
    const t0 = getTierInfo(0);
    const t15 = getTierInfo(15);
    expect(t15.enemyHpMult).toBeGreaterThan(t0.enemyHpMult);
    expect(t15.enemyDmgMult).toBeGreaterThan(t0.enemyDmgMult);
    expect(t15.atlasShardMult).toBeGreaterThan(t0.atlasShardMult);
  });

  it('rollWaystoneModifiers returns correct count', () => {
    const rng = new Rng(12345);
    const mods0 = rollWaystoneModifiers(0, rng);
    expect(mods0).toHaveLength(0);

    const mods3 = rollWaystoneModifiers(3, rng);
    expect(mods3).toHaveLength(getTierInfo(3).mandatoryMods);

    const mods10 = rollWaystoneModifiers(10, rng);
    expect(mods10).toHaveLength(getTierInfo(10).mandatoryMods);
  });

  it('rolled modifiers are valid IDs', () => {
    const rng = new Rng(99999);
    const mods = rollWaystoneModifiers(15, rng);
    const validIds = new Set(waystoneMods.map((m) => m.id));
    for (const id of mods) {
      expect(validIds.has(id)).toBe(true);
    }
  });

  it('rolled modifiers have no duplicates', () => {
    const rng = new Rng(77777);
    const mods = rollWaystoneModifiers(15, rng);
    expect(new Set(mods).size).toBe(mods.length);
  });

  it('canSelectTier respects progression', () => {
    const meta = createDefaultMetaProfile();
    // highestTierCleared = -1, so max selectable = -1 + 1 = 0
    expect(canSelectTier(0, meta)).toBe(true);
    expect(canSelectTier(1, meta)).toBe(false);

    meta.highestTierCleared = 0;
    expect(canSelectTier(0, meta)).toBe(true);
    expect(canSelectTier(1, meta)).toBe(true);
    expect(canSelectTier(2, meta)).toBe(false);

    meta.highestTierCleared = 15;
    expect(canSelectTier(15, meta)).toBe(true);
  });

  it('calculateAtlasShards applies formula correctly', () => {
    const shards = calculateAtlasShards(15, 5, 1, true, 1.0, 0);
    // 15*3 + 5*8 + 1*25 + 60 = 45 + 40 + 25 + 60 = 170
    expect(shards).toBe(170);
  });

  it('calculateAtlasShards applies multiplier', () => {
    const shards = calculateAtlasShards(15, 5, 1, true, 2.0, 0);
    expect(shards).toBe(340);
  });

  it('getWaystoneRewardBonus sums modifier bonuses', () => {
    const bonus = getWaystoneRewardBonus(['mod_extra_fire', 'mod_enemy_armor']);
    expect(bonus).toBe(20); // 10 + 10
  });

  it('createWaystone produces valid config', () => {
    const rng = new Rng(42);
    const ws = createWaystone(5, 'test-seed', rng);
    expect(ws.tier).toBe(5);
    expect(ws.corrupted).toBe(false);
    expect(ws.bonusRewardMult).toBe(1.0);
    expect(ws.modifierIds).toHaveLength(getTierInfo(5).mandatoryMods);
  });
});
