import { useGame } from '../store';
import { CARD_BY_ID } from '../../content/registry';

export function RewardModal() {
  const { run, dispatch } = useGame();
  if (!run || !(run.phase === 'reward' || run.phase === 'treasure') || !run.pendingReward) return null;
  const reward = run.pendingReward;
  return (
    <div className="fixed inset-0 bg-black/80 z-40 flex items-center justify-center">
      <div className="bg-stone-900 border border-amber-600/60 rounded-lg p-6 w-[560px]">
        <h2 className="font-cinzel text-2xl text-amber-400 mb-4">{run.phase === 'treasure' ? 'Treasure Cache' : 'Spoils of Battle'}</h2>
        <div className="space-y-3 text-sm">
          <button className="w-full text-left px-3 py-2 rounded border border-stone-600 hover:border-amber-400" onClick={() => dispatch({ type: 'CLAIM_REWARD', kind: 'gold' })}>
            Claim {reward.gold} Gold
          </button>
          <div className="grid grid-cols-3 gap-2">
            {reward.cardChoices.map((choice) => (
              <button
                key={choice.defId}
                className="px-2 py-3 rounded border border-stone-600 hover:border-amber-400 text-xs"
                onClick={() => dispatch({ type: 'CLAIM_REWARD', kind: 'card', id: choice.defId })}
              >
                <div className="font-cinzel">{CARD_BY_ID[choice.defId]?.name}</div>
                <div className="text-stone-400 text-[10px]">{CARD_BY_ID[choice.defId]?.text}</div>
              </button>
            ))}
          </div>
          {reward.equipmentDrop && (
            <button className="w-full text-left px-3 py-2 rounded border border-amber-700 hover:border-amber-400" onClick={() => dispatch({ type: 'CLAIM_REWARD', kind: 'equipment' })}>
              Equip {reward.equipmentDrop.name} ({reward.equipmentDrop.slot})
            </button>
          )}
          {Object.entries(reward.currencyDrops).map(([orb, count]) => (
            <button key={orb} className="w-full text-left px-3 py-2 rounded border border-stone-600 hover:border-amber-400" onClick={() => dispatch({ type: 'CLAIM_REWARD', kind: 'currency', id: orb })}>
              Claim {count}x {orb} orb
            </button>
          ))}
          {reward.passivePointsAwarded > 0 && <div className="text-emerald-400">+{reward.passivePointsAwarded} Passive Points</div>}
          <button className="w-full px-3 py-2 rounded border border-stone-700 text-stone-400" onClick={() => dispatch({ type: 'CLAIM_REWARD', kind: 'skip' })}>
            Skip remaining
          </button>
        </div>
      </div>
    </div>
  );
}
