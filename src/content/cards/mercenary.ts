import { card } from './helpers';

// Mercenary: 12 Common (incl. starters), 12 Uncommon, 6 Rare.
// Archetypes: Freeze/Shatter and Electrocute/Sly.

const commons = [
  card({ id: 'm_quick_shot', classId: 'mercenary', name: 'Quick Shot', rarity: 'Normal', cost: 1, tags: ['Attack', 'Projectile', 'Physical'], damageType: 'Physical', damage: 5, ammoGain: 0, sockets: 2, text: 'Deal 5 Physical damage.' }),
  card({ id: 'm_power_shot', classId: 'mercenary', name: 'Power Shot', rarity: 'Normal', cost: 2, tags: ['Attack', 'Projectile', 'Physical'], damageType: 'Physical', damage: 11, text: 'Deal 11 Physical damage.' }),
  card({ id: 'm_reload', classId: 'mercenary', name: 'Reload', rarity: 'Normal', cost: 0, tags: ['Ammo'], ammoGain: 2, draw: 1, text: 'Refill 2 Ammo. Draw 1 card.' }),
  card({ id: 'm_flash_powder', classId: 'mercenary', name: 'Flash Powder', rarity: 'Normal', cost: 1, tags: ['Guard'], guard: 5, text: 'Gain 5 Guard.' }),
  card({ id: 'm_explosive_round', classId: 'mercenary', name: 'Explosive Round', rarity: 'Normal', cost: 1, tags: ['Attack', 'Projectile', 'Fire', 'AoE'], damageType: 'Fire', damage: 5, targets: 'all', text: 'Deal 5 Fire damage to all enemies.' }),
  card({ id: 'm_incendiary_round', classId: 'mercenary', name: 'Incendiary Round', rarity: 'Normal', cost: 1, tags: ['Attack', 'Projectile', 'Fire'], damageType: 'Fire', damage: 6, sockets: 2, text: 'Deal 6 Fire damage and apply 3 Ignite.' }),
  card({ id: 'm_cryo_round', classId: 'mercenary', name: 'Cryo Round', rarity: 'Normal', cost: 1, tags: ['Attack', 'Projectile', 'Cold'], damageType: 'Cold', damage: 4, sockets: 2, text: 'Deal 4 Cold damage. High Freeze buildup.' }),
  card({ id: 'm_volt_round', classId: 'mercenary', name: 'Volt Round', rarity: 'Normal', cost: 1, tags: ['Attack', 'Projectile', 'Lightning'], damageType: 'Lightning', damage: 4, sockets: 2, text: 'Deal 4 Lightning damage. High Electrocute buildup.' }),
  card({ id: 'm_disengage', classId: 'mercenary', name: 'Disengage', rarity: 'Normal', cost: 0, tags: ['Movement', 'Guard'], guard: 3, draw: 1, text: 'Gain 3 Guard. Draw 1 card.' }),
  card({ id: 'm_field_mend', classId: 'mercenary', name: 'Field Mend', rarity: 'Normal', cost: 0, tags: [], heal: 4, exhausts: true, text: 'Heal 4 HP. Exhaust.' }),
  card({ id: 'm_deadeye', classId: 'mercenary', name: 'Deadeye', rarity: 'Normal', cost: 1, tags: ['Attack', 'Projectile', 'Physical'], damageType: 'Physical', damage: 7, text: 'Deal 7 Physical damage.' }),
  card({ id: 'm_shock_trap', classId: 'mercenary', name: 'Shock Trap', rarity: 'Normal', cost: 1, tags: ['Spell', 'Lightning'], damageType: 'Lightning', damage: 3, targets: 'all', text: 'Deal 3 Lightning damage to all enemies.' }),
];

