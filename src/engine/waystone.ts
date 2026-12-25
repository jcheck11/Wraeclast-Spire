import type { RngStream } from './rng';
import type { WaystoneConfig } from './types';
import { WAYSTONE_PREFIXES, WAYSTONE_SUFFIXES } from '../content/waystoneMods';

export interface TierScaling {
  hpMult: number;
  dmgMult: number;
  mandatoryMods: number;
  eliteExtraMods: number;
  ascendancyPtCap: number;
  shardMult: number;
}

export function WAYSTONE_SCALING(tier: number): TierScaling {
  const t = Math.max(0, Math.min(15, tier));
  const hp = 1 + t * 0.12;
  const dmg = 1 + t * 0.055;
  const mandatoryMods = t === 0 ? 0 : t === 1 ? 1 : t === 2 ? 2 : t === 3 ? 2 : t <= 5 ? 3 : t <= 8 ? 4 : t <= 11 ? 5 : 6;
  const eliteExtraMods = t <= 2 ? 0 : t <= 8 ? 1 : 2;
  const ascendancyPtCap = t === 0 ? 0 : t <= 2 ? 2 : t <= 5 ? 4 : t <= 8 ? 6 : 8;
  const shardMult = 1 + t * 0.38;
  return {
    hpMult: Math.round(hp * 100) / 100,
    dmgMult: Math.round(dmg * 100) / 100,
    mandatoryMods,
    eliteExtraMods,
    ascendancyPtCap,
    shardMult: Math.round(shardMult * 100) / 100,
  };
}

export function rollWaystone(rng: RngStream, tier: number, exalted = 0, corrupted = false): WaystoneConfig {
  const scaling = WAYSTONE_SCALING(tier);
  const count = scaling.mandatoryMods + exalted;
  const mods: string[] = [];
  const prefixes = rng.shuffle([...WAYSTONE_PREFIXES.map((m) => m.id)]);
  const suffixes = rng.shuffle([...WAYSTONE_SUFFIXES.map((m) => m.id)]);
  const half = Math.floor(count / 2);
  for (let i = 0; i < count; i++) {
    if (i < half || suffixes.length === 0) {
      if (prefixes.length > 0) mods.push(prefixes.pop()!);
    } else if (suffixes.length > 0) {
      mods.push(suffixes.pop()!);
    }
  }
  if (corrupted) {
    const brutal = prefixes.slice(0, 2).concat(suffixes.slice(0, 2));
    for (const b of brutal.slice(0, 2)) if (!mods.includes(b)) mods.push(b);
  }
  const bonusMult = 1 + mods.reduce((acc, id) => {
    const p = WAYSTONE_PREFIXES.find((m) => m.id === id);
    const s = WAYSTONE_SUFFIXES.find((m) => m.id === id);
    return acc + (p?.shardBonusPct ?? s?.shardBonusPct ?? 0) / 100;
  }, 0);
  return {
    tier,
    modifierIds: mods,
    corrupted,
    bonusRewardMult: Math.round(bonusMult * 100) / 100,
    startingBonus: corrupted ? 'corrupted_3socket_card' : exalted > 0 ? 'unique_gear' : undefined,
  };
}

export const WAYSTONE_CRAFT_COSTS = {
  alter: 15,
  exalt: 25,
  vaal: 40,
} as const;

export function ascendancyPointsForTier(tierCleared: number): number {
  if (tierCleared >= 9) return 8;
  if (tierCleared >= 5) return 6;
  if (tierCleared >= 2) return 4;
  if (tierCleared >= 0) return 2;
  return 0;
}
