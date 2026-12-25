import { useGame } from '../store';
import { ANCIENTS, EVENTS, CARD_BY_ID } from '../../content/registry';

export function EventModal() {
  const { run, dispatch } = useGame();
  if (!run) return null;

  if (run.phase === 'ancient_intro') {
    const actAncients = ANCIENTS.filter((a) => a.act === run.act);
    const ancient = actAncients[0];
    return (
      <div className="fixed inset-0 bg-black/85 z-40 flex items-center justify-center">
        <div className="bg-stone-950 border border-purple-800 rounded-lg p-6 w-[640px]">
          <h2 className="font-cinzel text-2xl text-purple-300 mb-1">{ancient.name} stirs...</h2>
          <p className="text-sm text-stone-400 mb-4">The Ancient offers a Blessing. Every gift carries a cost.</p>
          <div className="grid grid-cols-3 gap-3">
            {ancient.blessings.map((b) => (
              <button
                key={b.id}
                className="text-left p-3 rounded border border-stone-700 hover:border-amber-400"
                onClick={() => dispatch({ type: 'PICK_ANCIENT_RELIC', relicId: b.id })}
              >
                <div className="font-cinzel text-amber-300">{b.name}</div>
                <div className="text-emerald-400 text-xs mt-1">+ {b.upside}</div>
                <div className="text-red-400 text-xs">- {b.downside}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (run.phase === 'event' && run.activeEvent) {
    const def = EVENTS.find((e) => e.id === run.activeEvent!.eventId);
    return (
      <div className="fixed inset-0 bg-black/85 z-40 flex items-center justify-center">
        <div className="bg-stone-950 border border-stone-600 rounded-lg p-6 w-[560px]">
          <h2 className="font-cinzel text-xl text-amber-300 mb-2">{run.activeEvent.name}</h2>
          <p className="text-sm text-stone-300 mb-4 italic">{run.activeEvent.text}</p>
          <div className="space-y-2">
            {run.activeEvent.options.map((opt, i) => (
              <button
                key={i}
                className="w-full text-left px-3 py-2 rounded border border-stone-700 hover:border-amber-400 text-sm"
                onClick={() => dispatch({ type: 'EVENT_CHOICE', optionIndex: i })}
              >
                {opt.text}
                {def?.options[i] && <span className="block text-[10px] text-stone-500">({def.options[i].hpDelta ? `${def.options[i].hpDelta} HP` : ''}{def.options[i].goldDelta ? `, ${def.options[i].goldDelta} gold` : ''}{def.options[i].addCardId ? `, gain ${CARD_BY_ID[def.options[i].addCardId!]?.name}` : ''})</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (run.phase === 'campfire') {
    const healPct = run.waystone.modifierIds.includes('mod_less_heal') ? 20 : 30;
    const questCards = run.deck.filter((c) => CARD_BY_ID[c.defId]?.isQuest);
    return (
      <div className="fixed inset-0 bg-black/85 z-40 flex items-center justify-center">
        <div className="bg-stone-950 border border-orange-800 rounded-lg p-6 w-[480px]">
          <h2 className="font-cinzel text-xl text-orange-300 mb-4">Campfire</h2>
          <div className="space-y-2">
            <button className="w-full text-left px-3 py-2 rounded border border-stone-700 hover:border-amber-400" onClick={() => dispatch({ type: 'CAMPFIRE_ACTION', choice: 'rest' })}>
              Rest — heal {healPct}% Max HP and refill flasks
            </button>
            <div className="px-3 py-2 rounded border border-stone-800 text-stone-400 text-sm">
              Craft & Socket — open the Gem Bench (G) now, then continue below.
            </div>
            {questCards.map((q) => (
              <button key={q.instanceId} className="w-full text-left px-3 py-2 rounded border border-purple-800 hover:border-purple-400 text-sm" onClick={() => dispatch({ type: 'CAMPFIRE_ACTION', choice: 'advance_quest', questCardId: q.instanceId })}>
                Advance Quest: {q.name} ({q.questCounter ?? 0}/{CARD_BY_ID[q.defId]?.questGoal})
              </button>
            ))}
            <button className="w-full px-3 py-2 rounded border border-stone-700 text-stone-400" onClick={() => dispatch({ type: 'CAMPFIRE_ACTION', choice: 'craft_done' })}>
              Move on
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (run.phase === 'merchant' && run.merchantState) {
    const removalCost = run.merchantState.removalCost + run.merchantState.removalsDone * 25;
    return (
      <div className="fixed inset-0 bg-black/85 z-40 flex items-center justify-center">
        <div className="bg-stone-950 border border-emerald-800 rounded-lg p-6 w-[600px] max-h-[90vh] overflow-auto">
          <div className="flex items-center mb-3">
            <h2 className="font-cinzel text-xl text-emerald-300">Wandering Merchant</h2>
            <span className="ml-auto text-amber-300">{run.gold} Gold</span>
          </div>
          <div className="space-y-2 text-sm">
            {run.merchantState.items.map((item, i) => (
              <button
                key={i}
                disabled={run.gold < item.price}
                className="w-full text-left px-3 py-2 rounded border border-stone-700 hover:border-emerald-400 disabled:opacity-40 flex"
                onClick={() => dispatch({ type: 'MERCHANT_BUY', itemIndex: i })}
              >
                <span className="flex-1">{item.kind === 'card' ? CARD_BY_ID[item.defId]?.name ?? item.defId : item.kind === 'support' ? `Support: ${item.defId}` : item.kind === 'equipment' ? item.item?.name : `${item.defId} orb`}</span>
                <span className="text-amber-300">{item.price}g</span>
              </button>
            ))}
            <div className="border-t border-stone-700 pt-2">
              <div className="text-stone-400 mb-1">Card removal service ({removalCost}g):</div>
              {run.deck.slice(0, 8).map((c) => (
                <button key={c.instanceId} disabled={run.gold < removalCost} className="px-2 py-0.5 m-0.5 rounded border border-red-800 hover:border-red-400 text-xs disabled:opacity-40" onClick={() => dispatch({ type: 'MERCHANT_REMOVE_CARD', cardInstanceId: c.instanceId })}>
                  {c.name}
                </button>
              ))}
            </div>
            <button className="w-full px-3 py-2 rounded border border-stone-600" onClick={() => dispatch({ type: 'LEAVE_MERCHANT' })}>Leave</button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
