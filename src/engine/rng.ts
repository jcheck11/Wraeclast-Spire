import type { RngStreams } from './types';

export function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export interface RngStream {
  next(): number;
  int(min: number, maxInclusive: number): number;
  pick<T>(arr: readonly T[]): T;
  chance(pct: number): boolean;
  shuffle<T>(arr: T[]): T[];
  state(): number;
  setState(s: number): void;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class CountingRng implements RngStream {
  private a: number;
  constructor(seed: number) { this.a = seed >>> 0; }
  next(): number {
    this.a = (this.a + 0x6d2b79f5) >>> 0;
    let t = this.a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min: number, maxInclusive: number): number { return min + Math.floor(this.next() * (maxInclusive - min + 1)); }
  pick<T>(arr: readonly T[]): T { return arr[Math.floor(this.next() * arr.length)] as T; }
  chance(pct: number): boolean { return this.next() * 100 < pct; }
  shuffle<T>(arr: T[]): T[] {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  state(): number { return this.a; }
  setState(s: number): void { this.a = s >>> 0; }
}

export interface Rng {
  seed: string;
  map: RngStream;
  loot: RngStream;
  combat: RngStream;
  event: RngStream;
}

export function createRng(seed: string): Rng {
  const base = hashString(seed);
  return {
    seed,
    map: new CountingRng(base),
    loot: new CountingRng((base ^ 0x9e3779b9) >>> 0),
    combat: new CountingRng((base ^ 0x85ebca6b) >>> 0),
    event: new CountingRng((base ^ 0xc2b2ae35) >>> 0),
  };
}

export function rngToStreams(rng: Rng): RngStreams {
  return {
    seed: rng.seed,
    map: rng.map.state(),
    loot: rng.loot.state(),
    combat: rng.combat.state(),
    event: rng.event.state(),
  };
}

export function rngFromStreams(streams: RngStreams): Rng {
  const rng = createRng(streams.seed);
  rng.map.setState(streams.map);
  rng.loot.setState(streams.loot);
  rng.combat.setState(streams.combat);
  rng.event.setState(streams.event);
  return rng;
}

export function createRngStreams(seed: string): RngStreams {
  return { seed, map: hashString(seed), loot: (hashString(seed) ^ 0x9e3779b9) >>> 0, combat: (hashString(seed) ^ 0x85ebca6b) >>> 0, event: (hashString(seed) ^ 0xc2b2ae35) >>> 0 };
}
