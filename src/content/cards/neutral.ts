import { card } from './helpers';

// 8 Neutral + 4 Quest cards.

const neutrals = [
  card({ id: 'x_iron_will', classId: 'neutral', name: 'Iron Will', rarity: 'Normal', cost: 1, tags: ['Guard'], guard: 6, text: 'Gain 6 Guard.' }),
  card({ id: 'x_flicker_step', classId: 'neutral', name: 'Flicker Step', rarity: 'Normal', cost: 0, tags: ['Movement'], guard: 2, draw: 1, text: 'Gain 2 Guard. Draw 1 card.' }),
  card({ id: 'x_ember_burst', classId: 'neutral', name: 'Ember Burst', rarity: 'Normal', cost: 1, tags: ['Spell', 'Fire', 'AoE'], damageType: 'Fire', damage: 5, targets: 'all', text: 'Deal 5 Fire damage to all enemies.' }),
  card({ id: 'x_venom_coat', classId: 'neutral', name: 'Venom Coat', rarity: 'Uncommon', cost: 1, tags: ['Attack', 'Chaos'], damageType: 'Chaos', damage: 4, sockets: 2, text: 'Deal 4 Chaos damage and apply 4 Poison.' }),
  card({ id: 'x_arcane_glint', classId: 'neutral', name: 'Arcane Glint', rarity: 'Uncommon', cost: 0, tags: [], draw: 2, exhausts: true, text: 'Draw 2 cards. Exhaust.' }),
  card({ id: 'x_last_stand', classId: 'neutral', name: 'Last Stand', rarity: 'Rare', cost: 1, tags: ['Guard'], guard: 14, heal: 3, text: 'Gain 14 Guard. Heal 3 HP.' }),
  card({ id: 'x_bounty_pouch', classId: 'neutral', name: 'Bounty Pouch', rarity: 'Normal', cost: 0, tags: [], draw: 1, heal: 2, exhausts: true, text: 'Heal 2 HP. Draw 1 card. Exhaust.' }),
  card({ id: 'x_frost_lash', classId: 'neutral', name: 'Frost Lash', rarity: 'Uncommon', cost: 1, tags: ['Attack', 'Cold'], damageType: 'Cold', damage: 7, text: 'Deal 7 Cold damage. High Freeze buildup.' }),
];

const quests = [
  card({ id: 'q_shatter_frozen', classId: 'neutral', name: 'Rimebound Contract', rarity: 'Rare', cost: 3, tags: [], isQuest: true, questGoal: 3, questTrack: 'shatter_frozen', text: 'Quest: Shatter 3 Frozen enemies. Transforms into Glacial Verdict.' }),
  card({ id: 'q_heavy_stuns', classId: 'neutral', name: 'Forgebound Contract', rarity: 'Rare', cost: 3, tags: [], isQuest: true, questGoal: 4, questTrack: 'heavy_stuns', text: 'Quest: Trigger 4 Heavy Stuns. Transforms into Anvil Judgement.' }),
  card({ id: 'q_full_es', classId: 'neutral', name: 'Soulbound Contract', rarity: 'Rare', cost: 3, tags: [], isQuest: true, questGoal: 3, questTrack: 'full_es', text: 'Quest: End 3 combats at full Energy Shield. Transforms into Astral Bastion.' }),
  card({ id: 'q_kills', classId: 'neutral', name: 'Bloodbound Contract', rarity: 'Rare', cost: 3, tags: [], isQuest: true, questGoal: 12, questTrack: 'kills', text: 'Quest: Slay 12 enemies. Transforms into Sanguine Crown.' }),
];

export const QUEST_TRANSFORMS: Record<string, string> = {
  q_shatter_frozen: 'x_glacial_verdict',
  q_heavy_stuns: 'x_anvil_judgement',
  q_full_es: 'x_astral_bastion',
  q_kills: 'x_sanguine_crown',
};

const transformed = [
  card({ id: 'x_glacial_verdict', classId: 'neutral', name: 'Glacial Verdict', rarity: 'Unique', cost: 1, tags: ['Attack', 'Cold'], damageType: 'Cold', damage: 14, sockets: 3, text: 'Deal 14 Cold damage. Massive Freeze buildup. (Transformed)' }),
  card({ id: 'x_anvil_judgement', classId: 'neutral', name: 'Anvil Judgement', rarity: 'Unique', cost: 1, tags: ['Attack', 'Slam', 'Physical'], damageType: 'Physical', damage: 15, sockets: 3, text: 'Deal 15 Physical Slam damage. (Transformed)' }),
  card({ id: 'x_astral_bastion', classId: 'neutral', name: 'Astral Bastion', rarity: 'Unique', cost: 1, tags: ['Guard'], guard: 18, sockets: 3, text: 'Gain 18 Guard and 8 Energy Shield. (Transformed)' }),
  card({ id: 'x_sanguine_crown', classId: 'neutral', name: 'Sanguine Crown', rarity: 'Unique', cost: 1, tags: ['Attack', 'Physical'], damageType: 'Physical', damage: 8, healPerKill: 5, sockets: 3, text: 'Deal 8 Physical damage. Kills heal 5 HP. (Transformed)' }),
];

export const NEUTRAL_CARDS = [...neutrals, ...quests];
export const TRANSFORMED_CARDS = transformed;
