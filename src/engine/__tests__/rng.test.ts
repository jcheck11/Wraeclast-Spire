import { describe, it, expect } from 'vitest';
import { hashString, mulberry32, createRngStreams, Rng } from '../rng';

describe('RNG', () => {
  it('hashString produces deterministic output', () => {
    expect(hashString('test')).toBe(hashString('test'));
    expect(hashString('test')).not.toBe(hashString('test2'));
  });

  it('mulberry32 produces deterministic sequence', () => {
    const rng1 = mulberry32(12345);
    const rng2 = mulberry32(12345);
    for (let i = 0; i < 10; i++) {
      expect(rng1()).toBe(rng2());
    }
  });

  it('mulberry32 produces values in [0, 1)', () => {
    const rng = mulberry32(99999);
    for (let i = 0; i < 1000; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('createRngStreams derives independent streams from seed', () => {
    const streams = createRngStreams('my-seed');
    expect(streams.seed).toBe('my-seed');
    expect(streams.map).not.toBe(streams.loot);
    expect(streams.loot).not.toBe(streams.combat);
    expect(streams.combat).not.toBe(streams.event);
  });

  it('Rng class shuffle is deterministic', () => {
    const rng1 = new Rng(42);
    const rng2 = new Rng(42);
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(rng1.shuffle(arr)).toEqual(rng2.shuffle(arr));
  });

  it('Rng nextInt stays in range', () => {
    const rng = new Rng(123);
    for (let i = 0; i < 100; i++) {
      const v = rng.nextInt(5, 10);
      expect(v).toBeGreaterThanOrEqual(5);
      expect(v).toBeLessThanOrEqual(10);
    }
  });

  it('same seed produces same card draws (determinism)', () => {
    const streams1 = createRngStreams('seed-abc');
    const streams2 = createRngStreams('seed-abc');
    expect(streams1).toEqual(streams2);
  });
});
