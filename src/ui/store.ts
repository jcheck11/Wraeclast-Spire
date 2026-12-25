import { create } from 'zustand';
import { stepRun, newRun, serializeRun, deserializeRun } from '../engine/run';
import { initialMeta, applyMetaDelta, buyArchiveUpgrade } from '../engine/meta';
import { rollWaystone } from '../engine/waystone';
import type { GameAction, MetaProfile, RunState, VisualEvent } from '../engine/types';
import { SAVE_KEY_META, SAVE_KEY_RUN } from '../engine/types';
import { CountingRng } from '../engine/rng';

export type Screen = 'title' | 'game';

interface GameStore {
  screen: Screen;
  run: RunState | null;
  meta: MetaProfile;
  events: VisualEvent[];
  lastEvent: VisualEvent | null;
  speed: 1 | 2 | 0;
  startRun: (opts: { classId: RunState['classId']; seed: string; tier: number; ascendancyId?: string | null }) => void;
  dispatch: (action: GameAction) => void;
  continueRun: () => boolean;
  backToTitle: () => void;
  buyArchive: (id: string) => void;
  craftWaystone: (kind: 'alter' | 'exalt' | 'vaal') => void;
  setSpeed: (s: 1 | 2 | 0) => void;
  exportSave: () => string;
  importSave: (json: string) => boolean;
  clearEvents: () => void;
}

function loadMeta(): MetaProfile {
  try {
    const raw = localStorage.getItem(SAVE_KEY_META);
    if (raw) return { ...initialMeta(), ...(JSON.parse(raw) as MetaProfile) };
  } catch { /* fresh profile */ }
  return initialMeta();
}

function persistMeta(meta: MetaProfile): void {
  try {
    localStorage.setItem(SAVE_KEY_META, JSON.stringify(meta));
  } catch { /* storage unavailable */ }
}

function persistRun(run: RunState | null): void {
  try {
    if (run) localStorage.setItem(SAVE_KEY_RUN, serializeRun(run));
    else localStorage.removeItem(SAVE_KEY_RUN);
  } catch { /* storage unavailable */ }
}

export const useGame = create<GameStore>((set, get) => ({
  screen: 'title',
  run: null,
  meta: loadMeta(),
  events: [],
  lastEvent: null,
  speed: 1,

  startRun: (opts) => {
    const meta = get().meta;
    const run = newRun({
      classId: opts.classId,
      seed: opts.seed,
      waystoneTier: opts.tier,
      meta,
      ascendancyId: opts.ascendancyId ?? null,
    });
    persistRun(run);
    set({ run, screen: 'game', events: [], lastEvent: null });
  },

  dispatch: (action) => {
    const { run, meta } = get();
    if (!run) return;
    const result = stepRun(run, action, meta);
    let nextMeta = meta;
    if (result.metaDelta) {
      nextMeta = applyMetaDelta(meta, result.metaDelta);
      persistMeta(nextMeta);
    }
    if (result.state.phase === 'game_over' || result.state.phase === 'victory') {
      persistRun(null);
    } else {
      persistRun(result.state);
    }
    set({
      run: result.state,
      meta: nextMeta,
      events: result.events,
      lastEvent: result.events[result.events.length - 1] ?? get().lastEvent,
    });
  },

  continueRun: () => {
    try {
      const raw = localStorage.getItem(SAVE_KEY_RUN);
      if (!raw) return false;
      const run = deserializeRun(raw);
      if (!run) return false;
      set({ run, screen: 'game', events: [], lastEvent: null });
      return true;
    } catch {
      return false;
    }
  },

  backToTitle: () => {
    const { run } = get();
    if (run && run.phase !== 'game_over' && run.phase !== 'victory') persistRun(run);
    set({ screen: 'title', events: [], lastEvent: null });
  },

  buyArchive: (id) => {
    const { meta } = get();
    const next = buyArchiveUpgrade(meta, id);
    if (next) {
      persistMeta(next);
      set({ meta: next });
    }
  },

  craftWaystone: (kind) => {
    const { run, meta } = get();
    if (!run) return;
    const costs = { alter: 15, exalt: 25, vaal: 40 };
    const cost = costs[kind];
    if (meta.atlasShards < cost) return;
    const rng = new CountingRng(Math.floor(Math.random() * 1e9));
    const exalted = kind === 'exalt' ? 1 : 0;
    const corrupted = kind === 'vaal';
    const waystone = rollWaystone(rng, run.waystone.tier, exalted, corrupted);
    const nextMeta = { ...meta, atlasShards: meta.atlasShards - cost };
    persistMeta(nextMeta);
    set({
      run: { ...run, waystone },
      meta: nextMeta,
    });
  },

  setSpeed: (speed) => set({ speed }),

  exportSave: () => {
    const { run, meta } = get();
    return JSON.stringify({ run, meta }, null, 2);
  },

  importSave: (json) => {
    try {
      const parsed = JSON.parse(json) as { run?: RunState; meta?: MetaProfile };
      if (parsed.meta) {
        persistMeta(parsed.meta);
        set({ meta: parsed.meta });
      }
      if (parsed.run) {
        const run = deserializeRun(JSON.stringify(parsed.run));
        if (!run) return false;
        persistRun(run);
        set({ run, screen: 'game', events: [], lastEvent: null });
        return true;
      }
      return true;
    } catch {
      return false;
    }
  },

  clearEvents: () => set({ events: [], lastEvent: null }),
}));
