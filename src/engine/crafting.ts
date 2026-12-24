import type { CurrencyId, CardInstance, EquipmentItem, CardAffix, Rarity } from './types';
import type { AffixDefinition } from '../content/definitions';
import { affixes } from '../content/items';
import { Rng } from './rng';

export interface CraftResult {
  success: boolean;
  error?: string;
  newRarity?: Rarity;
  newAffixes?: CardAffix[];
  newSockets?: number;
  corrupted?: boolean;
  corruptionOutcome?: 'empowered' | 'socket' | 'mutation' | 'brick';
}

function getApplicableAffixes(target: 'card' | 'weapon' | 'armor' | 'amulet' | 'ring' | 'life_flask' | 'utility_flask', slot: 'prefix' | 'suffix', existingIds: string[]): AffixDefinition[] {
  return affixes.filter((a) => a.applicableTo.includes(target) && a.slot === slot && !existingIds.includes(a.id));
}

function rollAffix(target: 'card' | 'weapon' | 'armor' | 'amulet' | 'ring' | 'life_flask' | 'utility_flask', slot: 'prefix' | 'suffix', existingIds: string[], rng: Rng): CardAffix | null {
  const applicable = getApplicableAffixes(target, slot, existingIds);
  if (applicable.length === 0) return null;
  const selected = applicable[Math.floor(rng.next() * applicable.length)];
  return {
    id: selected.id,
    name: selected.name,
    slot: selected.slot,
    modifiers: selected.modifiers,
  };
}

export function applyCurrencyToCard(
  orb: CurrencyId,
  card: CardInstance,
  rng: Rng,
): CraftResult {
  if (card.corrupted && orb !== 'vaal') {
    return { success: false, error: 'Cannot craft on corrupted items' };
  }

  switch (orb) {
    case 'transmute': {
      if (card.rarity !== 'Normal') return { success: false, error: 'Can only transmute Normal cards' };
      const affix = rollAffix('card', rng.chance(0.5) ? 'prefix' : 'suffix', [], rng);
      if (!affix) return { success: false, error: 'No applicable affixes' };
      card.rarity = 'Magic';
      card.affixes = [affix];
      return { success: true, newRarity: 'Magic', newAffixes: [affix] };
    }

    case 'augment': {
      if (card.rarity !== 'Magic') return { success: false, error: 'Can only augment Magic cards' };
      if (card.affixes.length >= 2) return { success: false, error: 'Card already has 2 affixes' };
      const existingSlot = card.affixes[0]?.slot;
      const newSlot = existingSlot === 'prefix' ? 'suffix' : 'prefix';
      const affix = rollAffix('card', newSlot, card.affixes.map((a) => a.id), rng);
      if (!affix) return { success: false, error: 'No applicable affixes' };
      card.affixes.push(affix);
      return { success: true, newAffixes: card.affixes };
    }

    case 'regal': {
      if (card.rarity !== 'Magic') return { success: false, error: 'Can only use Regal on Magic cards' };
      const existingIds = card.affixes.map((a) => a.id);
      const existingSlots = new Set(card.affixes.map((a) => a.slot));
      const newSlot = existingSlots.has('prefix') ? 'suffix' : 'prefix';
      const affix = rollAffix('card', newSlot, existingIds, rng);
      if (!affix) return { success: false, error: 'No applicable affixes' };
      card.rarity = 'Rare';
      card.affixes.push(affix);
      return { success: true, newRarity: 'Rare', newAffixes: card.affixes };
    }

    case 'chaos': {
      if (card.rarity !== 'Rare') return { success: false, error: 'Can only use Chaos on Rare cards' };
      if (card.affixes.length === 0) return { success: false, error: 'Card has no affixes' };
      const index = Math.floor(rng.next() * card.affixes.length);
      const oldAffix = card.affixes[index];
      const newAffix = rollAffix('card', oldAffix.slot, card.affixes.filter((_, i) => i !== index).map((a) => a.id), rng);
      if (!newAffix) return { success: false, error: 'No applicable affixes' };
      card.affixes[index] = newAffix;
      return { success: true, newAffixes: card.affixes };
    }

    case 'jeweller': {
      if (card.corrupted) return { success: false, error: 'Cannot add sockets to corrupted cards' };
      if (card.maxSockets >= 3) return { success: false, error: 'Maximum 3 sockets reached' };
      card.maxSockets++;
      return { success: true, newSockets: card.maxSockets };
    }

    case 'vaal': {
      if (card.corrupted) return { success: false, error: 'Item is already corrupted' };
      card.corrupted = true;
      const roll = rng.next();
      if (roll < 0.35) {
        // Empowered
        card.affixes.push({
          id: 'vaal_empowered',
          name: 'Vaal Empowered',
          slot: 'prefix',
          modifiers: [{ id: 'vaal_emp_dmg', source: 'vaal', stat: 'damage', op: 'more', value: 45 }],
        });
        return { success: true, corrupted: true, corruptionOutcome: 'empowered' };
      } else if (roll < 0.60) {
        // +1 Socket (can hit 4)
        card.maxSockets = Math.min(4, card.maxSockets + 1);
        return { success: true, corrupted: true, corruptionOutcome: 'socket', newSockets: card.maxSockets };
      } else if (roll < 0.85) {
        // Mutation
        card.affixes.push({
          id: 'vaal_mutation',
          name: 'Vaal Mutation',
          slot: 'suffix',
          modifiers: [{ id: 'vaal_mut_chaos', source: 'vaal', stat: 'chaos_conversion', op: 'override', value: 100 }],
        });
        return { success: true, corrupted: true, corruptionOutcome: 'mutation' };
      } else {
        // Brick
        card.affixes.push({
          id: 'vaal_brick',
          name: 'Vaal Brick',
          slot: 'suffix',
          modifiers: [{ id: 'vaal_brick_dmg', source: 'vaal', stat: 'damage', op: 'more', value: -20 }],
        });
        return { success: true, corrupted: true, corruptionOutcome: 'brick' };
      }
    }

    default:
      return { success: false, error: 'Unknown currency' };
  }
}

