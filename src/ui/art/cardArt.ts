// Deterministic procedural card artwork generator.
// Renders 240x160 Canvas artwork per cardDefId, cached in memory. Zero external assets.

import { hashString, mulberry32 } from '../../engine/rng';
import type { DamageType, Tag } from '../../engine/types';
import { CARD_BY_ID } from '../../content/registry';

const CACHE = new Map<string, string>();

const ELEMENT_GRADIENTS: Record<DamageType, [string, string]> = {
  Fire: ['#8c1f14', '#2a0d08'],
  Cold: ['#1c5f70', '#0c2229'],
  Lightning: ['#3b3b8c', '#1c1a2e'],
  Chaos: ['#4a2a6e', '#12210f'],
  Physical: ['#7a5a2e', '#26201a'],
};

function primaryDamageType(tags: Tag[], defId: string): DamageType {
  if (tags.includes('Fire')) return 'Fire';
  if (tags.includes('Cold')) return 'Cold';
  if (tags.includes('Lightning')) return 'Lightning';
  if (tags.includes('Chaos')) return 'Chaos';
  if (tags.includes('Physical')) return 'Physical';
  const def = CARD_BY_ID[defId];
  if (def?.damageType) return def.damageType;
  return 'Physical';
}

function glyphStrokes(ctx: CanvasRenderingContext2D, rng: () => number, cx: number, cy: number): void {
  ctx.strokeStyle = 'rgba(220, 200, 150, 0.35)';
  ctx.lineWidth = 1;
  const ringCount = 2 + Math.floor(rng() * 2);
  for (let r = 0; r < ringCount; r++) {
    const radius = 28 + r * 14;
    const start = rng() * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, start, start + 0.6 + rng() * 1.8);
    ctx.stroke();
    const ticks = 4 + Math.floor(rng() * 6);
    for (let t = 0; t < ticks; t++) {
      const a = rng() * Math.PI * 2;
      const inner = radius - 4;
      const outer = radius + 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
      ctx.stroke();
    }
  }
}

function drawSilhouette(ctx: CanvasRenderingContext2D, rng: () => number, tags: Tag[], cx: number, cy: number): void {
  ctx.fillStyle = 'rgba(15, 12, 10, 0.85)';
  ctx.strokeStyle = 'rgba(230, 210, 170, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (tags.includes('Slam') || tags.includes('Melee')) {
    // Warhammer silhouette
    ctx.moveTo(cx - 34, cy + 26);
    ctx.lineTo(cx - 14, cy - 8);
    ctx.lineTo(cx - 18, cy - 26);
    ctx.lineTo(cx + 14, cy - 26);
    ctx.lineTo(cx + 10, cy - 8);
    ctx.lineTo(cx + 30, cy + 26);
    ctx.closePath();
  } else if (tags.includes('Projectile')) {
    // Crossbow bolts
    ctx.moveTo(cx - 30, cy - 20);
    ctx.lineTo(cx + 28, cy + 18);
    ctx.lineTo(cx + 18, cy + 22);
    ctx.moveTo(cx + 30, cy - 20);
    ctx.lineTo(cx - 28, cy + 18);
    ctx.lineTo(cx - 18, cy + 22);
    ctx.closePath();
  } else if (tags.includes('Minion') || tags.includes('Curse')) {
    // Horned skull
    ctx.moveTo(cx - 16, cy + 24);
    ctx.quadraticCurveTo(cx - 24, cy - 4, cx - 14, cy - 14);
    ctx.lineTo(cx + 14, cy - 14);
    ctx.quadraticCurveTo(cx + 24, cy - 4, cx + 16, cy + 24);
    ctx.closePath();
  } else if (tags.includes('Guard')) {
    // Kite shield
    ctx.moveTo(cx - 20, cy - 22);
    ctx.lineTo(cx + 20, cy - 22);
    ctx.quadraticCurveTo(cx + 18, cy + 20, cx, cy + 30);
    ctx.quadraticCurveTo(cx - 18, cy + 20, cx - 20, cy - 22);
    ctx.closePath();
  } else {
    // Glowing orb
    ctx.arc(cx, cy, 22 + rng() * 4, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.stroke();
}

export function renderCardArtToCanvas(cardDefId: string): string {
  const cached = CACHE.get(cardDefId);
  if (cached) return cached;
  const def = CARD_BY_ID[cardDefId];
  const tags = def?.tags ?? [];
  const rng = mulberry32(hashString(cardDefId));
  const canvas = document.createElement('canvas');
  canvas.width = 240;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  const cx = 120;
  const cy = 80;

  // Layer 1: elemental radial gradient backdrop
  const [c1, c2] = ELEMENT_GRADIENTS[primaryDamageType(tags, cardDefId)];
  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, 130);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 240, 160);

  // Layer 2: sacred geometry rune ring
  glyphStrokes(ctx, rng, cx, cy);

  // Layer 3: foreground silhouette
  drawSilhouette(ctx, rng, tags, cx, cy);

  // Layer 4: procedural noise grain + vignette
  const noise = document.createElement('canvas');
  noise.width = 64;
  noise.height = 64;
  const nctx = noise.getContext('2d')!;
  const imageData = nctx.createImageData(64, 64);
  for (let i = 0; i < imageData.data.length; i += 4) {
    const v = 120 + Math.floor(rng() * 135);
    imageData.data[i] = v;
    imageData.data[i + 1] = v;
    imageData.data[i + 2] = v;
    imageData.data[i + 3] = 16;
  }
  nctx.putImageData(imageData, 0, 0);
  ctx.globalAlpha = 0.06;
  for (let x = 0; x < 240; x += 64) {
    for (let y = 0; y < 160; y += 64) ctx.drawImage(noise, x, y);
  }
  ctx.globalAlpha = 1;
  const vign = ctx.createRadialGradient(cx, cy, 60, cx, cy, 150);
  vign.addColorStop(0, 'rgba(0,0,0,0)');
  vign.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = vign;
  ctx.fillRect(0, 0, 240, 160);

  const url = canvas.toDataURL('image/png');
  CACHE.set(cardDefId, url);
  return url;
}

export const RARITY_BORDERS: Record<string, string> = {
  Normal: '#5c5852',
  Uncommon: '#3b6ea5',
  Magic: '#3b6ea5',
  Rare: '#c99a3b',
  Unique: '#b85d2b',
};

export function socketShapePath(kind: string): string {
  switch (kind) {
    case 'red': return 'M 0 -5 A 5 5 0 1 1 0 5 A 5 5 0 1 1 0 -5 Z';
    case 'green': return 'M 0 -6 L 5.5 3 L -5.5 3 Z';
    case 'blue': return 'M 0 -6 L 5.5 0 L 0 6 L -5.5 0 Z';
    default: return 'M 0 -5 A 5 5 0 1 1 0 5 A 5 5 0 1 1 0 -5 Z';
  }
}

export const SOCKET_COLORS: Record<string, string> = {
  red: '#d64545',
  green: '#45b36b',
  blue: '#4589d6',
};
