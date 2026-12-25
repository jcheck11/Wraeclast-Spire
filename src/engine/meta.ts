import type { MetaProfile, ClassId, RunState } from './types';
import { archiveUpgrades } from '../content/ancients';
import { calculateAtlasShards, getTierInfo, getWaystoneRewardBonus } from './waystone';
import { applyVictoryAscendancyProgress } from './ascendancy';

export function createDefaultMetaProfile(): MetaProfile {
  return {
    version: 1,
    atlasShards: 0,
    highestTierCleared: -1,
    classAscendancyPoints: { titan: 0, necromancer: 0, mercenary: 0 },
    unlockedArchiveIds: [],
    totalRuns: 0,
    totalVictories: 0,
    bestEndlessWave: 0,
  };
}

export function purchaseArchiveUpgrade(meta: MetaProfile, upgradeId: string): { success: boolean; error?: string; newMeta?: MetaProfile } {
  const upgrade = archiveUpgrades.find((u) => u.id === upgradeId);
  if (!upgrade) return { success: false, error: 'Upgrade not found' };
  if (meta.unlockedArchiveIds.includes(upgradeId)) return { success: false, error: 'Already purchased' };
  if (meta.atlasShards < upgrade.cost) return { success: false, error: 'Not enough Atlas Shards' };

  const newMeta: MetaProfile = {
    ...meta,
    atlasShards: meta.atlasShards - upgrade.cost,
    unlockedArchiveIds: [...meta.unlockedArchiveIds, upgradeId],
  };

  return { success: true, newMeta };
}

export function hasArchiveUpgrade(meta: MetaProfile, upgradeId: string): boolean {
  return meta.unlockedArchiveIds.includes(upgradeId);
}

export function getUnlockedBiomes(meta: MetaProfile): { act1B: boolean; act2B: boolean; act3B: boolean } {
  return {
    act1B: hasArchiveUpgrade(meta, 'archive_biome_1b'),
    act2B: hasArchiveUpgrade(meta, 'archive_biome_2b'),
    act3B: hasArchiveUpgrade(meta, 'archive_biome_3b'),
  };
}

export function getStartingCurrencies(meta: MetaProfile): { transmute: number; jeweller: number; vaal: number } {
  return {
    transmute: hasArchiveUpgrade(meta, 'archive_satchel_1') ? 1 : 0,
    jeweller: hasArchiveUpgrade(meta, 'archive_satchel_2') ? 1 : 0,
    vaal: hasArchiveUpgrade(meta, 'archive_satchel_3') ? 1 : 0,
  };
}

export function getExtraRespecs(meta: MetaProfile): number {
  return hasArchiveUpgrade(meta, 'archive_respec') ? 2 : 0;
}

export function getUnlockedSupportCount(meta: MetaProfile): number {
  let count = 0;
  if (hasArchiveUpgrade(meta, 'archive_gem_pool_1')) count += 2;
  if (hasArchiveUpgrade(meta, 'archive_gem_pool_2')) count += 2;
  if (hasArchiveUpgrade(meta, 'archive_gem_pool_3')) count += 2;
  return count;
}

export function getUnlockedUniqueCount(meta: MetaProfile): number {
  let count = 0;
  if (hasArchiveUpgrade(meta, 'archive_unique_pool_1')) count += 5;
  if (hasArchiveUpgrade(meta, 'archive_unique_pool_2')) count += 5;
  if (hasArchiveUpgrade(meta, 'archive_unique_pool_3')) count += 5;
  return count;
}

export interface RunEndResult {
  atlasShardsEarned: number;
  newHighestTier: number;
  ascendancyPointsGained: number;
  newMeta: MetaProfile;
}

export function concludeRun(run: RunState, meta: MetaProfile, victory: boolean): RunEndResult {
  const tierInfo = getTierInfo(run.waystone.tier);
  const modifierBonus = getWaystoneRewardBonus(run.waystone.modifierIds);
  const floorsCleared = (run.act - 1) * 15 + run.floor;

  const atlasShardsEarned = calculateAtlasShards(
    floorsCleared,
    run.stats.elitesSlain,
    run.stats.bossesSlain,
    victory,
    tierInfo.atlasShardMult * run.waystone.bonusRewardMult,
    modifierBonus,
  );

  let newHighestTier = meta.highestTierCleared;
  let ascendancyPointsGained = 0;
  const newClassPoints = { ...meta.classAscendancyPoints };

  if (victory) {
    if (run.waystone.tier > meta.highestTierCleared) {
      newHighestTier = Math.min(15, run.waystone.tier);
    }
    const ascResult = applyVictoryAscendancyProgress(meta, run.classId, run.waystone.tier);
    newClassPoints[run.classId] = ascResult.newPoints;
    ascendancyPointsGained = ascResult.pointsGained;
  }

  const newMeta: MetaProfile = {
    ...meta,
    atlasShards: meta.atlasShards + atlasShardsEarned,
    highestTierCleared: newHighestTier,
    classAscendancyPoints: newClassPoints,
    totalRuns: meta.totalRuns + 1,
    totalVictories: meta.totalVictories + (victory ? 1 : 0),
    bestEndlessWave: Math.max(meta.bestEndlessWave, run.endlessWave),
  };

  return {
    atlasShardsEarned,
    newHighestTier,
    ascendancyPointsGained,
    newMeta,
  };
}

export function serializeMeta(meta: MetaProfile): string {
  return JSON.stringify(meta);
}

export function deserializeMeta(json: string): MetaProfile {
  const parsed = JSON.parse(json);
  return { ...createDefaultMetaProfile(), ...parsed };
}