const uncommons = [
  card({ id: 'm_sly_flourish', classId: 'mercenary', name: 'Sly Flourish', rarity: 'Uncommon', cost: 1, tags: ['Attack', 'Sly', 'Projectile', 'Physical'], damageType: 'Physical', damage: 8, sockets: 2, text: 'Deal 8 Physical damage. Bonus damage to full-HP targets.' }),
  card({ id: 'm_shattering_shot', classId: 'mercenary', name: 'Shattering Shot', rarity: 'Uncommon', cost: 2, tags: ['Attack', 'Projectile', 'Cold'], damageType: 'Cold', damage: 10, sockets: 2, text: 'Deal 10 Cold damage. Massive Freeze buildup.' }),
  card({ id: 'm_storm_hose', classId: 'mercenary', name: 'Storm Hose', rarity: 'Uncommon', cost: 1, tags: ['Attack', 'Projectile', 'Lightning'], damageType: 'Lightning', damage: 3, times: 3, text: 'Deal 3 Lightning damage three times.' }),
  card({ id: 'm_ember_spray', classId: 'mercenary', name: 'Ember Spray', rarity: 'Uncommon', cost: 1, tags: ['Attack', 'Projectile', 'Fire', 'AoE'], damageType: 'Fire', damage: 6, targets: 'all', sockets: 2, text: 'Deal 6 Fire damage to all enemies.' }),
  card({ id: 'm_ricochet', classId: 'mercenary', name: 'Ricochet', rarity: 'Uncommon', cost: 1, tags: ['Attack', 'Projectile', 'Physical'], damageType: 'Physical', damage: 6, sockets: 2, text: 'Deal 6 Physical damage, then bounce for 4.' }),
  card({ id: 'm_hollow_points', classId: 'mercenary', name: 'Hollow Points', rarity: 'Uncommon', cost: 1, tags: ['Attack', 'Projectile', 'Physical'], damageType: 'Physical', damage: 9, text: 'Deal 9 Physical damage. Costs 1 Ammo.' }),
  card({ id: 'm_adrenaline', classId: 'mercenary', name: 'Adrenaline', rarity: 'Uncommon', cost: 0, tags: [], energyGain: 1, draw: 1, exhausts: true, text: 'Gain 1 Energy. Draw 1 card. Exhaust.' }),
  card({ id: 'm_tactical_retreat', classId: 'mercenary', name: 'Tactical Retreat', rarity: 'Uncommon', cost: 1, tags: ['Movement', 'Guard'], guard: 8, draw: 1, text: 'Gain 8 Guard. Draw 1 card.' }),
  card({ id: 'm_napalm_barrage', classId: 'mercenary', name: 'Napalm Barrage', rarity: 'Uncommon', cost: 2, tags: ['Attack', 'Projectile', 'Fire', 'AoE'], damageType: 'Fire', damage: 7, targets: 'all', text: 'Deal 7 Fire damage to all enemies and apply 2 Ignite.' }),
  card({ id: 'm_galvanic_barrage', classId: 'mercenary', name: 'Galvanic Barrage', rarity: 'Uncommon', cost: 2, tags: ['Attack', 'Projectile', 'Lightning'], damageType: 'Lightning', damage: 5, times: 3, sockets: 2, text: 'Deal 5 Lightning damage three times.' }),
  card({ id: 'm_frozen_devastation', classId: 'mercenary', name: 'Frozen Devastation', rarity: 'Uncommon', cost: 2, tags: ['Attack', 'Projectile', 'Cold'], damageType: 'Cold', damage: 6, times: 2, sockets: 2, text: 'Deal 6 Cold damage twice. High Freeze buildup.' }),
  card({ id: 'm_conductive_burst', classId: 'mercenary', name: 'Conductive Burst', rarity: 'Uncommon', cost: 1, tags: ['Spell', 'Lightning', 'AoE'], damageType: 'Lightning', damage: 5, targets: 'all', text: 'Deal 5 Lightning damage to all enemies.' }),
];

const rares = [
  card({ id: 'm_orbital_strike', classId: 'mercenary', name: 'Orbital Strike', rarity: 'Rare', cost: 3, tags: ['Attack', 'AoE', 'Lightning'], damageType: 'Lightning', damage: 15, targets: 'all', sockets: 2, text: 'Deal 15 Lightning damage to all enemies.' }),
  card({ id: 'm_absolute_zero', classId: 'mercenary', name: 'Absolute Zero', rarity: 'Rare', cost: 3, tags: ['Attack', 'Projectile', 'Cold', 'AoE'], damageType: 'Cold', damage: 9, targets: 'all', sockets: 2, text: 'Deal 9 Cold damage to all enemies. Massive Freeze buildup.' }),
  card({ id: 'm_hail_of_lead', classId: 'mercenary', name: 'Hail of Lead', rarity: 'Rare', cost: 2, tags: ['Attack', 'Projectile', 'Physical'], damageType: 'Physical', damage: 4, times: 5, sockets: 2, text: 'Deal 4 Physical damage five times.' }),
  card({ id: 'm_voltaic_executioner', classId: 'mercenary', name: 'Voltaic Executioner', rarity: 'Rare', cost: 2, tags: ['Attack', 'Projectile', 'Lightning'], damageType: 'Lightning', damage: 12, sockets: 2, text: 'Deal 12 Lightning damage. Massive Electrocute buildup.' }),
  card({ id: 'm_sly_apocalypse', classId: 'mercenary', name: 'Sly Apocalypse', rarity: 'Rare', cost: 2, tags: ['Attack', 'Sly', 'Projectile', 'Physical'], damageType: 'Physical', damage: 9, times: 2, sockets: 2, text: 'Deal 9 Physical damage twice. Bonus vs full-HP targets.' }),
  card({ id: 'm_thousand_cuts', classId: 'mercenary', name: 'Thousand Cuts', rarity: 'Rare', cost: 2, tags: ['Attack', 'Projectile', 'Physical'], damageType: 'Physical', damage: 3, times: 4, sockets: 2, text: 'Deal 3 Physical damage four times. Applies 2 Bleed per hit.' }),
];

export const MERCENARY_CARDS = [...commons, ...uncommons, ...rares];
