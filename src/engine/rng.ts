import type { RngStreams } from './types';

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function (): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createRngStreams(seed: string): RngStreams {
  const h = hashString(seed);
  return {
    seed,
    map: h,
    loot: hashString(seed + ':loot'),
    combat: hashString(seed + ':combat'),
    event: hashString(seed + ':event'),
  };
}

export function nextRandom(state: number): { value: number; newState: number } {
  const rng = mulberry32(state);
  const value = rng();
  const newState = (state + 0x6d2b79f5) | 0;
  return { value, newState };
}

export class Rng {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  next(): number {
    this.state |= 0;
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  pick<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }

  chance(probability: number): boolean {
    return this.next() < probability;
  }

  shuffle<T>(arr: T[]): T[] {
    const result = [...arr];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  getState(): number {
    return this.state;
  }

  setState(state: number): void {
    this.state = state >>> 0;
  }
}

export function streamRng(streams: RngStreams, stream: 'map' | 'loot' | 'combat' | 'event'): Rng {
  return new Rng(streams[stream]);
}

export function updateStream(streams: RngStreams, stream: 'map' | 'loot' | 'combat' | 'event', rng: Rng): RngStreams {
  return { ...streams, [stream]: rng.getState() };
}
