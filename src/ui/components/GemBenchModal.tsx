import { useState } from 'react';
import { useGame } from '../store';
import { CARD_BY_ID, SPIRIT_BY_ID, SUPPORT_BY_ID } from '../../content/registry';
import { synth } from '../../audio/synth';
import type { CurrencyId } from '../../engine/types';

const CURRENCY_LABELS: Record<CurrencyId, string> = {
  transmute: 'Orb of Transmutation',
  augment: 'Orb of Augmentation',
  regal: 'Regal Orb',
  chaos: 'Chaos Orb',
  jeweller: "Jeweller's Orb",
  vaal: 'Vaal Orb',
};

export function GemBenchModal({ onClose }: { onClose: () => void }) {
  const { run, dispatch } = useGame();
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [selectedSpirit, setSelectedSpirit] = useState<string | null>(null);
  const [selectedSupport, setSelectedSupport] = useState<string | null>(null);
  const [orb, setOrb] = useState<CurrencyId | null>(null);
  if (!run) return null;

  const targetCard = run.deck.find((c) => c.instanceId === selectedCard) ?? null;
  const targetSpirit = run.spiritCards.find((s) => s.defId === selectedSpirit) ?? null;
  const canSocket = (supportId: string, tags: string[], socketed: string[], maxSockets: number): { ok: boolean; reason: string } => {
    const sup = SUPPORT_BY_ID[supportId];
    if (!sup) return { ok: false, reason: 'unknown gem' };
    if (socketed.length >= maxSockets) return { ok: false, reason: 'no empty socket' };
    if (sup.requiredTags.length > 0 && !sup.requiredTags.every((t) => tags.includes(t))) return { ok: false, reason: `requires ${sup.requiredTags.join(', ')}` };
    if (sup.excludedTags.some((t) => tags.includes(t))) return { ok: false, reason: `excludes ${sup.excludedTags.join(', ')}` };
    if (socketed.includes(supportId)) return { ok: false, reason: 'already socketed' };
    return { ok: true, reason: 'legal' };
  };

  const spiritTags = (spiritDefId: string): string[] => {
    const def = SPIRIT_BY_ID[spiritDefId];
    return def ? ['Spirit', ...(def.companion ? ['Minion'] : [])] : ['Spirit'];
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-40 flex items-center justify-center" onClick={onClose}>
      <div className="bg-stone-900 border border-stone-600 rounded-lg w-[1100px] max-h-[95vh] overflow-auto p-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center mb-3">
          <h2 className="font-cinzel text-xl text-amber-400">Gem & Crafting Bench</h2>
          <button className="ml-auto px-3 py-1 rounded bg-stone-800 border border-stone-600" onClick={onClose}>Close [G]</button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {/* Deck + spirits + gear */}
          <div className="space-y-1 text-xs max-h-[70vh] overflow-auto">
            <div className="font-cinzel text-sm">Deck</div>
            {run.deck.map((c) => (
              <button
                key={c.instanceId}
                onClick={() => { setSelectedCard(c.instanceId); setSelectedSpirit(null); }}
                className={`w-full text-left px-2 py-1 rounded border ${selectedCard === c.instanceId ? 'border-amber-400' : 'border-stone-700'}`}
              >
                {c.name} <span className="text-stone-500">[{c.socketedSupportIds.length}/{c.maxSockets} sockets]</span>
              </button>
            ))}
            <div className="font-cinzel text-sm mt-2">Spirit Skills</div>
            {run.spiritCards.map((s) => {
              const def = SPIRIT_BY_ID[s.defId];
              return (
                <button
                  key={s.defId}
                  onClick={() => { setSelectedSpirit(s.defId); setSelectedCard(null); }}
                  className={`w-full text-left px-2 py-1 rounded border ${selectedSpirit === s.defId ? 'border-amber-400' : 'border-stone-700'}`}
                >
                  {def?.name} <span className="text-stone-500">({s.active ? 'reserved ' + def?.spiritCost : 'off'})</span>
                  <button
                    className="ml-2 px-1 border border-stone-600 rounded text-[10px]"
                    onClick={(e) => { e.stopPropagation(); dispatch({ type: 'TOGGLE_SPIRIT_CARD', defId: s.defId }); }}
                  >
                    {s.active ? 'Deactivate' : 'Reserve'}
                  </button>
                </button>
              );
            })}
          </div>

          {/* Socketing pane */}
          <div className="text-xs space-y-2">
            <div className="font-cinzel text-sm">Support Gems ({run.supportInventory.length} unsocketed)</div>
            <div className="space-y-1 max-h-[60vh] overflow-auto">
              {run.supportInventory.map((sid, i) => {
                const sup = SUPPORT_BY_ID[sid];
                let legality = { ok: false, reason: 'select a target' };
                if (selectedSupport === sid && targetCard) {
                  legality = canSocket(sid, CARD_BY_ID[targetCard.defId]?.tags ?? [], targetCard.socketedSupportIds, targetCard.maxSockets);
                } else if (selectedSupport === sid && targetSpirit) {
                  legality = canSocket(sid, spiritTags(targetSpirit.defId), targetSpirit.socketedSupportIds, 3);
                }
                return (
                  <button
                    key={`${sid}-${i}`}
                    onClick={() => setSelectedSupport(sid)}
                    className={`w-full text-left px-2 py-1 rounded border ${selectedSupport === sid ? 'border-amber-400' : 'border-stone-700'}`}
                  >
                    {sup?.name}
                    <span className={`block text-[10px] ${legality.ok ? 'text-emerald-400' : 'text-red-400'}`}>{sup?.text}</span>
                  </button>
                );
              })}
            </div>
            <button
              className="px-3 py-1 rounded bg-emerald-800 border border-emerald-500 disabled:opacity-40"
              disabled={!selectedSupport || !(targetCard || targetSpirit)}
              onClick={() => {
                if (selectedSupport && targetCard) {
                  dispatch({ type: 'SOCKET_SUPPORT', targetKind: 'card', targetId: targetCard.instanceId, supportId: selectedSupport });
                } else if (selectedSupport && targetSpirit) {
                  dispatch({ type: 'SOCKET_SUPPORT', targetKind: 'spirit', targetId: targetSpirit.defId, supportId: selectedSupport });
                }
                synth.play('socket_click');
              }}
            >
              Socket Gem
            </button>
            {targetCard && targetCard.socketedSupportIds.length > 0 && (
              <div className="space-y-1">
                {targetCard.socketedSupportIds.map((sid, idx) => (
                  <button
                    key={`${sid}-${idx}`}
                    className="px-2 py-0.5 rounded border border-red-700 text-red-300 text-[10px]"
                    onClick={() => dispatch({ type: 'UNSOCKET_SUPPORT', targetKind: 'card', targetId: targetCard.instanceId, socketIndex: idx })}
                  >
                    Unsocket {SUPPORT_BY_ID[sid]?.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Currency crafting pane */}
          <div className="text-xs space-y-2">
            <div className="font-cinzel text-sm">Currency Orbs</div>
            {(Object.keys(CURRENCY_LABELS) as CurrencyId[]).map((id) => (
              <button
                key={id}
                onClick={() => setOrb(id)}
                className={`w-full text-left px-2 py-1 rounded border ${orb === id ? 'border-amber-400' : 'border-stone-700'} ${run.currencies[id] === 0 ? 'opacity-40' : ''}`}
              >
                {CURRENCY_LABELS[id]} <span className="text-stone-500">x{run.currencies[id]}</span>
                {id === 'vaal' && <span className="block text-[10px] text-red-400">Warning: corrupts permanently!</span>}
              </button>
            ))}
            {orb && targetCard && (
              <button
                className="px-3 py-1 rounded bg-amber-700 border border-amber-400"
                onClick={() => {
                  dispatch({ type: 'APPLY_CURRENCY', orb, targetKind: 'card', targetId: targetCard.instanceId });
                  synth.play(orb === 'vaal' ? 'vaal_corrupt' : 'orb_craft');
                }}
              >
                Apply {CURRENCY_LABELS[orb]} to {targetCard.name}
              </button>
            )}
            <div className="font-cinzel text-sm mt-2">Equipment</div>
            {Object.values(run.equipment).map((eq) => (
              <button
                key={eq!.instanceId}
                onClick={() => setOrb(orb)}
                className="w-full text-left px-2 py-1 rounded border border-stone-700"
              >
                {eq!.name} <span className="text-stone-500">({eq!.slot})</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