export function applyCurrencyToEquipment(
  orb: CurrencyId,
  item: EquipmentItem,
  rng: Rng,
): CraftResult {
  if (item.corrupted && orb !== 'vaal') {
    return { success: false, error: 'Cannot craft on corrupted items' };
  }

  const target = item.slot;

  switch (orb) {
    case 'transmute': {
      if (item.rarity !== 'Normal') return { success: false, error: 'Can only transmute Normal items' };
      const affix = rollAffix(target, rng.chance(0.5) ? 'prefix' : 'suffix', [], rng);
      if (!affix) return { success: false, error: 'No applicable affixes' };
      item.rarity = 'Magic';
      item.affixes = [affix];
      return { success: true, newRarity: 'Magic', newAffixes: [affix] };
    }

    case 'augment': {
      if (item.rarity !== 'Magic') return { success: false, error: 'Can only augment Magic items' };
      if (item.affixes.length >= 2) return { success: false, error: 'Item already has 2 affixes' };
      const existingSlot = item.affixes[0]?.slot;
      const newSlot = existingSlot === 'prefix' ? 'suffix' : 'prefix';
      const affix = rollAffix(target, newSlot, item.affixes.map((a) => a.id), rng);
      if (!affix) return { success: false, error: 'No applicable affixes' };
      item.affixes.push(affix);
      return { success: true, newAffixes: item.affixes };
    }

    case 'regal': {
      if (item.rarity !== 'Magic') return { success: false, error: 'Can only use Regal on Magic items' };
      const existingIds = item.affixes.map((a) => a.id);
      const existingSlots = new Set(item.affixes.map((a) => a.slot));
      const newSlot = existingSlots.has('prefix') ? 'suffix' : 'prefix';
      const affix = rollAffix(target, newSlot, existingIds, rng);
      if (!affix) return { success: false, error: 'No applicable affixes' };
      item.rarity = 'Rare';
      item.affixes.push(affix);
      return { success: true, newRarity: 'Rare', newAffixes: item.affixes };
    }

    case 'chaos': {
      if (item.rarity !== 'Rare') return { success: false, error: 'Can only use Chaos on Rare items' };
      if (item.affixes.length === 0) return { success: false, error: 'Item has no affixes' };
      const index = Math.floor(rng.next() * item.affixes.length);
      const oldAffix = item.affixes[index];
      const newAffix = rollAffix(target, oldAffix.slot, item.affixes.filter((_, i) => i !== index).map((a) => a.id), rng);
      if (!newAffix) return { success: false, error: 'No applicable affixes' };
      item.affixes[index] = newAffix;
      return { success: true, newAffixes: item.affixes };
    }

    case 'vaal': {
      if (item.corrupted) return { success: false, error: 'Item is already corrupted' };
      item.corrupted = true;
      const roll = rng.next();
      if (roll < 0.5) {
        item.affixes.push({
          id: 'vaal_empowered_eq',
          name: 'Vaal Empowered',
          slot: 'prefix',
          modifiers: [{ id: 'vaal_eq_dmg', source: 'vaal', stat: 'damage', op: 'more', value: 20 }],
        });
        return { success: true, corrupted: true, corruptionOutcome: 'empowered' };
      } else {
        item.affixes.push({
          id: 'vaal_brick_eq',
          name: 'Vaal Brick',
          slot: 'suffix',
          modifiers: [{ id: 'vaal_eq_brick', source: 'vaal', stat: 'armor', op: 'more', value: -15 }],
        });
        return { success: true, corrupted: true, corruptionOutcome: 'brick' };
      }
    }

    default:
      return { success: false, error: 'Cannot use this orb on equipment' };
  }
}

export function canSocketSupport(card: CardInstance, supportId: string, supportRequiredTags: string[], supportExcludedTags: string[], cardTags: string[]): { legal: boolean; reason?: string } {
  if (card.socketedSupportIds.length >= card.maxSockets) {
    return { legal: false, reason: 'No empty sockets' };
  }
  if (card.socketedSupportIds.includes(supportId)) {
    return { legal: false, reason: 'Support already socketed' };
  }
  if (supportRequiredTags.length > 0) {
    const hasRequired = supportRequiredTags.some((tag) => cardTags.includes(tag));
    if (!hasRequired) {
      return { legal: false, reason: 'Card lacks required tags' };
    }
  }
  if (supportExcludedTags.length > 0) {
    const hasExcluded = supportExcludedTags.some((tag) => cardTags.includes(tag));
    if (hasExcluded) {
      return { legal: false, reason: 'Card has excluded tags' };
    }
  }
  return { legal: true };
}
