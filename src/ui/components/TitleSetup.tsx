import { useMemo, useState } from 'react';
import { useGame } from '../store';
import type { ClassId } from '../../engine/types';
import { ASCENDANCIES, ARCHIVE_UPGRADES } from '../../content/registry';
import { WAYSTONE_SCALING } from '../../engine/waystone';
import { WAYSTONE_MODS } from '../../content/waystoneMods';

export function TitleSetup() {
  const { meta, startRun, continueRun, buyArchive, craftWaystone, run } = useGame();
  const [classId, setClassId] = useState<ClassId>('titan');
  const [ascendancyId, setAscendancyId] = useState<string | null>(null);
  const [tier, setTier] = useState(0);
  const [seed, setSeed] = useState(`run-${Math.floor(Math.random() * 1e6)}`);
  const [showArchive, setShowArchive] = useState(false);

  const maxTier = Math.min(15, meta.highestTierCleared + 1);
  const scaling = WAYSTONE_SCALING(tier);
  const classAscendancies = useMemo(() => ASCENDANCIES.filter((a) => a.classId === classId), [classId]);
  const earnedPoints = meta.classAscendancyPoints[classId] ?? 0;
  const savedRunAvailable = !!run;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-200 p-6 flex gap-6 max-w-7xl mx-auto">
      {/* Left: class & ascendancy */}
      <div className="w-72 space-y-4">
        <h1 className="text-3xl font-cinzel text-amber-400">Wraeclast Spire</h1>
        <div className="space-y-2">
          {(['titan', 'necromancer', 'mercenary'] as ClassId[]).map((c) => (
            <button
              key={c}
              onClick={() => { setClassId(c); setAscendancyId(null); }}
              className={`w-full text-left px-3 py-2 rounded border ${classId === c ? 'border-amber-400 bg-amber-400/10' : 'border-stone-700'}`}
            >
              <span className="font-cinzel capitalize">{c}</span>
              <span className="text-xs text-stone-400 block">
                {c === 'titan' ? 'Slam/Stun & Bleed/Guard' : c === 'necromancer' ? 'Companion & Doom/ES' : 'Freeze/Shatter & Electrocute/Sly'}
              </span>
            </button>
          ))}
        </div>
        {meta.highestTierCleared >= 0 && (
          <div className="border border-stone-700 rounded p-3 space-y-2">
            <div className="text-sm font-cinzel">Ascendancy ({earnedPoints} pts earned)</div>
            {classAscendancies.map((a) => (
              <button
                key={a.id}
                onClick={() => setAscendancyId(ascendancyId === a.id ? null : a.id)}
                className={`w-full text-left px-2 py-1 rounded text-sm ${ascendancyId === a.id ? 'bg-amber-400/20 border border-amber-400' : 'border border-stone-700'}`}
              >
                {a.name}
                <span className="block text-[10px] text-stone-400">{a.nodes.map((n) => n.name).join(' • ')}</span>
              </button>
            ))}
            {tier === 0 && <div className="text-[10px] text-stone-500">Ascendancy nodes are inactive on Tier 0 runs.</div>}
          </div>
        )}
      </div>

      {/* Center: waystone */}
      <div className="flex-1 space-y-4">
        <div className="border border-stone-700 rounded p-4">
          <div className="font-cinzel text-lg mb-2">Waystone Tier (0–{maxTier})</div>
          <input
            type="range"
            min={0}
            max={maxTier}
            value={tier}
            onChange={(e) => setTier(Number(e.target.value))}
            className="w-full"
          />
          <div className="flex justify-between text-sm">
            <span>Tier {tier}</span>
            <span>Enemy HP x{scaling.hpMult} • Dmg x{scaling.dmgMult}</span>
            <span>Shards x{scaling.shardMult}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {(run?.waystone.modifierIds ?? []).length === 0 && tier > 0 && <span className="text-xs text-stone-500">Modifiers roll at run start.</span>}
          </div>
          <div className="mt-3 flex gap-2 text-sm">
            <button className="px-2 py-1 rounded bg-stone-800 border border-stone-600" onClick={() => craftWaystone('alter')} disabled={meta.atlasShards < 15}>
              Alter (15 shards)
            </button>
            <button className="px-2 py-1 rounded bg-stone-800 border border-stone-600" onClick={() => craftWaystone('exalt')} disabled={meta.atlasShards < 25}>
              Exalt (25)
            </button>
            <button className="px-2 py-1 rounded bg-stone-800 border border-stone-600" onClick={() => craftWaystone('vaal')} disabled={meta.atlasShards < 40}>
              Vaal (40)
            </button>
            <span className="ml-auto text-amber-300">{meta.atlasShards} Atlas Shards</span>
          </div>
          {run && (
            <div className="mt-2 flex flex-wrap gap-1">
              {run.waystone.modifierIds.map((id) => {
                const mod = WAYSTONE_MODS.find((m) => m.id === id);
                return <span key={id} className="text-[10px] px-1.5 py-0.5 rounded bg-purple-900/50 border border-purple-600" title={mod?.effect}>{mod?.name ?? id}</span>;
              })}
            </div>
          )}
        </div>
        <div className="border border-stone-700 rounded p-4 space-y-2">
          <div className="font-cinzel">Atlas Archive</div>
          {ARCHIVE_UPGRADES.map((u) => (
            <div key={u.id} className="flex items-center justify-between text-xs">
              <span className={meta.unlockedArchiveIds.includes(u.id) ? 'text-emerald-400' : 'text-stone-400'}>{u.name} — {u.text}</span>
              {!meta.unlockedArchiveIds.includes(u.id) && (
                <button className="px-2 py-0.5 rounded bg-stone-800 border border-stone-600" onClick={() => buyArchive(u.id)} disabled={meta.atlasShards < u.cost}>
                  {u.cost}
                </button>
              )}
            </div>
          ))}
          <button className="text-xs text-stone-500 underline" onClick={() => setShowArchive(!showArchive)}>
            {showArchive ? 'Hide stats' : 'Show meta stats'}
          </button>
          {showArchive && (
            <div className="text-xs text-stone-400">
              Runs: {meta.totalRuns} • Victories: {meta.totalVictories} • Best endless wave: {meta.bestEndlessWave} • Highest tier cleared: {meta.highestTierCleared}
            </div>
          )}
        </div>
      </div>

      {/* Right: seed & launch */}
      <div className="w-64 space-y-4">
        <div className="border border-stone-700 rounded p-3">
          <label className="text-sm">Seed</label>
          <input
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            className="w-full mt-1 px-2 py-1 bg-stone-900 border border-stone-600 rounded text-sm font-mono"
          />
        </div>
        <button
          className="w-full py-3 rounded font-cinzel text-lg bg-amber-600 hover:bg-amber-500 text-stone-950"
          onClick={() => startRun({ classId, seed, tier, ascendancyId })}
        >
          Start Run
        </button>
        <button
          className="w-full py-2 rounded border border-stone-600 text-sm disabled:opacity-40"
          onClick={() => continueRun()}
          disabled={!savedRunAvailable}
        >
          Continue Saved Run
        </button>
      </div>
    </div>
  );
}
