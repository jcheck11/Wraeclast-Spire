import type { CurrencyId, EquipmentItem, RunState, VisualEvent, CardInstance, CardAffix } from './types';
import { AFFIX_POOL, CARD_BY_ID, ITEM_BY_ID } from '../content/registry';
import type { RngStream } from './rng';

export function randomAffix(rng: RngStream, forCard: boolean, isPrefix: boolean | null, exclude: string[]): CardAffix | null {
  let pool = AFFIX_POOL.filter((a) => (forCard ? a.onCard : a.onGear));
  if (isPrefix !== null) pool = pool.filter((a) => a.isPrefix === isPrefix);
  pool = pool.filter((a) => !exclude.includes(a.id));
  if (pool.length === 0) return null;
  const affix = pool[rng.int(0, pool.length - 1)];
  return { id: affix.id, name: affix.name, isPrefix: affix.isPrefix, modifiers: affix.modifiers.map((m) => ({ ...m })) };
}

export function applyCurrency(state: RunState, rng: RngStream, orb: CurrencyId, targetKind: 'card' | 'equipment', targetId: string, events: VisualEvent[]): boolean {
  if ((state.currencies[orb] ?? 0) <= 0) return false;
  if (targetKind === 'card') {
    const card = state.deck.find((c) => c.instanceId === targetId) ?? state.combat?.hand.find((c) => c.instanceId === targetId) ?? state.combat?.drawPile.find((c) => c.instanceId === targetId) ?? state.combat?.discardPile.find((c) => c.instanceId === targetId);
    if (!card) return false;
    if (!canApplyToCard(orb, card)) return false;
    state.currencies[orb] -= 1;
    switch (orb) {
      case 'transmute':
        card.rarity = 'Magic';
        card.affixes = [randomAffix(rng, true, rng.chance(50), [])!].filter(Boolean);
        break;
      case 'augment': {
        const hasPrefix = card.affixes.some((a) => a.isPrefix);
        const affix = randomAffix(rng, true, !hasPrefix, card.affixes.map((a) => a.id));
        if (affix) card.affixes.push(affix);
        break;
      }
      case 'regal': {
        card.rarity = 'Rare';
        const hasPrefix = card.affixes.some((a) => a.isPrefix);
        const affix = randomAffix(rng, true, !hasPrefix, card.affixes.map((a) => a.id));
        if (affix) card.affixes.push(affix);
        break;
      }
      case 'chaos': {
        if (card.affixes.length === 0) break;
        const idx = rng.int(0, card.affixes.length - 1);
        const replacement = randomAffix(rng, true, null, card.affixes.map((a) => a.id));
        if (replacement) card.affixes[idx] = replacement;
        break;
      }
      case 'jeweller':
        if (card.maxSockets < 3) card.maxSockets += 1;
        else return false;
        break;
      case 'vaal':
        corruptCard(state, rng, card, events);
        break;
    }
    return true;
  } else {
    const eq = Object.values(state.equipment).find((e) => e?.instanceId === targetId) as EquipmentItem | undefined;
    if (!eq) return false;
    if (orb === 'vaal') {
      if (eq.corrupted) return false;
      state.currencies[orb] -= 1;
      eq.corrupted = true;
      const roll = rng.next() * 100;
      if (roll < 35) {
        eq.affixes = [...eq.affixes, randomAffix(rng, false, null, eq.affixes.map((a) => a.id))!].filter(Boolean);
        events.push({ type: 'CORRUPTION_RESULT', outcome: 'empowered' });
      } else if (roll < 60) {
        events.push({ type: 'CORRUPTION_RESULT', outcome: 'socket' });
      } else if (roll < 85) {
        events.push({ type: 'CORRUPTION_RESULT', outcome: 'mutation' });
      } else {
        eq.affixes = eq.affixes.slice(0, Math.max(0, eq.affixes.length - 1));
        events.push({ type: 'CORRUPTION_RESULT', outcome: 'brick' });
      }
      return true;
    }
    if (eq.corrupted) return false;
    if (orb === 'transmute' && eq.rarity === 'Normal') {
      state.currencies[orb] -= 1;
      eq.rarity = 'Magic';
      eq.affixes = [randomAffix(rng, false, rng.chance(50), [])!].filter(Boolean);
      return true;
    }
    if (orb === 'augment' && eq.rarity === 'Magic' && eq.affixes.length === 1) {
      state.currencies[orb] -= 1;
      const affix = randomAffix(rng, false, !eq.affixes[0].isPrefix, eq.affixes.map((a) => a.id));
      if (affix) eq.affixes.push(affix);
      return true;
    }
    if (orb === 'regal' && eq.rarity === 'Magic') {
      state.currencies[orb] -= 1;
      eq.rarity = 'Rare';
      const affix = randomAffix(rng, false, null, eq.affixes.map((a) => a.id));
      if (affix) eq.affixes.push(affix);
      return true;
    }
    if (orb === 'chaos' && eq.rarity === 'Rare') {
      state.currencies[orb] -= 1;
      if (eq.affixes.length > 0) {
        const idx = rng.int(0, eq.affixes.length - 1);
        const replacement = randomAffix(rng, false, null, eq.affixes.map((a) => a.id));
        if (replacement) eq.affixes[idx] = replacement;
      }
      return true;
    }
    return false;
  }
}

