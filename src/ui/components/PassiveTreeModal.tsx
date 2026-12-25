import { useMemo, useRef, useState } from 'react';
import { useGame } from '../store';
import { PASSIVE_NODES, PASSIVE_NODE_BY_ID } from '../../content/registry';
import { isNodeAllocatable } from '../../engine/passiveTree';

type Mode = 'shared' | 'set1' | 'set2';

export function PassiveTreeModal({ onClose }: { onClose: () => void }) {
  const { run, dispatch } = useGame();
  const [mode, setMode] = useState<Mode>('shared');
  const [search, setSearch] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const nodes = useMemo(() => {
    const cx = 480, cy = 460, scale = zoom;
    return PASSIVE_NODES.map((n) => {
      const rad = (n.angle * Math.PI) / 180;
      return {
        ...n,
        x: cx + Math.cos(rad) * n.radius * scale + pan.x,
        y: cy - Math.sin(rad) * n.radius * scale + pan.y,
      };
    });
  }, [zoom, pan]);

  if (!run) return null;
  const allocated = new Set([...run.passiveTree.allocatedShared, ...run.passiveTree.allocatedSet1, ...run.passiveTree.allocatedSet2]);

  const draw = () => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 960, 920);
    for (const node of nodes) {
      for (const conn of node.connections) {
        const other = nodes.find((n) => n.id === conn);
        if (!other) continue;
        ctx.strokeStyle = allocated.has(node.id) && allocated.has(other.id) ? '#d4a94a' : 'rgba(120,110,90,0.35)';
        ctx.lineWidth = allocated.has(node.id) && allocated.has(other.id) ? 2.5 : 1;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(other.x, other.y);
        ctx.stroke();
      }
    }
    for (const node of nodes) {
      const isAllocated = allocated.has(node.id);
      const matchesSearch = search && node.name.toLowerCase().includes(search.toLowerCase());
      const color = matchesSearch ? '#ffd54a'
        : node.kind === 'keystone' ? '#a05ad0'
        : node.kind === 'notable' ? '#c99a3b'
        : node.kind === 'origin' ? '#70a0c0'
        : '#7a7468';
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.kind === 'minor' ? 6 : 10, 0, Math.PI * 2);
      ctx.fillStyle = isAllocated ? color : '#1c1a16';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = isAllocated ? 2 : 1;
      ctx.stroke();
    }
  };

  const onCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const hit = nodes.find((n) => Math.hypot(n.x - mx, n.y - my) < 14);
    if (hit) {
      const check = isNodeAllocatable(run, hit.id, mode);
      if (check.ok) dispatch({ type: 'ALLOCATE_PASSIVE', nodeId: hit.id, mode });
      else if (allocated.has(hit.id)) dispatch({ type: 'REFUND_PASSIVE', nodeId: hit.id });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-40" onClick={onClose}>
      <div className="bg-stone-900 border border-stone-600 rounded-lg p-4 w-[1000px] max-h-[95vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-2">
          <h2 className="font-cinzel text-xl text-amber-400">Passive Skill Tree</h2>
          <span className="text-sm">Points: {run.passiveTree.unspentPoints}</span>
          <div className="flex gap-1 text-xs">
            {(['shared', 'set1', 'set2'] as Mode[]).map((m) => (
              <button key={m} onClick={() => setMode(m)} className={`px-2 py-1 rounded border ${mode === m ? 'border-amber-400 bg-amber-400/10' : 'border-stone-600'}`}>
                {m === 'shared' ? 'Shared' : m === 'set1' ? 'Weapon Set I' : 'Weapon Set II'}
              </button>
            ))}
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search nodes..."
            className="ml-auto px-2 py-1 bg-stone-800 border border-stone-600 rounded text-xs"
          />
          <button onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))} className="px-2 border border-stone-600 rounded">+</button>
          <button onClick={() => setZoom((z) => Math.max(0.4, z - 0.1))} className="px-2 border border-stone-600 rounded">-</button>
          <button onClick={onClose} className="px-3 py-1 rounded bg-stone-800 border border-stone-600">Close [T]</button>
        </div>
        <canvas
          ref={(c) => { canvasRef.current = c; if (c) setTimeout(draw, 0); }}
          width={960}
          height={920}
          onClick={onCanvasClick}
          onMouseDown={(e) => {
            const startX = e.clientX, startY = e.clientY;
            const startPan = { ...pan };
            const move = (ev: MouseEvent) => setPan({ x: startPan.x + (ev.clientX - startX), y: startPan.y + (ev.clientY - startY) });
            const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
            window.addEventListener('mousemove', move);
            window.addEventListener('mouseup', up);
          }}
          className="border border-stone-800 rounded cursor-pointer"
        />
        <div className="text-xs text-stone-400 mt-1">
          Click an adjacent node to allocate (mode: {mode}); click an allocated node to refund. Keystones grant radical build-changing effects.
        </div>
      </div>
    </div>
  );
}
