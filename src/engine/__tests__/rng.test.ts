import { describe, it, expect } from 'vitest';
import { CountingRng, createRng, rngToStreams, rngFromStreams, hashString } from '../rng';

describe('deterministic multi-stream RNG', () => {
  it('produces identical sequences for identical seeds', () => {
    const a = createRng('seed-abc');
    const b = createRng('seed-abc');
    for (let i = 0; i < 100; i++) {
      expect(a.combat.next()).toBe(b.combat.next());
      expect(a.loot.next()).toBe(b.loot.next());
      expect(a.map.next()).toBe(b.map.next());
      expect(a.event.next()).toBe(b.event.next());
    }
  });

  it('produces different sequences across streams', () => {
    const rng = createRng('seed-abc');
    const combat = rng.combat.next();
    const loot = rng.loot.next();
    expect(combat).not.toBe(loot);
  });

  it('restores state from serialized streams', () => {
    const rng = createRng('run-42');
    for (let i = 0; i < 10; i++) rng.map.next();
    const streams = rngToStreams(rng);
    const restored = rngFromStreams(streams);
    for (let i = 0; i < 20; i++) {
      expect(rng.map.next()).toBe(restored.map.next());
    }
  });

  it('hashes strings deterministically', () => {
    expect(hashString('wraeclast')).toBe(hashString('wraeclast'));
    expect(hashString('a')).not.toBe(hashString('b'));
  });

  it('shuffles deterministically and preserves elements', () => {
    const rng = new CountingRng(12345);
    const arr = [1, 2, 3, 4, 5, 6, 7, 8];
    const shuffled = rng.shuffle([...arr]);
    expect([...shuffled].sort((a, b) => a - b)).toEqual(arr);
    const rng2 = new CountingRng(12345);
    expect(rng2.shuffle([...arr])).toEqual(shuffled);
  });

  it('int() stays in bounds', () => {
    const rng = new CountingRng(7);
    for (let i = 0; i < 500; i++) {
      const v = rng.int(3, 6);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThanOrEqual(6);
    }
  });
});
