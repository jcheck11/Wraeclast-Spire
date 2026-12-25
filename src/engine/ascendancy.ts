import type { AscendancyId, ClassId, MetaProfile } from './types';
import { ASCENDANCY_BY_ID } from '../content/registry';
import { ascendancyPointsForTier } from './waystone';

export function ascendanciesForClass(classId: ClassId): AscendancyId[] {
  return (Object.values(ASCENDANCY_BY_ID) as (typeof ASCENDANCY_BY_ID)[string][])
    .filter((a) => a.classId === classId)
    .map((a) => a.id as AscendancyId);
}

export function canAllocateAscendancyNode(state: { ascendancyId: AscendancyId | null; allocatedAscendancyNodes: string[]; waystone: { tier: number } }, nodeId: string, meta: MetaProfile): { ok: boolean; reason?: string } {
  if (!state.ascendancyId) return { ok: false, reason: 'no ascendancy selected' };
  const asc = ASCENDANCY_BY_ID[state.ascendancyId];
  const node = asc.nodes.find((n) => n.id === nodeId);
  if (!node) return { ok: false, reason: 'node not in ascendancy' };
  if (state.allocatedAscendancyNodes.includes(nodeId)) return { ok: false, reason: 'already allocated' };
  const earned = meta.classAscendancyPoints[classIdOf(state.ascendancyId)] ?? 0;
  const spent = state.allocatedAscendancyNodes.length * 2;
  if (spent + node.points > earned) return { ok: false, reason: 'not enough ascendancy points' };
  return { ok: true };
}

export function classIdOf(ascId: string): ClassId {
  const asc = ASCENDANCY_BY_ID[ascId];
  return (asc?.classId ?? 'titan') as ClassId;
}

export function pointsFromTierClear(tierCleared: number, classId: ClassId, meta: MetaProfile): number {
  const earned = ascendancyPointsForTier(tierCleared);
  return Math.max(earned, meta.classAscendancyPoints[classId] ?? 0);
}

export function maxPointsUsable(waystoneTier: number, earned: number): number {
  if (waystoneTier >= 1) return earned;
  return 0;
}
