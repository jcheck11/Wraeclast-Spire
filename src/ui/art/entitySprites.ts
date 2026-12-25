// Procedural multi-part entity sprite rigging for heroes, companions, and enemies.
// Pure functions returning SVG path data + animation descriptors; zero external assets.

import { hashString, mulberry32 } from '../../engine/rng';

export type AnimState = 'idle' | 'attack' | 'hit' | 'frozen' | 'stunned' | 'electrocuted' | 'rare_elite' | 'death';

export interface RigPart {
  kind: 'body' | 'head' | 'weapon' | 'shield' | 'aura';
  path: string;
  fill: string;
  stroke: string;
}

export interface EntityRig {
  id: string;
  parts: RigPart[];
  accent: string;
}

const RIG_PALETTES: Record<string, [string, string, string]> = {
  beast: ['#4a3b2e', '#8a6d4f', '#c2a878'],
  humanoid: ['#3d3a45', '#6b6577', '#b8a898'],
  caster: ['#2e2440', '#5a4a7a', '#a898d8'],
  skeleton: ['#d8d2c0', '#a8a290', '#6a655a'],
  armored: ['#3a4048', '#6a7480', '#aab4c0'],
  construct: ['#34383c', '#5c6670', '#98a4b0'],
  assassin: ['#22303a', '#3d5260', '#7a95a8'],
  wisp: ['#20303d', '#3a5a70', '#8ac0d8'],
  giant: ['#3c3028', '#705a44', '#b09878'],
  titan: ['#4a3528', '#7d5a3d', '#c0a070'],
  necromancer: ['#2a2438', '#4a3d66', '#9080c0'],
  mercenary: ['#28343c', '#455c68', '#8aa8b8'],
};

function rigFor(rig: string): [string, string, string] {
  return RIG_PALETTES[rig] ?? RIG_PALETTES.humanoid;
}

export function buildEntityRig(rigId: string, seedKey: string): EntityRig {
  const rng = mulberry32(hashString(seedKey));
  const [dark, mid, light] = rigFor(rigId);
  const wobble = Math.floor(rng() * 6) - 3;
  const parts: RigPart[] = [
    { kind: 'body', path: `M 20 90 L ${26 + wobble} 34 L ${34 - wobble} 30 L 44 34 L 48 90 Z`, fill: mid, stroke: dark },
    { kind: 'head', path: `M 24 32 L 44 32 L 42 12 L 26 12 Z`, fill: light, stroke: dark },
    { kind: 'weapon', path: `M 48 40 L 60 ${10 - wobble} L 64 ${14 - wobble} L 52 44 Z`, fill: light, stroke: dark },
  ];
  if (rigId === 'armored' || rigId === 'titan') {
    parts.push({ kind: 'shield', path: 'M 16 40 L 6 42 L 4 70 L 18 74 L 16 40 Z', fill: mid, stroke: dark });
  }
  if (rigId === 'caster' || rigId === 'wisp' || rigId === 'necromancer') {
    parts.push({ kind: 'aura', path: 'M 34 6 m -30 0 a 30 12 0 1 0 60 0 a 30 12 0 1 0 -60 0', fill: 'rgba(140,120,220,0.18)', stroke: 'rgba(140,120,220,0.4)' });
  }
  return { id: rigId, parts, accent: light };
}

export interface AnimDescriptor {
  durationMs: number;
  transform: string;
  overlay: 'none' | 'frozen' | 'stunned' | 'electrocuted' | 'flash' | 'dissolve';
}

export function animDescriptor(state: AnimState, timeMs: number, seed: number): AnimDescriptor {
  const rng = mulberry32(seed);
  void rng;
  switch (state) {
    case 'idle': {
      const t = timeMs / 1000;
      const breathe = Math.sin(t * 2.6179) * 2;
      return { durationMs: 2400, transform: `translateY(${breathe.toFixed(2)}px) rotate(${(Math.sin(t * 1.3) * 1).toFixed(2)}deg)`, overlay: 'none' };
    }
    case 'attack': {
      const p = Math.min(1, timeMs / 240);
      const lunge = p < 0.75 ? p * 8 : (1 - p) * 8;
      return { durationMs: 240, transform: `translateX(${lunge.toFixed(2)}px)`, overlay: 'none' };
    }
    case 'hit': {
      const shake = Math.sin(timeMs / 12) * 4 * Math.max(0, 1 - timeMs / 120);
      return { durationMs: 120, transform: `translateX(${shake.toFixed(2)}px)`, overlay: 'flash' };
    }
    case 'frozen':
      return { durationMs: 0, transform: 'none', overlay: 'frozen' };
    case 'stunned':
      return { durationMs: 0, transform: 'rotate(-8deg)', overlay: 'stunned' };
    case 'electrocuted':
      return { durationMs: 160, transform: 'none', overlay: 'electrocuted' };
    case 'rare_elite': {
      const t = (timeMs / 1000) % 2;
      return { durationMs: 2000, transform: 'none', overlay: 'none', ...({ ring: t * Math.PI } as object) };
    }
    case 'death': {
      const p = Math.min(1, timeMs / 350);
      return { durationMs: 350, transform: `translateY(${(p * 30).toFixed(2)}px)`, overlay: 'dissolve' };
    }
    default:
      return { durationMs: 0, transform: 'none', overlay: 'none' };
  }
}

export function electrocutePolyline(seed: number, width: number, height: number): string {
  // Recursive midpoint-displacement lightning polyline.
  let points: [number, number][] = [[0, height / 2], [width, height / 2]];
  for (let iter = 0; iter < 4; iter++) {
    const next: [number, number][] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[i + 1];
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2 + (mulberry32(seed + iter * 31 + i)() - 0.5) * height * 0.3;
      next.push([x1, y1], [mx, my]);
    }
    next.push(points[points.length - 1]);
    points = next;
  }
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
}

export function frozenShellPath(): string {
  return 'M 34 4 L 58 22 L 54 60 L 34 74 L 14 60 L 10 22 Z';
}
