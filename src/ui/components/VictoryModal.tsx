import { useGame } from '../store';
import { synth } from '../../audio/synth';
import { useEffect } from 'react';

export function VictoryModal() {
  const { run, meta, dispatch, startRun, backToTitle } = useGame();
  if (!run || (run.phase !== 'victory' && run.phase !== 'endless_choice')) return null;

  useEffect(() => {
    synth.play(run.phase === 'victory' ? 'victory_fanfare' : 'card_draw');
  }, [run.phase]);

  const shards = Math.floor((run.floor * 3 + run.stats.elitesSlain * 8 + run.stats.bossesSlain * 25 + 60) * 1.0 * run.waystone.bonusRewardMult);

  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center">
      <div className="bg-stone-950 border border-amber-500 rounded-lg p-8 w-[560px] text-center">
        <h1 className="font-cinzel text-4xl text-amber-400 mb-2">VICTORY</h1>
        <p className="text-stone-300 mb-4">The Spire falls silent at Tier {run.waystone.tier}.</p>
        <div className="text-sm text-stone-400 space-y-1 mb-6">
          <div>Floors cleared: {run.floor}</div>
          <div>Elites slain: {run.stats.elitesSlain} • Bosses slain: {run.stats.bossesSlain}</div>
          <div>Cards played: {run.stats.cardsPlayed}</div>
          <div className="text-amber-300">Atlas Shards earned: +{shards}</div>
          <div className="text-amber-200">Highest tier cleared: {meta.highestTierCleared} → next Waystone unlocked</div>
          <div className="text-purple-300">Ascendancy points ({run.classId}): {meta.classAscendancyPoints[run.classId]}</div>
        </div>
        <div className="space-y-2">
          <button
            className="w-full py-3 rounded font-cinzel text-lg bg-amber-600 hover:bg-amber-500 text-stone-950"
            onClick={() => {
              dispatch({ type: 'CONCLUDE_RUN' });
              backToTitle();
              startRun({ classId: run.classId, seed: `run-${Math.floor(Math.random() * 1e6)}`, tier: Math.min(15, run.waystone.tier + 1), ascendancyId: run.ascendancyId });
            }}
          >
            Claim Victory & Open Waystone Tier {Math.min(15, run.waystone.tier + 1)}
          </button>
          <button
            className="w-full py-2 rounded border border-purple-500 text-purple-300"
            onClick={() => dispatch({ type: 'ENTER_ENDLESS_WAVE' })}
          >
            Delve into Endless Waystone Waves (same deck)
          </button>
        </div>
      </div>
    </div>
  );
}

export function GameOverModal() {
  const { run, backToTitle } = useGame();
  if (!run || run.phase !== 'game_over') return null;
  useEffect(() => {
    synth.play('defeat_toll');
  }, []);
  return (
    <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center">
      <div className="bg-stone-950 border border-red-800 rounded-lg p-8 w-[440px] text-center">
        <h1 className="font-cinzel text-4xl text-red-500 mb-2">DEATH</h1>
        <p className="text-stone-400 mb-6">You fell on floor {run.floor} of Act {run.act}. The Spire endures.</p>
        <button className="w-full py-2 rounded bg-stone-800 border border-stone-600" onClick={backToTitle}>
          Return to the Atlas
        </button>
      </div>
    </div>
  );
}
