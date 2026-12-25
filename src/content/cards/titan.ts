import { card } from './helpers';

// Titan: 12 Common (incl. starters), 12 Uncommon, 6 Rare.
// Archetypes: Slam/Stun and Bleed/Guard.

const commons = [
  card({ id: 't_strike', classId: 'titan', name: 'Forge Strike', rarity: 'Normal', cost: 1, tags: ['Attack', 'Melee', 'Strike', 'Physical'], damageType: 'Physical', damage: 6, sockets: 2, text: 'Deal 6 Physical damage.' }),
  card({ id: 't_sweep', classId: 'titan', name: 'Sweep', rarity: 'Normal', cost: 1, tags: ['Attack', 'Melee', 'AoE', 'Physical'], damageType: 'Physical', damage: 4, targets: 'all', text: 'Deal 4 Physical damage to all enemies.' }),
  card({ id: 't_bulwark', classId: 'titan', name: 'Bulwark', rarity: 'Normal', cost: 1, tags: ['Guard'], guard: 5, text: 'Gain 5 Guard.' }),
  card({ id: 't_heavy_blow', classId: 'titan', name: 'Heavy Blow', rarity: 'Normal', cost: 2, tags: ['Attack', 'Melee', 'Slam', 'Physical'], damageType: 'Physical', damage: 11, text: 'Deal 11 Physical damage. Heavy Stun buildup.' }),
  card({ id: 't_riposte', classId: 'titan', name: 'Riposte', rarity: 'Normal', cost: 1, tags: ['Attack', 'Melee', 'Physical', 'Guard'], damageType: 'Physical', damage: 5, guard: 3, text: 'Deal 5 Physical damage. Gain 3 Guard.' }),
  card({ id: 't_warcry', classId: 'titan', name: 'Warcry', rarity: 'Normal', cost: 0, tags: ['AoE'], vuln: 1, targets: 'all', text: 'Apply 1 Vulnerable to all enemies.' }),
  card({ id: 't_shield_bash', classId: 'titan', name: 'Shield Bash', rarity: 'Normal', cost: 1, tags: ['Attack', 'Melee', 'Physical', 'Guard'], damageType: 'Physical', damage: 4, guard: 4, text: 'Deal 4 Physical damage. Gain 4 Guard.' }),
  card({ id: 't_cleave', classId: 'titan', name: 'Cleave', rarity: 'Normal', cost: 1, tags: ['Attack', 'Melee', 'Physical'], damageType: 'Physical', damage: 7, sockets: 2, text: 'Deal 7 Physical damage.' }),
  card({ id: 't_stone_skin', classId: 'titan', name: 'Stone Skin', rarity: 'Normal', cost: 1, tags: ['Guard'], guard: 8, text: 'Gain 8 Guard.' }),
  card({ id: 't_mend', classId: 'titan', name: 'Mend Wounds', rarity: 'Normal', cost: 0, tags: [], heal: 4, exhausts: true, text: 'Heal 4 HP. Exhaust.' }),
  card({ id: 't_sunder', classId: 'titan', name: 'Sunder', rarity: 'Normal', cost: 2, tags: ['Attack', 'Melee', 'Physical'], damageType: 'Physical', damage: 8, text: 'Deal 8 Physical damage with heavy Stun buildup.' }),
  card({ id: 't_brace', classId: 'titan', name: 'Brace', rarity: 'Normal', cost: 0, tags: ['Guard'], guard: 3, draw: 1, text: 'Gain 3 Guard. Draw 1 card.' }),
];

