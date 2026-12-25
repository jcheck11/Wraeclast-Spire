import { useGameStore } from '../store';
import { concludeRun } from '../../engine/meta';

export function VictoryModal({ defeated = false }: { defeated?: boolean }) {
  const { run, meta, abandonRun } = useGameStore();
  if (!run) return null;

  const handleConclude = () => {
    concludeRun(run, meta, !defeated);
    abandonRun();
  };

  return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.95)' }}>
      <div className="panel" style={{ maxWidth: 500, padding: 32, textAlign: 'center' }}>
        <h1 className="font-display" style={{ color: defeated ? 'var(--color-red)' : 'var(--color-gold)' }}>
          {defeated ? 'Defeated' : 'Victory!'}
        </h1>
        <div style={{ margin: '24px 0', fontSize: 14 }}>
          <div>Act Reached: {run.act}</div>
          <div>Floor Reached: {run.floor}</div>
          <div>Elites Slain: {run.stats.elitesSlain}</div>
          <div>Bosses Slain: {run.stats.bossesSlain}</div>
          <div>Cards Played: {run.stats.cardsPlayed}</div>
          <div>Total Damage: {run.stats.totalDamageDealt}</div>
        </div>
        <div style={{ margin: '16px 0', padding: 16, background: 'var(--color-bg)', borderRadius: 8 }}>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Atlas Shards: {meta.atlasShards}</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Highest Tier: {meta.highestTierCleared}</div>
        </div>
        <button className="btn btn-primary" style={{ width: '100%', padding: 16, fontSize: 16 }} onClick={handleConclude}>
          Return to Title
        </button>
      </div>
    </div>
  );
}
