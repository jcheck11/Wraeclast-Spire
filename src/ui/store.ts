import { create } from 'zustand';
import type { RunState, MetaProfile, GameAction, VisualEvent } from '../engine/types';
import { createNewRun, stepRun, serializeRun, deserializeRun } from '../engine/run';
import { createDefaultMetaProfile, serializeMeta, deserializeMeta } from '../engine/meta';

const RUN_KEY = 'wraeclast_spire_run_v1';
const META_KEY = 'wraeclast_spire_meta_v1';

interface GameStore {
  run: RunState | null;
  meta: MetaProfile;
  events: VisualEvent[];
  selectedClass: 'titan' | 'necromancer' | 'mercenary';
  selectedTier: number;
  seedInput: string;

  loadFromStorage: () => void;
  saveToStorage: () => void;
  dispatch: (action: GameAction) => void;
  startNewRun: () => void;
  setSelectedClass: (c: 'titan' | 'necromancer' | 'mercenary') => void;
  setSelectedTier: (t: number) => void;
  setSeedInput: (s: string) => void;
  clearEvents: () => void;
  exportSave: () => string;
  importSave: (json: string) => boolean;
  abandonRun: () => void;
}

function loadMeta(): MetaProfile {
  try {
    const saved = localStorage.getItem(META_KEY);
    if (saved) return deserializeMeta(saved);
  } catch { /* ignore */ }
  return createDefaultMetaProfile();
}

function loadRun(): RunState | null {
  try {
    const saved = localStorage.getItem(RUN_KEY);
    if (saved) return deserializeRun(saved);
  } catch { /* ignore */ }
  return null;
}

export const useGameStore = create<GameStore>((set, get) => ({
  run: null,
  meta: createDefaultMetaProfile(),
  events: [],
  selectedClass: 'titan',
  selectedTier: 0,
  seedInput: '',

  loadFromStorage: () => {
    set({ meta: loadMeta(), run: loadRun() });
  },

  saveToStorage: () => {
    const { run, meta } = get();
    try {
      if (run) localStorage.setItem(RUN_KEY, serializeRun(run));
      else localStorage.removeItem(RUN_KEY);
      localStorage.setItem(META_KEY, serializeMeta(meta));
    } catch { /* ignore */ }
  },

  dispatch: (action: GameAction) => {
    const { run, meta } = get();
    if (!run) return;
    const result = stepRun(run, action, meta);
    let newMeta = meta;
    if (result.metaDelta) {
      newMeta = { ...meta };
      if (result.metaDelta.atlasShards) newMeta.atlasShards += result.metaDelta.atlasShards;
      if (result.metaDelta.highestTierCleared !== undefined) newMeta.highestTierCleared = Math.max(newMeta.highestTierCleared, result.metaDelta.highestTierCleared);
      if (result.metaDelta.totalRuns) newMeta.totalRuns += result.metaDelta.totalRuns;
      if (result.metaDelta.totalVictories) newMeta.totalVictories += result.metaDelta.totalVictories;
    }
    set({ run: result.state, events: result.events, meta: newMeta });
    get().saveToStorage();
  },

  startNewRun: () => {
    const { selectedClass, selectedTier, seedInput, meta } = get();
    const seed = seedInput || `run-${Date.now()}`;
    const run = createNewRun(selectedClass, seed, selectedTier, meta);
    set({ run, events: [] });
    get().saveToStorage();
  },

  setSelectedClass: (c) => set({ selectedClass: c }),
  setSelectedTier: (t) => set({ selectedTier: t }),
  setSeedInput: (s) => set({ seedInput: s }),
  clearEvents: () => set({ events: [] }),

  exportSave: () => {
    const { run, meta } = get();
    return JSON.stringify({ run, meta }, null, 2);
  },

  importSave: (json: string) => {
    try {
      const parsed = JSON.parse(json);
      if (parsed.run) set({ run: parsed.run });
      if (parsed.meta) set({ meta: parsed.meta });
      get().saveToStorage();
      return true;
    } catch {
      return false;
    }
  },

  abandonRun: () => {
    set({ run: null, events: [] });
    try { localStorage.removeItem(RUN_KEY); } catch { /* ignore */ }
  },
}));
