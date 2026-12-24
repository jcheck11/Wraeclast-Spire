import type { WaystoneConfig, MetaProfile } from './types';
import { waystoneMods } from '../content/waystoneMods';
import { Rng } from './rng';

export interface WaystoneTierInfo {
  tier: number;
  enemyHpMult: number;
  enemyDmgMult: number;
  mandatoryMods: number;
  eliteExtraMods: number;
  ascendancyPtCap: number;
  atlasShardMult: number;
}

const TIER_TABLE: WaystoneTierInfo[] = [
  { tier: 0, enemyHpMult: 1.00, enemyDmgMult: 1.00, mandatoryMods: 0, eliteExtraMods: 0, ascendancyPtCap: 0, atlasShardMult: 1.0 },
  { tier: 1, enemyHpMult: 1.10, enemyDmgMult: 1.05, mandatoryMods: 1, eliteExtraMods: 0, ascendancyPtCap: 2, atlasShardMult: 1.25 },
  { tier: 2, enemyHpMult: 1.18, enemyDmgMult: 1.10, mandatoryMods: 2, eliteExtraMods: 0, ascendancyPtCap: 2, atlasShardMult: 1.50 },
  { tier: 3, enemyHpMult: 1.26, enemyDmgMult: 1.15, mandatoryMods: 2, eliteExtraMods: 1, ascendancyPtCap: 4, atlasShardMult: 1.75 },
  { tier: 4, enemyHpMult: 1.35, enemyDmgMult: 1.20, mandatoryMods: 3, eliteExtraMods: 1, ascendancyPtCap: 4, atlasShardMult: 2.0 },
  { tier: 5, enemyHpMult: 1.45, enemyDmgMult: 1.25, mandatoryMods: 3, eliteExtraMods: 1, ascendancyPtCap: 4, atlasShardMult: 2.3 },
  { tier: 6, enemyHpMult: 1.55, enemyDmgMult: 1.30, mandatoryMods: 4, eliteExtraMods: 1, ascendancyPtCap: 6, atlasShardMult: 2.6 },
  { tier: 7, enemyHpMult: 1.65, enemyDmgMult: 1.35, mandatoryMods: 4, eliteExtraMods: 1, ascendancyPtCap: 6, atlasShardMult: 2.9 },
  { tier: 8, enemyHpMult: 1.75, enemyDmgMult: 1.40, mandatoryMods: 4, eliteExtraMods: 1, ascendancyPtCap: 6, atlasShardMult: 3.2 },
  { tier: 9, enemyHpMult: 1.90, enemyDmgMult: 1.45, mandatoryMods: 5, eliteExtraMods: 2, ascendancyPtCap: 8, atlasShardMult: 3.6 },
  { tier: 10, enemyHpMult: 2.00, enemyDmgMult: 1.50, mandatoryMods: 5, eliteExtraMods: 2, ascendancyPtCap: 8, atlasShardMult: 4.0 },
  { tier: 11, enemyHpMult: 2.15, enemyDmgMult: 1.55, mandatoryMods: 5, eliteExtraMods: 2, ascendancyPtCap: 8, atlasShardMult: 4.4 },
  { tier: 12, enemyHpMult: 2.30, enemyDmgMult: 1.60, mandatoryMods: 6, eliteExtraMods: 2, ascendancyPtCap: 8, atlasShardMult: 5.0 },
  { tier: 13, enemyHpMult: 2.50, enemyDmgMult: 1.70, mandatoryMods: 6, eliteExtraMods: 2, ascendancyPtCap: 8, atlasShardMult: 5.5 },
  { tier: 14, enemyHpMult: 2.65, enemyDmgMult: 1.75, mandatoryMods: 6, eliteExtraMods: 2, ascendancyPtCap: 8, atlasShardMult: 6.0 },
  { tier: 15, enemyHpMult: 2.80, enemyDmgMult: 1.80, mandatoryMods: 6, eliteExtraMods: 2, ascendancyPtCap: 8, atlasShardMult: 6.5 },
];

export function getTierInfo(tier: number): WaystoneTierInfo {
  return TIER_TABLE[Math.max(0, Math.min(15, tier))];
}

