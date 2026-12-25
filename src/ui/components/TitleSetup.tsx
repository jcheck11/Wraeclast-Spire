import { useGameStore } from '../store';
import { classes } from '../../content/classes';
import { canSelectTier, getTierInfo } from '../../engine/waystone';

export function TitleSetup() {
  const { meta, selectedClass, selectedTier, seedInput, setSelectedClass, setSelectedTier, setSeedInput, startNewRun, run } = useGameStore();

  const maxTier = Math.min(15, meta.highestTierCleared + 1);
  const tierInfo = getTierInfo(selectedTier);

  return (
    <div style={{ display: 'flex', height: '100vh', padding: 24, gap: 24 }}>
      {/* Left: Class Selector */}
      <div className="panel" style={{ flex: 1, padding: 24 }}>
        <h1 style={{ color: 'var(--color-gold)', marginTop: 0 }}>Wraeclast Spire</h1>
        <h3>Select Class</h3>
        {classes.map((c) => (
          <div
            key={c.id}
            onClick={() => setSelectedClass(c.id)}
            style={{
              padding: 12,
              margin: '8px 0',
              border: `2px solid ${selectedClass === c.id ? c.color : 'var(--color-border)'}`,
              borderRadius: 8,
              cursor: 'pointer',
              background: selectedClass === c.id ? '#1a1a25' : 'transparent',
            }}
          >
            <strong style={{ color: c.color }}>{c.name}</strong>
            <p style={{ fontSize: 12, opacity: 0.8, margin: '4px 0' }}>{c.description}</p>
            <div style={{ fontSize: 11, opacity: 0.6 }}>
              HP: {c.baseHp} | ES: {c.baseEnergyShield} | Spirit: {c.baseSpirit}
              {c.baseAmmo > 0 && ` | Ammo: ${c.baseAmmo}`}
            </div>
            {meta.classAscendancyPoints[c.id] > 0 && (
              <div style={{ fontSize: 11, color: 'var(--color-gold)' }}>
                Ascendancy Points: {meta.classAscendancyPoints[c.id]}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Center: Waystone */}
      <div className="panel" style={{ flex: 1, padding: 24 }}>
        <h3>Waystone Tier</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0' }}>
          <button className="btn" onClick={() => setSelectedTier(Math.max(0, selectedTier - 1))} disabled={selectedTier <= 0}>-</button>
          <span className="font-display" style={{ fontSize: 32, minWidth: 60, textAlign: 'center' }}>{selectedTier}</span>
          <button className="btn" onClick={() => setSelectedTier(Math.min(maxTier, selectedTier + 1))} disabled={selectedTier >= maxTier}>+</button>
        </div>
        <input
          type="range"
          min={0}
          max={maxTier}
          value={selectedTier}
          onChange={(e) => setSelectedTier(Number(e.target.value))}
          style={{ width: '100%' }}
        />
        <div style={{ marginTop: 16, fontSize: 13 }}>
          <div>Enemy HP: <span style={{ color: 'var(--color-red)' }}>{tierInfo.enemyHpMult.toFixed(2)}x</span></div>
          <div>Enemy Dmg: <span style={{ color: 'var(--color-red)' }}>{tierInfo.enemyDmgMult.toFixed(2)}x</span></div>
          <div>Map Mods: {tierInfo.mandatoryMods}</div>
          <div>Shard Mult: <span style={{ color: 'var(--color-gold)' }}>{tierInfo.atlasShardMult.toFixed(2)}x</span></div>
        </div>
      </div>

      {/* Right: Start */}
      <div className="panel" style={{ flex: 1, padding: 24 }}>
        <h3>Run Setup</h3>
        <div style={{ margin: '16px 0' }}>
          <label style={{ fontSize: 12, opacity: 0.7 }}>Seed (optional)</label>
          <input
            type="text"
            value={seedInput}
            onChange={(e) => setSeedInput(e.target.value)}
            placeholder="Random"
            style={{ width: '100%', padding: 8, marginTop: 4, background: 'var(--color-bg)', border: '1px solid var(--color-border)', color: 'var(--color-text)', borderRadius: 4 }}
          />
        </div>
        <div style={{ margin: '16px 0', fontSize: 13 }}>
          <div>Atlas Shards: <span style={{ color: 'var(--color-gold)' }}>{meta.atlasShards}</span></div>
          <div>Highest Tier Cleared: {meta.highestTierCleared}</div>
          <div>Total Runs: {meta.totalRuns} | Victories: {meta.totalVictories}</div>
        </div>
        {run && (
          <button className="btn" style={{ width: '100%', marginBottom: 8 }} onClick={() => useGameStore.setState({ run })}>
            Continue Saved Run
          </button>
        )}
        <button className="btn btn-primary" style={{ width: '100%', padding: 16, fontSize: 18 }} onClick={startNewRun}>
          Start Run
        </button>
      </div>
    </div>
  );
}
