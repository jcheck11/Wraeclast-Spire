import { useEffect } from 'react';
import { useGameStore } from '../store';
import { getAvailableNodes } from '../../engine/mapGen';
import type { MapNode } from '../../engine/types';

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

const NODE_LABELS: Record<string, string> = {
  combat: 'Combat',
  elite: 'Elite',
  event: 'Event',
  campfire: 'Campfire',
  merchant: 'Merchant',
  treasure: 'Treasure',
  boss: 'Boss',
};

export function MapView() {
  const { run, dispatch } = useGameStore();
  const available = run ? getAvailableNodes(run.map) : [];
  const firstAvailableId = available[0]?.id;

  // Keep the clickable nodes scrolled into view (normal-flow layout scrolls reliably).
  useEffect(() => {
    if (firstAvailableId) {
      const el = document.getElementById(`map-node-${firstAvailableId}`);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ block: 'center' });
      }
    }
  }, [firstAvailableId]);

  if (!run) return null;

  const availableIds = new Set(available.map((n) => n.id));
  const moveTo = (nodeId: string) => dispatch({ type: 'MOVE_TO_NODE', nodeId });

  // Build rows boss-first (row 14 at top, row 0 entry at bottom) for normal column flow.
  const rows: MapNode[][] = [];
  for (let r = 14; r >= 0; r--) {
    rows.push(run.map.nodes.filter((n) => n.row === r));
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top HUD */}
      <div className="panel" style={{ padding: '8px 16px', display: 'flex', gap: 24, alignItems: 'center', borderRadius: 0, flexWrap: 'wrap' }}>
        <span className="font-display" style={{ color: 'var(--color-gold)' }}>Act {run.act}</span>
        <span>Floor {run.floor}/15</span>
        <span style={{ color: 'var(--color-red)' }}>HP: {run.hp}/{run.maxHp}</span>
        <span style={{ color: 'var(--color-gold)' }}>Gold: {run.gold}</span>
        <span>Passive Points: {run.passiveTree.unspentPoints}</span>
        <span style={{ marginLeft: 'auto', fontSize: 12, opacity: 0.6 }}>Tier {run.waystone.tier}</span>
      </div>

      {/* Hint */}
      <div style={{ padding: '8px 16px', fontSize: 13, textAlign: 'center', color: available.length > 0 ? 'var(--color-gold)' : 'var(--color-text)' }}>
        {available.length > 0
          ? `Choose a glowing node — ${available.length} path${available.length > 1 ? 's' : ''} available`
          : 'No paths available'}
      </div>

      {/* Map: normal column flow (boss at top, entry at bottom), reliably scrollable */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        {rows.map((rowNodes, rowIdx) => (
          <div key={rowIdx} style={{ display: 'flex', gap: 32, margin: '8px 0', justifyContent: 'center', flexWrap: 'wrap' }}>
            {rowNodes.map((node) => {
              const isAvailable = availableIds.has(node.id);
              const isCurrent = run.map.currentNodeId === node.id;
              return (
                <div
                  key={node.id}
                  id={`map-node-${node.id}`}
                  role="button"
                  aria-label={NODE_LABELS[node.type]}
                  onClick={() => { if (isAvailable) moveTo(node.id); }}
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
                    opacity: node.visited ? 0.3 : isAvailable ? 1 : 0.45,
                    boxShadow: isAvailable ? `0 0 14px 2px ${NODE_COLORS[node.type]}` : 'none',
                    transform: isAvailable ? 'scale(1.12)' : 'none',
                    fontSize: 20,
                    transition: 'all 0.15s',
                    outline: isAvailable ? `2px solid ${NODE_COLORS[node.type]}` : 'none',
                    outlineOffset: 2,
                  }}
                  title={`${NODE_LABELS[node.type]}${isAvailable ? ' (click to travel)' : ''}`}
                >
                  {NODE_ICONS[node.type]}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Always-visible action bar: guaranteed clickable way forward */}
      {available.length > 0 && (
        <div style={{ padding: '10px 16px', borderTop: '1px solid var(--color-border)', display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', background: 'var(--color-panel)' }}>
          <span style={{ fontSize: 12, opacity: 0.7, marginRight: 4 }}>Travel to:</span>
          {available.map((n) => (
            <button key={n.id} className="btn" onClick={() => moveTo(n.id)} style={{ borderColor: NODE_COLORS[n.type] }}>
              {NODE_ICONS[n.type]} {NODE_LABELS[n.type]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