const uncommons = [
  card({ id: 't_earthquake', classId: 'titan', name: 'Earthquake', rarity: 'Uncommon', cost: 2, tags: ['Attack', 'Slam', 'AoE', 'Physical'], damageType: 'Physical', damage: 9, targets: 'all', text: 'Deal 9 Physical Slam damage to all enemies.' }),
  card({ id: 't_rend', classId: 'titan', name: 'Rend', rarity: 'Uncommon', cost: 1, tags: ['Attack', 'Melee', 'Physical'], damageType: 'Physical', damage: 5, sockets: 2, text: 'Deal 5 Physical damage and apply 3 Bleed.' }),
  card({ id: 't_gut_stab', classId: 'titan', name: 'Gut Stab', rarity: 'Uncommon', cost: 1, tags: ['Attack', 'Melee', 'Strike', 'Physical'], damageType: 'Physical', damage: 4, sockets: 2, text: 'Deal 4 Physical damage and apply 4 Bleed.' }),
  card({ id: 't_iron_hide', classId: 'titan', name: 'Iron Hide', rarity: 'Uncommon', cost: 1, tags: ['Guard'], guard: 11, text: 'Gain 11 Guard.' }),
  card({ id: 't_second_wind', classId: 'titan', name: 'Second Wind', rarity: 'Uncommon', cost: 1, tags: [], heal: 9, draw: 1, text: 'Heal 9 HP. Draw 1 card.' }),
  card({ id: 't_charge', classId: 'titan', name: 'Juggernaut Charge', rarity: 'Uncommon', cost: 1, tags: ['Attack', 'Melee', 'Physical', 'Movement'], damageType: 'Physical', damage: 9, guard: 2, text: 'Deal 9 Physical damage. Gain 2 Guard.' }),
  card({ id: 't_warpaint', classId: 'titan', name: 'Warpaint', rarity: 'Uncommon', cost: 0, tags: [], energyGain: 1, draw: 1, exhausts: true, text: 'Gain 1 Energy. Draw 1 card. Exhaust.' }),
  card({ id: 't_bone_shatter', classId: 'titan', name: 'Bone Shatter', rarity: 'Uncommon', cost: 2, tags: ['Attack', 'Melee', 'Physical'], damageType: 'Physical', damage: 7, times: 2, text: 'Strike twice for 7 Physical damage.' }),
  card({ id: 't_fortress', classId: 'titan', name: 'Fortress', rarity: 'Uncommon', cost: 2, tags: ['Guard'], guard: 16, text: 'Gain 16 Guard.' }),
  card({ id: 't_blood_frenzy', classId: 'titan', name: 'Blood Frenzy', rarity: 'Uncommon', cost: 0, tags: [], healPerKill: 4, draw: 2, text: 'Draw 2 cards. Kills this combat heal 4 HP.' }),
  card({ id: 't_crushing_grip', classId: 'titan', name: 'Crushing Grip', rarity: 'Uncommon', cost: 1, tags: ['Attack', 'Melee', 'Physical'], damageType: 'Physical', damage: 6, sockets: 2, text: 'Deal 6 Physical damage. Greatly increased Stun buildup.' }),
  card({ id: 't_valorous_stand', classId: 'titan', name: 'Valorous Stand', rarity: 'Uncommon', cost: 1, tags: ['Guard'], guard: 7, heal: 3, text: 'Gain 7 Guard. Heal 3 HP.' }),
];

const rares = [
  card({ id: 't_cataclysm', classId: 'titan', name: 'Cataclysm', rarity: 'Rare', cost: 3, tags: ['Attack', 'Slam', 'AoE', 'Physical'], damageType: 'Physical', damage: 18, targets: 'all', sockets: 2, text: 'Deal 18 Physical Slam damage to all enemies.' }),
  card({ id: 't_colossus_stride', classId: 'titan', name: 'Colossus Stride', rarity: 'Rare', cost: 2, tags: ['Movement', 'Guard'], guard: 12, draw: 2, text: 'Gain 12 Guard. Draw 2 cards.' }),
  card({ id: 't_immortal_call', classId: 'titan', name: 'Immortal Call', rarity: 'Rare', cost: 2, tags: ['Guard'], guard: 20, heal: 6, exhausts: true, text: 'Gain 20 Guard. Heal 6 HP. Exhaust.' }),
  card({ id: 't_bloodletting', classId: 'titan', name: 'Bloodletting', rarity: 'Rare', cost: 2, tags: ['Attack', 'Melee', 'Physical'], damageType: 'Physical', damage: 6, sockets: 2, text: 'Deal 6 Physical damage and apply 7 Bleed.' }),
  card({ id: 't_seismic_slam', classId: 'titan', name: 'Seismic Slam', rarity: 'Rare', cost: 3, tags: ['Attack', 'Slam', 'Physical'], damageType: 'Physical', damage: 16, sockets: 2, text: 'Deal 16 Physical Slam damage. Echoes for 45% at end of turn.' }),
  card({ id: 't_titans_wrath', classId: 'titan', name: "Titan's Wrath", rarity: 'Rare', cost: 2, tags: ['Attack', 'Melee', 'Slam', 'Physical'], damageType: 'Physical', damage: 10, times: 2, sockets: 2, text: 'Slam twice for 10 Physical damage.' }),
];

export const TITAN_CARDS = [...commons, ...uncommons, ...rares];