export function rollWaystoneModifiers(tier: number, rng: Rng, extraMods: number = 0): string[] {
  const info = getTierInfo(tier);
  const totalMods = info.mandatoryMods + extraMods;
  if (totalMods === 0) return [];

  const prefixes = waystoneMods.filter((m) => m.slot === 'prefix');
  const suffixes = waystoneMods.filter((m) => m.slot === 'suffix');
  const selected: string[] = [];

  const shuffledPrefixes = rng.shuffle(prefixes);
  const shuffledSuffixes = rng.shuffle(suffixes);

  let prefixIdx = 0;
  let suffixIdx = 0;

  for (let i = 0; i < totalMods; i++) {
    // Alternate between prefix and suffix, or random
    const usePrefix = i % 2 === 0 ? prefixIdx < shuffledPrefixes.length : suffixIdx >= shuffledSuffixes.length;
    if (usePrefix && prefixIdx < shuffledPrefixes.length) {
      selected.push(shuffledPrefixes[prefixIdx++].id);
    } else if (suffixIdx < shuffledSuffixes.length) {
      selected.push(shuffledSuffixes[suffixIdx++].id);
    } else if (prefixIdx < shuffledPrefixes.length) {
      selected.push(shuffledPrefixes[prefixIdx++].id);
    }
  }

  return selected;
}

export function createWaystone(tier: number, seed: string, rng: Rng): WaystoneConfig {
  const modifierIds = rollWaystoneModifiers(tier, rng);
  return {
    tier,
    modifierIds,
    corrupted: false,
    bonusRewardMult: 1.0,
  };
}

export function canSelectTier(tier: number, meta: MetaProfile): boolean {
  const maxAllowed = Math.min(15, meta.highestTierCleared + 1);
  return tier >= 0 && tier <= maxAllowed;
}

export function alterWaystone(waystone: WaystoneConfig, meta: MetaProfile, rng: Rng): { success: boolean; error?: string; newWaystone?: WaystoneConfig } {
  if (meta.atlasShards < 15) return { success: false, error: 'Not enough Atlas Shards (need 15)' };
  const newMods = rollWaystoneModifiers(waystone.tier, rng, waystone.corrupted ? 2 : 0);
  return {
    success: true,
    newWaystone: { ...waystone, modifierIds: newMods },
  };
}

export function exaltWaystone(waystone: WaystoneConfig, meta: MetaProfile, rng: Rng): { success: boolean; error?: string; newWaystone?: WaystoneConfig } {
  if (meta.atlasShards < 25) return { success: false, error: 'Not enough Atlas Shards (need 25)' };
  const extraMods = rollWaystoneModifiers(0, rng, 1);
  const newModId = extraMods[0];
  if (!newModId || waystone.modifierIds.includes(newModId)) {
    return { success: false, error: 'No available modifiers to add' };
  }
  return {
    success: true,
    newWaystone: {
      ...waystone,
      modifierIds: [...waystone.modifierIds, newModId],
      bonusRewardMult: waystone.bonusRewardMult + 0.25,
    },
  };
}

export function vaalWaystone(waystone: WaystoneConfig, meta: MetaProfile, rng: Rng): { success: boolean; error?: string; newWaystone?: WaystoneConfig } {
  if (meta.atlasShards < 40) return { success: false, error: 'Not enough Atlas Shards (need 40)' };
  if (waystone.corrupted) return { success: false, error: 'Waystone is already corrupted' };

  const brutalMods = rollWaystoneModifiers(0, rng, 2);
  return {
    success: true,
    newWaystone: {
      ...waystone,
      modifierIds: [...waystone.modifierIds, ...brutalMods],
      corrupted: true,
      bonusRewardMult: waystone.bonusRewardMult + 0.30,
      startingBonus: rng.chance(0.5) ? 'corrupted_3socket_card' : 'unique_gear',
    },
  };
}

export function getWaystoneRewardBonus(modifierIds: string[]): number {
  let bonus = 0;
  for (const id of modifierIds) {
    const mod = waystoneMods.find((m) => m.id === id);
    if (mod) bonus += mod.rewardBonus;
  }
  return bonus;
}

export function calculateAtlasShards(
  floorsCleared: number,
  elitesSlain: number,
  bossesSlain: number,
  victory: boolean,
  waystoneShardMult: number,
  modifierBonus: number,
): number {
  const base = floorsCleared * 3 + elitesSlain * 8 + bossesSlain * 25 + (victory ? 60 : 0);
  const mult = waystoneShardMult * (1 + modifierBonus / 100);
  return Math.floor(base * mult);
}
