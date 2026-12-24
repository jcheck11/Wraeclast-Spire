import { useGameStore } from '../store';
import { getAvailableNodes } from '../../engine/mapGen';

const NODE_COLORS: Record<string, string> = {
  combat: '#888',
  elite: '#d64545',
  event: '#4589d6',
  campfire: '#e67e22',
  merchant: '#45b36b',
  treasure: '#c99a3b',
  boss: '#9b59b6',
};

const NODE_ICONS: Record<string, string> = {
  combat: '⚔',
  elite: '💀',
  event: '?',
  campfire: '🔥',
  merchant: '$',
  treasure: '★',
  boss: '👑',
};

export function MapView() {
  const { run, dispatch } = useGameStore();
  if (!run) return null;

  const available = getAvailableNodes(run.map);
  const availableIds = new Set(available.map((n) => n.id));

  // Group nodes by row
  const rows: (typeof run.map.nodes)[] = [];
  for (let r = 0; r < 15; r++) {
    rows.push(run.map.nodes.filter((n) => n.row === r));
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top HUD */}
      <div className="panel" style={{ padding: '8px 16px', display: 'flex', gap: 24, alignItems: 'center', borderRadius: 0 }}>
        <span className="font-display" style={{ color: 'var(--color-gold)' }}>Act {run.act}</span>
        <span>Floor {run.floor}/15</span>
        <span style={{ color: 'var(--color-red)' }}>HP: {run.hp}/{run.maxHp}</span>
        <span style={{ color: 'var(--color-gold)' }}>Gold: {run.gold}</span>
        <span>Passive Points: {run.passiveTree.unspentPoints}</span>
        <span style={{ marginLeft: 'auto', fontSize: 12, opacity: 0.6 }}>Tier {run.waystone.tier}</span>
      </div>

      {/* Map */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column-reverse', alignItems: 'center' }}>
        {rows.map((rowNodes, rowIdx) => (
          <div key={rowIdx} style={{ display: 'flex', gap: 32, margin: '8px 0', justifyContent: 'center' }}>
            {rowNodes.map((node) => {
              const isAvailable = availableIds.has(node.id);
              const isCurrent = run.map.currentNodeId === node.id;
              return (
                <div
                  key={node.id}
                  onClick={() => isAvailable && dispatch({ type: 'MOVE_TO_NODE', nodeId: node.id })}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    border: `3px solid ${NODE_COLORS[node.type]}`,
                    background: isCurrent ? NODE_COLORS[node.type] : isAvailable ? '#1a1a25' : '#0a0a0f',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: isAvailable ? 'pointer' : 'default',
                    opacity: node.visited ? 0.3 : isAvailable ? 1 : 0.5,
                    boxShadow: isAvailable ? `0 0 12px ${NODE_COLORS[node.type]}` : 'none',
                    fontSize: 20,
                    transition: 'all 0.15s',
                  }}
                  title={node.type}
                >
                  {NODE_ICONS[node.type]}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
