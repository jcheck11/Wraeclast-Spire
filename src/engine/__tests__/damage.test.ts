import { describe, it, expect } from 'vitest';
import type { Enemy } from '../types';
import { computeRawDamage, mitigate, previewCardResolution } from '../damage';
import { instantiateCard, newRun } from '../run';
import { initialMeta } from '../meta';

function dummyEnemy(overrides: Partial<Enemy> = {}): Enemy {
  return {
    id: 'e1', defId: 'e1_mire_lurker', name: 'Test Enemy', isElite: false, isBoss: false,
    hp: 100, maxHp: 100, guard: 0, energyShield: 0, maxEnergyShield: 0,
    armor: 0, resistances: { Physical: 0, Fire: 0, Cold: 0, Lightning: 0, Chaos: 0 },
    ailmentThreshold: 50, stunBuildup: 0, freezeBuildup: 0, electrocuteBuildup: 0,
    stunImmunity: 0, freezeImmunity: 0, electrocuteImmunity: 0, locked: null,
    dots: { ignite: 0, bleed: 0, poison: 0, doom: 0 }, vulnerable: 0, weak: 0,
    rareModIds: [], intents: [], phase: 1, spriteRig: 'humanoid',
    ...overrides,
  };
}

const ctx = (target: Enemy | null = null) => ({
  tags: [] as never[],
  isAttack: false,
  target,
  targetFullHp: !!target && target.hp === target.maxHp,
  targetLowHp: !!target && target.hp < target.maxHp * 0.5,
  firstCardOfTurn: false,
  firstSpellOfTurn: false,
  firstAttackOfTurn: false,
  weaponSet: 1 as const,
});

describe('damage pipeline ordering', () => {
  it('applies Flat -> Increased -> More in order', () => {
    const mods = [
      { id: 'f1', source: 't', stat: 'damage', op: 'flat' as const, value: 10 },
      { id: 'i1', source: 't', stat: 'damage', op: 'increased' as const, value: 50 },
      { id: 'm1', source: 't', stat: 'damage', op: 'more' as const, value: 30 },
      { id: 'm2', source: 't', stat: 'damage', op: 'more' as const, value: 20 },
    ];
    const { finalDamage } = computeRawDamage(mods, 10, [], ctx(null), { critRoll: null, critChance: 0, critDmgBonusPct: 0 });
    // (10 + 10) * 1.5 = 30 -> more: 30*1.3*1.2 = 46.8
    expect(finalDamage).toBeCloseTo(46.8, 5);
  });

  it('crits multiply after More multipliers', () => {
    const mods = [
      { id: 'm1', source: 't', stat: 'damage', op: 'more' as const, value: 50 },
    ];
    const { finalDamage, crit } = computeRawDamage(mods, 10, [], ctx(null), { critRoll: 1, critChance: 5, critDmgBonusPct: 50 });
    expect(crit).toBe(true);
    expect(finalDamage).toBeCloseTo(10 * 1.5 * (1.5 + 0.5), 5);
  });

  it('crits never trigger when the roll exceeds crit chance', () => {
    const { crit } = computeRawDamage([], 10, [], ctx(null), { critRoll: 99, critChance: 5, critDmgBonusPct: 0 });
    expect(crit).toBe(false);
  });

  it('Vulnerable multiplies damage by 1.5', () => {
    const enemy = dummyEnemy({ vulnerable: 1 });
    const { finalDamage } = computeRawDamage([], 10, [], ctx(enemy), { critRoll: null, critChance: 0, critDmgBonusPct: 0 });
    expect(finalDamage).toBeCloseTo(15, 5);
  });

  it('Weak multiplies damage by 0.75', () => {
    const enemy = dummyEnemy({ weak: 1 });
    const { finalDamage } = computeRawDamage([], 10, [], ctx(enemy), { critRoll: null, critChance: 0, critDmgBonusPct: 0 });
    expect(finalDamage).toBeCloseTo(7.5, 5);
  });

  it('Heavy Stunned targets take 1.3x damage', () => {
    const enemy = dummyEnemy({ locked: 'stun' });
    const { finalDamage } = computeRawDamage([], 10, [], ctx(enemy), { critRoll: null, critChance: 0, critDmgBonusPct: 0 });
    expect(finalDamage).toBeCloseTo(13, 5);
  });

  it('Physical armor mitigation follows armor/(armor+5*raw) capped at 75%', () => {
    expect(mitigate(100, 'Physical', { armor: 20, resistances: dummyEnemy().resistances })).toBeCloseTo(100 * (1 - 20 / (20 + 500)), 5);
    expect(mitigate(10, 'Physical', { armor: 1000, resistances: dummyEnemy().resistances })).toBeCloseTo(10 * 0.25, 5);
  });

  it('negative armor increases damage taken up to +50%', () => {
    expect(mitigate(100, 'Physical', { armor: -20, resistances: dummyEnemy().resistances })).toBeCloseTo(100 * 1.4, 5);
    expect(mitigate(100, 'Physical', { armor: -100, resistances: dummyEnemy().resistances })).toBeCloseTo(150, 5);
  });

  it('elemental resistances clamp between -50 and 75', () => {
    const res = { Physical: 0, Fire: 90, Cold: -80, Lightning: 40, Chaos: 0 };
    expect(mitigate(100, 'Fire', { armor: 0, resistances: res })).toBeCloseTo(25, 5);
    expect(mitigate(100, 'Cold', { armor: 0, resistances: res })).toBeCloseTo(150, 5);
    expect(mitigate(100, 'Lightning', { armor: 0, resistances: res })).toBeCloseTo(60, 5);
  });

  it('preview matches execution shape for a starter deck card', () => {
    const state = newRun({ classId: 'titan', seed: 'preview-test', waystoneTier: 0, meta: initialMeta() });
    const card = instantiateCard('t_strike');
    const enemy = dummyEnemy();
    const preview = previewCardResolution(state, card, enemy);
    expect(preview.baseDamage).toBeGreaterThan(0);
    expect(preview.hits).toBe(1);
    expect(preview.critChance).toBe(5);
    expect(preview.critMax).toBeGreaterThan(preview.baseDamage);
  });
});
