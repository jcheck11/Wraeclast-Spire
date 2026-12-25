// Procedural card artwork generator - deterministic canvas rendering
import { hashString, mulberry32 } from '../../engine/rng';
import type { Tag, DamageType } from '../../engine/types';

const artCache = new Map<string, string>();

const ELEMENT_COLORS: Record<string, [string, string]> = {
  Fire: ['#ff6b1a', '#4a140c'],
  Cold: ['#4589d6', '#1a2a4a'],
  Lightning: ['#f1c40f', '#4a3a0c'],
  Chaos: ['#9b59b6', '#1a0a2a'],
  Physical: ['#c99a3b', '#4a3a1a'],
};

export function renderCardArtToCanvas(cardDefId: string, tags: Tag[]): string {
  if (artCache.has(cardDefId)) return artCache.get(cardDefId)!;

  // Determine primary damage type
  let primaryType = 'Physical';
  for (const tag of tags) {
    if (['Fire', 'Cold', 'Lightning', 'Chaos', 'Physical'].includes(tag)) {
      primaryType = tag;
      break;
    }
  }

  const [primary, secondary] = ELEMENT_COLORS[primaryType] ?? ELEMENT_COLORS.Physical;
  const seed = hashString(cardDefId);
  const rng = mulberry32(seed);

  // Generate a data URL placeholder (in browser this would use canvas)
  // For SSR/headless, return a deterministic gradient identifier
  const hue = Math.floor(rng() * 360);
  const dataUrl = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='160'><defs><radialGradient id='g'><stop offset='0%' stop-color='hsl(${hue},60%25,40%)'/><stop offset='100%' stop-color='${secondary}'/></radialGradient></defs><rect width='240' height='160' fill='url(%23g)'/><circle cx='120' cy='80' r='${30 + Math.floor(rng() * 30)}' fill='none' stroke='${primary}' stroke-width='2' opacity='0.6'/></svg>`;

  artCache.set(cardDefId, dataUrl);
  return dataUrl;
}

export function clearArtCache(): void {
  artCache.clear();
}