export function canApplyToCard(orb: CurrencyId, card: CardInstance): boolean {
  if (card.corrupted) return false;
  switch (orb) {
    case 'transmute': return card.rarity === 'Normal' && !isQuest(card);
    case 'augment': return card.rarity === 'Magic' && card.affixes.length === 1;
    case 'regal': return card.rarity === 'Magic';
    case 'chaos': return card.rarity === 'Rare';
    case 'jeweller': return card.maxSockets < 3 && !isQuest(card);
    case 'vaal': return !isQuest(card);
    default: return false;
  }
}

function isQuest(card: CardInstance): boolean {
  return !!CARD_BY_ID[card.defId]?.isQuest;
}

export function corruptCard(state: RunState, rng: RngStream, card: CardInstance, events: VisualEvent[]): void {
  card.corrupted = true;
  const roll = rng.next() * 100;
  if (roll < 35) {
    // Empowered Corruption
    if (rng.chance(50)) {
      card.affixes.push({ id: 'afx_vaal_empowered', name: 'Vaal Empowered', isPrefix: true, modifiers: [{ id: 'vaal_e1', source: 'vaal', stat: 'damage', op: 'more', value: 45 }] });
    } else {
      card.cost = Math.max(0, card.cost - 1);
      card.affixes.push({ id: 'afx_vaal_vulnerable', name: 'Vaal Vulnerability', isPrefix: false, modifiers: [] });
    }
    events.push({ type: 'CORRUPTION_RESULT', outcome: 'empowered' });
  } else if (roll < 60) {
    if (card.maxSockets < 4) card.maxSockets += 1;
    events.push({ type: 'CORRUPTION_RESULT', outcome: 'socket' });
  } else if (roll < 85) {
    // Implicit mutation: retain or +chaos conversion flag via affix name
    if (rng.chance(50)) card.retains = true;
    card.affixes.push({ id: 'afx_vaal_mutation', name: 'Vaal Mutation', isPrefix: false, modifiers: [] });
    events.push({ type: 'CORRUPTION_RESULT', outcome: 'mutation' });
  } else {
    if (rng.chance(50)) {
      card.affixes.push({ id: 'afx_vaal_brick', name: 'Vaal Drain', isPrefix: true, modifiers: [{ id: 'vaal_b1', source: 'vaal', stat: 'damage', op: 'more', value: -20 }] });
    } else {
      card.exhausts = true;
    }
    events.push({ type: 'CORRUPTION_RESULT', outcome: 'brick' });
  }
  void state;
}
