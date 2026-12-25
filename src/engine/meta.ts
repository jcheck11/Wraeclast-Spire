import type { MetaProfile, RunState, MetaDelta, ClassId } from './types';
import { ARCHIVE_UPGRADES } from '../content/registry';
import { WAYSTONE_SCALING } from './waystone';

export function initialMeta(): MetaProfile {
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

export function shardsForRun(state: RunState, victory: boolean): number {
  const floorsCleared = state.floor;
  const scaling = WAYSTONE_SCALING(state.waystone.tier);
  const base = state.floor * 3 + state.stats.elitesSlain * 8 + state.stats.bossesSlain * 25 + (victory ? 60 : 0);
  return Math.floor(base * scaling.shardMult * state.waystone.bonusRewardMult);
}

export function applyMetaDelta(meta: MetaProfile, delta: MetaDelta): MetaProfile {
  const next: MetaProfile = {
    ...meta,
    atlasShards: meta.atlasShards + delta.atlasShards,
    classAscendancyPoints: { ...meta.classAscendancyPoints },
    unlockedArchiveIds: [...meta.unlockedArchiveIds],
  };
  if (delta.highestTierCleared !== undefined && delta.highestTierCleared > meta.highestTierCleared) {
    next.highestTierCleared = Math.min(15, delta.highestTierCleared);
  }
  if (delta.classAscendancyPoints) {
    for (const [classId, pts] of Object.entries(delta.classAscendancyPoints)) {
      const cid = classId as ClassId;
      next.classAscendancyPoints[cid] = Math.max(next.classAscendancyPoints[cid] ?? 0, pts ?? 0);
    }
  }
  if (delta.totalRuns) next.totalRuns += delta.totalRuns;
  if (delta.totalVictories) next.totalVictories += delta.totalVictories;
  if (delta.bestEndlessWave !== undefined) next.bestEndlessWave = Math.max(next.bestEndlessWave, delta.bestEndlessWave);
  return next;
}

export function buyArchiveUpgrade(meta: MetaProfile, upgradeId: string): MetaProfile | null {
  const upgrade = ARCHIVE_UPGRADES.find((u) => u.id === upgradeId);
  if (!upgrade) return null;
  if (meta.unlockedArchiveIds.includes(upgradeId)) return null;
  if (meta.atlasShards < upgrade.cost) return null;
  return {
    ...meta,
    atlasShards: meta.atlasShards - upgrade.cost,
    unlockedArchiveIds: [...meta.unlockedArchiveIds, upgradeId],
  };
}
