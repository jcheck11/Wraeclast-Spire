import { describe, it, expect } from 'vitest';
import { applyCurrencyToCard, canSocketSupport } from '../crafting';
import { Rng } from '../rng';
import { getCardDef } from '../../content/cards/allCards';
import type { CardInstance } from '../types';

function makeCard(defId: string, overrides: Partial<CardInstance> = {}): CardInstance {
  const def = getCardDef(defId);
  return {
    instanceId: 'test_card',
    defId,
    rarity: def.rarity,
    maxSockets: def.defaultSockets,
    socketedSupportIds: [],
    affixes: [],
    corrupted: false,
    cooldown: 0,
    exhaustCount: 0,
    affliction: null,
    ...overrides,
  };
}

describe('Crafting System', () => {
  it('Transmutation upgrades Normal to Magic with 1 affix', () => {
    const card = makeCard('titan_heavy_slam', { rarity: 'Normal' });
    const rng = new Rng(12345);
    const result = applyCurrencyToCard('transmute', card, rng);
    expect(result.success).toBe(true);
    expect(card.rarity).toBe('Magic');
    expect(card.affixes).toHaveLength(1);
  });

  it('Transmutation fails on non-Normal cards', () => {
    const card = makeCard('titan_heavy_slam', { rarity: 'Magic' });
    const rng = new Rng(12345);
    const result = applyCurrencyToCard('transmute', card, rng);
    expect(result.success).toBe(false);
  });

  it('Augmentation adds a second affix to Magic cards', () => {
    const card = makeCard('titan_heavy_slam', { rarity: 'Magic' });
    const rng = new Rng(12345);
    applyCurrencyToCard('transmute', makeCard('titan_heavy_slam', { rarity: 'Normal' }), rng);
    // Manually set up magic card with 1 affix
    card.affixes = [{ id: 'aff_sharp', name: 'Sharp', slot: 'prefix', modifiers: [] }];
    const result = applyCurrencyToCard('augment', card, rng);
    expect(result.success).toBe(true);
    expect(card.affixes).toHaveLength(2);
  });

  it('Regal upgrades Magic to Rare', () => {
    const card = makeCard('titan_heavy_slam', { rarity: 'Magic' });
    card.affixes = [
      { id: 'aff_sharp', name: 'Sharp', slot: 'prefix', modifiers: [] },
      { id: 'aff_of_energy', name: 'of Energy', slot: 'suffix', modifiers: [] },
    ];
    const rng = new Rng(12345);
    const result = applyCurrencyToCard('regal', card, rng);
    expect(result.success).toBe(true);
    expect(card.rarity).toBe('Rare');
  });

  it('Jeweller adds a socket up to max 3', () => {
    const card = makeCard('titan_heavy_slam', { maxSockets: 1 });
    const rng = new Rng(12345);

    const r1 = applyCurrencyToCard('jeweller', card, rng);
    expect(r1.success).toBe(true);
    expect(card.maxSockets).toBe(2);

    const r2 = applyCurrencyToCard('jeweller', card, rng);
    expect(r2.success).toBe(true);
    expect(card.maxSockets).toBe(3);

    const r3 = applyCurrencyToCard('jeweller', card, rng);
    expect(r3.success).toBe(false);
  });

  it('Vaal Orb corrupts the card', () => {
    const card = makeCard('titan_heavy_slam');
    const rng = new Rng(12345);
    const result = applyCurrencyToCard('vaal', card, rng);
    expect(result.success).toBe(true);
    expect(card.corrupted).toBe(true);
    expect(result.corruptionOutcome).toBeDefined();
  });

  it('cannot craft on corrupted cards (except Vaal)', () => {
    const card = makeCard('titan_heavy_slam', { corrupted: true, rarity: 'Normal' });
    const rng = new Rng(12345);
    const result = applyCurrencyToCard('transmute', card, rng);
    expect(result.success).toBe(false);
  });

  it('cannot Vaal an already corrupted card', () => {
    const card = makeCard('titan_heavy_slam', { corrupted: true });
    const rng = new Rng(12345);
    const result = applyCurrencyToCard('vaal', card, rng);
    expect(result.success).toBe(false);
  });

  it('Vaal corruption is deterministic with same seed', () => {
    const card1 = makeCard('titan_heavy_slam');
    const card2 = makeCard('titan_heavy_slam');
    const rng1 = new Rng(99999);
    const rng2 = new Rng(99999);

    const r1 = applyCurrencyToCard('vaal', card1, rng1);
    const r2 = applyCurrencyToCard('vaal', card2, rng2);

    expect(r1.corruptionOutcome).toBe(r2.corruptionOutcome);
  });

  describe('Support Socketing Legalidad', () => {
    it('allows socketing when tags match', () => {
      const card = makeCard('titan_heavy_slam', { maxSockets: 2 });
      const cardDef = getCardDef('titan_heavy_slam');
      const result = canSocketSupport(card, 'sup_brutality', ['Physical'], [], cardDef.tags);
      expect(result.legal).toBe(true);
    });

    it('rejects when no empty sockets', () => {
      const card = makeCard('titan_heavy_slam', { maxSockets: 1, socketedSupportIds: ['sup_brutality'] });
      const cardDef = getCardDef('titan_heavy_slam');
      const result = canSocketSupport(card, 'sup_overpower', ['Attack'], [], cardDef.tags);
      expect(result.legal).toBe(false);
    });

    it('rejects duplicate supports', () => {
      const card = makeCard('titan_heavy_slam', { maxSockets: 2, socketedSupportIds: ['sup_brutality'] });
      const cardDef = getCardDef('titan_heavy_slam');
      const result = canSocketSupport(card, 'sup_brutality', ['Physical'], [], cardDef.tags);
      expect(result.legal).toBe(false);
    });

    it('rejects when required tags are missing', () => {
      const card = makeCard('titan_guard_up', { maxSockets: 2 });
      const cardDef = getCardDef('titan_guard_up');
      const result = canSocketSupport(card, 'sup_brutality', ['Physical'], [], cardDef.tags);
      expect(result.legal).toBe(false);
    });

    it('rejects when excluded tags are present', () => {
      const card = makeCard('titan_earthquake', { maxSockets: 2 });
      const cardDef = getCardDef('titan_earthquake');
      const result = canSocketSupport(card, 'sup_magnified', ['Attack'], ['AoE'], cardDef.tags);
      expect(result.legal).toBe(false);
    });
  });
});
