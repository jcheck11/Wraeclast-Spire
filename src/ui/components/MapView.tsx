import { useGame } from '../store';

const KIND_COLORS: Record<string, string> = {
  combat: '#b04040',
  elite: '#c99a3b',
  event: '#7a5ab0',
  campfire: '#c07030',
  merchant: '#40a070',
  treasure: '#d0b040',
  boss: '#a02030',
  start: '#606060',
};

export function MapView() {
  const { run, dispatch } = useGame();
  if (!run) return null;
  const nodesByRow = new Map<number, typeof run.map.nodes>();
  for (const node of run.map.nodes) {
    const list = nodesByRow.get(node.row) ?? [];
    list.push(node);
    nodesByRow.set(node.row, list);
  }
  const rows = [...nodesByRow.keys()].sort((a, b) => b - a);

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="max-w-3xl mx-auto space-y-8 pb-24">
        <div className="text-center font-cinzel text-2xl text-amber-400">
          Act {run.act} — Floor {run.floor} {run.biomeVariant === 'B' ? '(Altar Biome)' : ''}
        </div>
        {rows.map((row) => (
          <div key={row} className="flex justify-center gap-8 relative">
            {(nodesByRow.get(row) ?? []).map((node) => {
              const reachable = run.map.reachableNodeIds.includes(node.id);
              const visited = run.map.visitedNodeIds.includes(node.id);
              const current = run.map.currentNodeId === node.id;
              return (
                <button
                  key={node.id}
                  disabled={!reachable}
                  onClick={() => dispatch({ type: 'MOVE_TO_NODE', nodeId: node.id })}
                  className={`w-16 h-16 rounded-full border-2 flex items-center justify-center text-xl transition-all
                    ${reachable ? 'animate-pulse border-amber-400 cursor-pointer' : visited ? 'border-stone-600 opacity-60' : 'border-stone-800 opacity-40'}
                    ${current ? 'ring-4 ring-amber-300/50' : ''}`}
                  style={{ background: `${KIND_COLORS[node.kind] ?? '#333'}22`, borderColor: reachable ? '#fbbf24' : undefined }}
                  title={node.kind}
                >
                  {node.kind === 'boss' ? '☠' : node.kind === 'elite' ? '★' : node.kind === 'combat' ? '⚔' : node.kind === 'campfire' ? '🔥' : node.kind === 'merchant' ? '⚖' : node.kind === 'treasure' ? '💎' : node.kind === 'event' ? '❓' : '•'}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
