import { useEffect, useState } from 'react';
import { useGame } from './store';
import { TitleSetup } from './components/TitleSetup';
import { MapView } from './components/MapView';
import { CombatArena } from './components/CombatArena';
import { PassiveTreeModal } from './components/PassiveTreeModal';
import { GemBenchModal } from './components/GemBenchModal';
import { RewardModal } from './components/RewardModal';
import { EventModal } from './components/EventModal';
import { VictoryModal, GameOverModal } from './components/VictoryModal';
import { CardView } from './components/CardView';
import { synth } from '../audio/synth';

export default function App() {
  const { run, screen, backToTitle, exportSave, importSave, setSpeed, speed, dispatch } = useGame();
  const [showTree, setShowTree] = useState(false);
  const [showBench, setShowBench] = useState(false);
  const [showDeck, setShowDeck] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowSettings((s) => !s);
      else if (e.key === 't' || e.key === 'T') setShowTree((s) => !s);
      else if (e.key === 'g' || e.key === 'G') setShowBench((s) => !s);
      else if (e.key === 'd' || e.key === 'D') setShowDeck((s) => !s);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    // Ambient drone per act
    if (run && screen === 'game') synth.startAmbient(run.act);
    return () => synth.stopAmbient();
  }, [run?.act, screen, run]);

  if (screen === 'title' || !run) return <TitleSetup />;

  const inCombat = run.phase === 'combat';

  return (
    <div className="min-h-screen bg-stone-950 text-stone-200 flex flex-col">
      {/* Top HUD */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-stone-800 bg-stone-900/80 text-sm">
        <span className="font-cinzel capitalize">{run.classId}{run.ascendancyId ? ` / ${run.ascendancyId}` : ''}</span>
        <span className="text-red-300">HP {run.hp}/{run.maxHp}</span>
        <span className="text-amber-300">{run.gold}g</span>
        <span className="text-stone-400">
          {Object.entries(run.currencies).filter(([, n]) => n > 0).map(([k, n]) => `${k}:${n}`).join(' ')}
        </span>
        <span className="text-purple-300">Tier {run.waystone.tier}</span>
        <span className="ml-auto flex gap-2">
          <button className="px-2 py-0.5 rounded border border-stone-600" onClick={() => setShowTree(true)}>[T] Tree ({run.passiveTree.unspentPoints})</button>
          <button className="px-2 py-0.5 rounded border border-stone-600" onClick={() => setShowBench(true)}>[G] Bench</button>
          <button className="px-2 py-0.5 rounded border border-stone-600" onClick={() => setShowDeck(true)}>[D] Deck ({run.deck.length})</button>
          <button className="px-2 py-0.5 rounded border border-stone-600" onClick={() => setShowSettings(true)}>[Esc] Settings</button>
          <button className="px-2 py-0.5 rounded border border-stone-600" onClick={() => setSpeed(speed === 1 ? 2 : speed === 2 ? 0 : 1)}>
            {speed === 1 ? '1x' : speed === 2 ? '2x' : 'Instant'}
          </button>
          <button className="px-2 py-0.5 rounded border border-stone-600" onClick={backToTitle}>Title</button>
        </span>
      </div>

      {run.phase === 'map' && <MapView />}
      {inCombat && <CombatArena />}

      <RewardModal />
      <EventModal />
      <VictoryModal />
      <GameOverModal />
      {showTree && <PassiveTreeModal onClose={() => setShowTree(false)} />}
      {showBench && <GemBenchModal onClose={() => setShowBench(false)} />}
      {showDeck && (
        <div className="fixed inset-0 bg-black/85 z-40 flex items-center justify-center" onClick={() => setShowDeck(false)}>
          <div className="bg-stone-900 border border-stone-600 rounded-lg p-4 max-w-[1100px] max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="font-cinzel text-lg mb-2">Deck Viewer</div>
            <div className="flex flex-wrap gap-2">
              {run.deck.map((c) => <CardView key={c.instanceId} card={c} run={run} scale={0.8} />)}
            </div>
          </div>
        </div>
      )}
      {showSettings && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center" onClick={() => setShowSettings(false)}>
          <div className="bg-stone-900 border border-stone-600 rounded-lg p-6 w-[420px] space-y-3" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-cinzel text-xl">Settings</h2>
            <div>
              <div className="text-sm mb-1">Master Volume: {Math.round(synth.settings.masterVolume * 100)}%</div>
              <input type="range" min={0} max={1} step={0.05} value={synth.settings.masterVolume} className="w-full"
                onChange={(e) => synth.updateSettings({ masterVolume: Number(e.target.value) })} />
            </div>
            <div>
              <div className="text-sm mb-1">SFX: {Math.round(synth.settings.sfxVolume * 100)}%</div>
              <input type="range" min={0} max={1} step={0.05} value={synth.settings.sfxVolume} className="w-full"
                onChange={(e) => synth.updateSettings({ sfxVolume: Number(e.target.value) })} />
            </div>
            <div>
              <div className="text-sm mb-1">Ambient: {Math.round(synth.settings.ambientVolume * 100)}%</div>
              <input type="range" min={0} max={1} step={0.05} value={synth.settings.ambientVolume} className="w-full"
                onChange={(e) => synth.updateSettings({ ambientVolume: Number(e.target.value) })} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={synth.settings.muted} onChange={(e) => synth.updateSettings({ muted: e.target.checked })} />
              Mute all audio
            </label>
            <div className="flex gap-2 pt-2">
              <button
                className="flex-1 px-3 py-2 rounded border border-stone-600 text-sm"
                onClick={() => {
                  const blob = new Blob([exportSave()], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'wraeclast-spire-save.json';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Export Save (JSON)
              </button>
              <label className="flex-1 px-3 py-2 rounded border border-stone-600 text-sm text-center cursor-pointer">
                Import Save
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const text = await file.text();
                      if (!importSave(text)) window.alert('Invalid save file');
                    }
                  }}
                />
              </label>
            </div>
            {run.phase === 'endless_choice' && (
              <button className="w-full px-3 py-2 rounded bg-purple-800" onClick={() => dispatch({ type: 'ENTER_ENDLESS_WAVE' })}>
                Enter Endless Wave
              </button>
            )}
            <button className="w-full px-3 py-2 rounded bg-stone-800 border border-stone-600" onClick={() => setShowSettings(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
