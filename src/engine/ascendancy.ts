import type { AscendancyId, ClassId, MetaProfile, Modifier } from './types';
import { ascendancies, ascendancyNodes, getAscendancyDef, getAscendancyNodeDef } from '../content/ascendancies';

export function getAvailableAscendancies(classId: ClassId, meta: MetaProfile): AscendancyId[] {
  if (meta.highestTierCleared < 0) return [];
  return ascendancies.filter((a) => a.classId === classId).map((a) => a.id);
}

export function getEarnedAscendancyPoints(classId: ClassId, meta: MetaProfile): number {
  return meta.classAscendancyPoints[classId] ?? 0;
}

export function getAscendancyPointCap(tier: number): number {
  if (tier === 0) return 0;
  if (tier <= 2) return 2;
  if (tier <= 5) return 4;
  if (tier <= 8) return 6;
  return 8;
}

export function getUsableAscendancyPoints(classId: ClassId, meta: MetaProfile, tier: number): number {
  const earned = getEarnedAscendancyPoints(classId, meta);
  if (tier === 0) return 0;
  const cap = getAscendancyPointCap(tier);
  return Math.min(earned, cap);
}

export function canAllocateAscendancyNode(
  nodeId: string,
  ascendancyId: AscendancyId,
  allocatedNodes: string[],
  usablePoints: number,
): { success: boolean; error?: string } {
  const node = getAscendancyNodeDef(nodeId);
  if (!node) return { success: false, error: 'Node not found' };
  if (node.ascendancyId !== ascendancyId) return { success: false, error: 'Node does not belong to this Ascendancy' };
  if (allocatedNodes.includes(nodeId)) return { success: false, error: 'Node already allocated' };

  const ascDef = getAscendancyDef(ascendancyId);
  const nodeIndex = ascDef.nodeIds.indexOf(nodeId);

  // Must allocate in order (tier 1 -> 2 -> 3 -> 4)
  if (nodeIndex > 0) {
    const prevNodeId = ascDef.nodeIds[nodeIndex - 1];
    if (!allocatedNodes.includes(prevNodeId)) {
      return { success: false, error: 'Must allocate previous tier first' };
    }
  }

  const currentSpent = allocatedNodes.reduce((sum, id) => {
    const n = getAscendancyNodeDef(id);
    return sum + (n?.cost ?? 0);
  }, 0);

  if (currentSpent + node.cost > usablePoints) {
    return { success: false, error: 'Not enough Ascendancy Points' };
  }

  return { success: true };
}

export function getActiveAscendancyModifiers(ascendancyId: AscendancyId | null, allocatedNodes: string[]): Modifier[] {
  if (!ascendancyId) return [];
  const modifiers: Modifier[] = [];
  for (const nodeId of allocatedNodes) {
    const node = getAscendancyNodeDef(nodeId);
    if (node && node.ascendancyId === ascendancyId) {
      modifiers.push(...node.modifiers);
    }
  }
  return modifiers;
}

export function getAscendancySpecialEffects(ascendancyId: AscendancyId | null, allocatedNodes: string[]): string[] {
  if (!ascendancyId) return [];
  const effects: string[] = [];
  for (const nodeId of allocatedNodes) {
    const node = getAscendancyNodeDef(nodeId);
    if (node && node.ascendancyId === ascendancyId && node.specialEffect) {
      effects.push(node.specialEffect);
    }
  }
  return effects;
}

export function calculateAscendancyPointsEarned(tierCleared: number): number {
  // Clearing Tier 0 earns 2 pts, Tier 2 earns 4 pts, Tier 5 earns 6 pts, Tier 9 earns 8 pts
  if (tierCleared >= 9) return 8;
  if (tierCleared >= 5) return 6;
  if (tierCleared >= 2) return 4;
  if (tierCleared >= 0) return 2;
  return 0;
}

export function applyVictoryAscendancyProgress(
  meta: MetaProfile,
  classId: ClassId,
  tierCleared: number,
): { newPoints: number; pointsGained: number } {
  const currentPoints = meta.classAscendancyPoints[classId] ?? 0;
  const earnedFromTier = calculateAscendancyPointsEarned(tierCleared);
  const newPoints = Math.max(currentPoints, earnedFromTier);
  return { newPoints, pointsGained: newPoints - currentPoints };
}
