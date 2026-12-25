import { useState } from 'react';
import type { CardInstance, Enemy } from '../../engine/types';
import { CARD_BY_ID, SUPPORT_BY_ID } from '../../content/registry';
import { renderCardArtToCanvas, RARITY_BORDERS, SOCKET_COLORS, socketShapePath } from '../art/cardArt';
import { previewCardResolution } from '../../engine/damage';
import { cardEffectiveCost } from '../../engine/damage';
import { synth } from '../../audio/synth';
import type { RunState } from '../../engine/types';

interface CardViewProps {
  card: CardInstance;
  run: RunState;
  target?: Enemy | null;
  playable?: boolean;
  selected?: boolean;
  onClick?: () => void;
  scale?: number;
}

export function CardView({ card, run, target, playable, selected, onClick, scale }: CardViewProps) {
  const [hover, setHover] = useState(false);
  const def = CARD_BY_ID[card.defId];
  if (!def) return null;
  const cost = cardEffectiveCost(run, card);
  const preview = target ? previewCardResolution(run, card, target) : null;
  const art = renderCardArtToCanvas(card.defId);
  const border = RARITY_BORDERS[card.rarity] ?? RARITY_BORDERS.Normal;
  const effectiveScale = scale ?? (hover ? 1.18 : 1);

  return (
    <div
      className={`relative select-none transition-transform duration-150 ${playable ? 'cursor-pointer hover:-translate-y-2' : 'cursor-default opacity-80'}`}
      style={{
        width: 150 * effectiveScale,
        height: 210 * effectiveScale,
        border: `2px solid ${border}`,
        borderRadius: 8,
        background: '#181510',
        boxShadow: selected ? `0 0 12px ${border}` : card.corrupted ? '0 0 8px rgba(200,40,60,0.6)' : undefined,
      }}
      onMouseEnter={() => { setHover(true); synth.play('card_hover'); }}
      onMouseLeave={() => setHover(false)}
      onClick={onClick}
    >
      <div className="absolute top-1 left-1 w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold"
        style={{ background: cost.energy > 0 ? '#2a5f8a' : cost.hp > 0 ? '#8a2a2a' : '#3a3a3a', color: '#fff' }}>
        {cost.hp > 0 ? `${cost.hp}HP` : cost.energy}
      </div>
      <img src={art} alt={card.name} className="w-full" style={{ height: 90 * effectiveScale, objectFit: 'cover', borderRadius: '4px 4px 0 0' }} draggable={false} />
      <div className="px-1">
        <div className="text-[11px] font-cinzel font-bold truncate" style={{ color: border }}>{card.name}</div>
        <div className="text-[9px] text-stone-300 leading-tight" style={{ maxHeight: 42, overflow: 'hidden' }}>{def.text}</div>
        {preview && preview.baseDamage > 0 && (
          <div className="text-[10px] text-amber-300 font-mono">
            {preview.baseDamage} dmg{preview.hits > 1 ? ` x${preview.hits}` : ''}
            <span className="text-amber-500/70"> (crit {preview.critChance}%)</span>
          </div>
        )}
      </div>
      {/* Colorblind-safe sockets */}
      <div className="absolute right-0.5 top-8 flex flex-col gap-1 items-center">
        {Array.from({ length: card.maxSockets }).map((_, i) => {
          const supId = card.socketedSupportIds[i];
          const sup = supId ? SUPPORT_BY_ID[supId] : null;
          const color = sup ? SOCKET_COLORS[sup.color] : '#2e2a24';
          return (
            <svg key={i} width={12} height={12} viewBox="-8 -8 16 16">
              <path d={socketShapePath(sup?.color ?? 'empty')} fill={color} stroke="#1a1610" strokeWidth={1} />
            </svg>
          );
        })}
      </div>
      {card.affliction && (
        <div className="absolute inset-0 pointer-events-none rounded-lg" style={{ background: 'repeating-linear-gradient(45deg, rgba(150,60,200,0.25) 0 4px, transparent 4px 12px)' }} />
      )}
      {card.corrupted && <div className="absolute top-0 left-0 text-[8px] px-1 bg-red-900 text-red-300 rounded-br">CORRUPTED</div>}
    </div>
  );
}
