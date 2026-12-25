import { describe, it, expect } from 'vitest';
import { WAYSTONE_SCALING, rollWaystone, ascendancyPointsForTier, WAYSTONE_CRAFT_COSTS } from '../waystone';
import { CountingRng } from '../rng';
import { WAYSTONE_MODS } from '../../content/waystoneMods';

describe('Waystone tier scaling', () => {
  it('matches the tier 0-15 scaling table', () => {
    expect(WAYSTONE_SCALING(0)).toMatchObject({ hpMult: 1, dmgMult: 1, mandatoryMods: 0, ascendancyPtCap: 0, shardMult: 1 });
    expect(WAYSTONE_SCALING(1).hpMult).toBeCloseTo(1.12, 2);
    expect(WAYSTONE_SCALING(15).hpMult).toBeCloseTo(2.8, 1);
    expect(WAYSTONE_SCALING(15).dmgMult).toBeCloseTo(1.83, 2);
    expect(WAYSTONE_SCALING(3).mandatoryMods).toBe(2);
    expect(WAYSTONE_SCALING(4).mandatoryMods).toBe(3);
    expect(WAYSTONE_SCALING(7).mandatoryMods).toBe(4);
    expect(WAYSTONE_SCALING(10).mandatoryMods).toBe(5);
    expect(WAYSTONE_SCALING(13).mandatoryMods).toBe(6);
    expect(WAYSTONE_SCALING(3).eliteExtraMods).toBe(1);
    expect(WAYSTONE_SCALING(10).eliteExtraMods).toBe(2);
    expect(WAYSTONE_SCALING(9).ascendancyPtCap).toBe(8);
  });

  it('rolls the correct number of mandatory modifiers', () => {
    const rng = new CountingRng(777);
    const w = rollWaystone(rng, 9);
    expect(w.tier).toBe(9);
    expect(w.modifierIds.length).toBe(WAYSTONE_SCALING(9).mandatoryMods);
    for (const id of w.modifierIds) {
      expect(WAYSTONE_MODS.some((m) => m.id === id)).toBe(true);
    }
  });

  it('adds bonus reward multipliers from modifier shard bonuses', () => {
    const rng = new CountingRng(31337);
    const w = rollWaystone(rng, 1);
    expect(w.bonusRewardMult).toBeGreaterThanOrEqual(1.1);
  });

  it('corrupted vaal waystones gain extra brutal modifiers and a starting bonus', () => {
    const rng = new CountingRng(555);
    const w = rollWaystone(rng, 5, 0, true);
    expect(w.corrupted).toBe(true);
    expect(w.startingBonus).toBe('corrupted_3socket_card');
    expect(w.modifierIds.length).toBeGreaterThan(WAYSTONE_SCALING(5).mandatoryMods);
  });

  it('grants ascendancy points by tier cleared', () => {
    expect(ascendancyPointsForTier(0)).toBe(2);
    expect(ascendancyPointsForTier(2)).toBe(4);
    expect(ascendancyPointsForTier(5)).toBe(6);
    expect(ascendancyPointsForTier(9)).toBe(8);
    expect(ascendancyPointsForTier(15)).toBe(8);
  });

  it('exposes the documented crafting costs', () => {
    expect(WAYSTONE_CRAFT_COSTS.alter).toBe(15);
    expect(WAYSTONE_CRAFT_COSTS.exalt).toBe(25);
    expect(WAYSTONE_CRAFT_COSTS.vaal).toBe(40);
  });
});
