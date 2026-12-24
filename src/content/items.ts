import type { ItemBaseDefinition, UniqueItemDefinition, AffixDefinition } from './definitions';

export const itemBases: ItemBaseDefinition[] = [
  // Weapons (4)
  { id: 'base_iron_sword', name: 'Iron Sword', slot: 'weapon', baseModifiers: [{ id: 'sword_dmg', source: 'item', stat: 'damage', op: 'flat', value: 3 }], description: 'A sturdy iron blade.' },
  { id: 'base_war_hammer', name: 'War Hammer', slot: 'weapon', baseModifiers: [{ id: 'hammer_dmg', source: 'item', stat: 'damage', op: 'flat', value: 5 }, { id: 'hammer_stun', source: 'item', stat: 'stun_buildup', op: 'more', value: 15 }], description: 'A heavy hammer for crushing blows.' },
  { id: 'base_crossbow', name: 'Crossbow', slot: 'weapon', baseModifiers: [{ id: 'crossbow_dmg', source: 'item', stat: 'damage', op: 'flat', value: 4 }], description: 'A mechanical ranged weapon.' },
  { id: 'base_occult_staff', name: 'Occult Staff', slot: 'weapon', baseModifiers: [{ id: 'staff_es', source: 'item', stat: 'max_es', op: 'flat', value: 10 }, { id: 'staff_dmg', source: 'item', stat: 'spell_damage', op: 'more', value: 10 }], description: 'A staff crackling with dark energy.' },

  // Armor (4)
  { id: 'base_leather_vest', name: 'Leather Vest', slot: 'armor', baseModifiers: [{ id: 'vest_armor', source: 'item', stat: 'armor', op: 'flat', value: 5 }], description: 'Basic leather protection.' },
  { id: 'base_plate_mail', name: 'Plate Mail', slot: 'armor', baseModifiers: [{ id: 'plate_armor', source: 'item', stat: 'armor', op: 'flat', value: 12 }, { id: 'plate_hp', source: 'item', stat: 'max_hp', op: 'flat', value: 10 }], description: 'Heavy steel plate armor.' },
  { id: 'base_robe', name: 'Occultist Robe', slot: 'armor', baseModifiers: [{ id: 'robe_es', source: 'item', stat: 'max_es', op: 'flat', value: 15 }], description: 'Robes woven with protective enchantments.' },
  { id: 'base_scale_armor', name: 'Scale Armor', slot: 'armor', baseModifiers: [{ id: 'scale_armor', source: 'item', stat: 'armor', op: 'flat', value: 8 }, { id: 'scale_evade', source: 'item', stat: 'evasion', op: 'flat', value: 5 }], description: 'Overlapping metal scales.' },

  // Amulets (2)
  { id: 'base_amulet_hp', name: 'Vitality Amulet', slot: 'amulet', baseModifiers: [{ id: 'amulet_hp', source: 'item', stat: 'max_hp', op: 'flat', value: 15 }], description: 'Pulsing with life energy.' },
  { id: 'base_amulet_es', name: 'Spirit Amulet', slot: 'amulet', baseModifiers: [{ id: 'amulet_es', source: 'item', stat: 'max_es', op: 'flat', value: 12 }], description: 'Humming with spiritual power.' },

  // Rings (2)
  { id: 'base_ring_dmg', name: 'Ruby Ring', slot: 'ring', baseModifiers: [{ id: 'ring_dmg', source: 'item', stat: 'damage', op: 'more', value: 8 }], description: 'A ring set with a fiery gem.' },
  { id: 'base_ring_res', name: 'Sapphire Ring', slot: 'ring', baseModifiers: [{ id: 'ring_res', source: 'item', stat: 'all_resist', op: 'flat', value: 10 }], description: 'A ring of protective ice.' },

  // Life Flasks (2)
  { id: 'base_life_flask_sm', name: 'Small Life Flask', slot: 'life_flask', baseModifiers: [{ id: 'flask_heal_sm', source: 'item', stat: 'flask_heal', op: 'flat', value: 30 }], description: 'Restores 30 HP over 3 seconds.' },
  { id: 'base_life_flask_lg', name: 'Greater Life Flask', slot: 'life_flask', baseModifiers: [{ id: 'flask_heal_lg', source: 'item', stat: 'flask_heal', op: 'flat', value: 50 }], description: 'Restores 50 HP over 3 seconds.' },

  // Utility Flasks (2)
  { id: 'base_utility_flask_armor', name: 'Granite Flask', slot: 'utility_flask', baseModifiers: [{ id: 'granite_armor', source: 'item', stat: 'flask_armor', op: 'flat', value: 20 }], description: 'Grants +20 Armor for 1 turn.' },
  { id: 'base_utility_flask_energy', name: 'Sapphire Flask', slot: 'utility_flask', baseModifiers: [{ id: 'sapphire_energy', source: 'item', stat: 'flask_energy', op: 'flat', value: 1 }], description: 'Grants +1 Energy for 1 turn.' },
];

export const uniqueItems: UniqueItemDefinition[] = [
  { id: 'uniq_titans_grasp', name: "Titan's Grasp", baseId: 'base_war_hammer', slot: 'weapon', uniqueModifiers: [{ id: 'tg_dmg', source: 'unique', stat: 'damage', op: 'more', value: 30 }, { id: 'tg_stun', source: 'unique', stat: 'stun_buildup', op: 'more', value: 50 }], description: '+30% More damage. +50% More Stun Buildup.', flavorText: 'The hand that holds it never lets go.', requiredLevel: 1 },
  { id: 'uniq_lich_crown', name: 'Crown of the Lich', baseId: 'base_occult_staff', slot: 'weapon', uniqueModifiers: [{ id: 'lc_es', source: 'unique', stat: 'max_es', op: 'more', value: 50 }, { id: 'lc_chaos', source: 'unique', stat: 'chaos_damage', op: 'more', value: 25 }], description: '+50% Max Energy Shield. +25% More Chaos damage.', flavorText: 'Death is merely a transition.', requiredLevel: 1 },
  { id: 'uniq_deadeye_scope', name: "Deadeye's Scope", baseId: 'base_crossbow', slot: 'weapon', uniqueModifiers: [{ id: 'ds_crit', source: 'unique', stat: 'crit_chance', op: 'flat', value: 20 }, { id: 'ds_critdmg', source: 'unique', stat: 'crit_mult', op: 'flat', value: 30 }], description: '+20% Crit Chance. +30% Crit Multiplier.', flavorText: 'One shot. One kill.', requiredLevel: 1 },
  { id: 'uniq_unbreakable_plate', name: 'Unbreakable Plate', baseId: 'base_plate_mail', slot: 'armor', uniqueModifiers: [{ id: 'up_armor', source: 'unique', stat: 'armor', op: 'more', value: 50 }, { id: 'up_hp', source: 'unique', stat: 'max_hp', op: 'flat', value: 20 }], description: '+50% More Armor. +20 Max HP.', flavorText: 'It has never been dented.', requiredLevel: 1 },
  { id: 'uniq_phoenix_weave', name: 'Phoenix Weave Robe', baseId: 'base_robe', slot: 'armor', uniqueModifiers: [{ id: 'pw_es', source: 'unique', stat: 'max_es', op: 'more', value: 40 }, { id: 'pw_fire', source: 'unique', stat: 'fire_resist', op: 'flat', value: 30 }], description: '+40% Max Energy Shield. +30% Fire Resistance.', flavorText: 'Woven from phoenix down.', requiredLevel: 1 },
  { id: 'uniq_windrunner', name: 'Windrunner Scale', baseId: 'base_scale_armor', slot: 'armor', uniqueModifiers: [{ id: 'wr_evade', source: 'unique', stat: 'evasion', op: 'more', value: 50 }, { id: 'wr_charge', source: 'unique', stat: 'start_evasion', op: 'flat', value: 1 }], description: '+50% More Evasion. Start combat with 1 Evasion Charge.', flavorText: 'Catch me if you can.', requiredLevel: 1 },
  { id: 'uniq_heart_amulet', name: 'Heart of the Mountain', baseId: 'base_amulet_hp', slot: 'amulet', uniqueModifiers: [{ id: 'ha_hp', source: 'unique', stat: 'max_hp', op: 'more', value: 30 }, { id: 'ha_regen', source: 'unique', stat: 'hp_regen', op: 'flat', value: 2 }], description: '+30% Max HP. Regenerate 2 HP per turn.', flavorText: 'Still beating after a thousand years.', requiredLevel: 1 },
  { id: 'uniq_void_amulet', name: 'Void Talisman', baseId: 'base_amulet_es', slot: 'amulet', uniqueModifiers: [{ id: 'va_es', source: 'unique', stat: 'max_es', op: 'more', value: 35 }, { id: 'va_chaos', source: 'unique', stat: 'chaos_resist', op: 'flat', value: 25 }], description: '+35% Max Energy Shield. +25% Chaos Resistance.', flavorText: 'It whispers secrets from beyond.', requiredLevel: 1 },
  { id: 'uniq_berserker_ring', name: 'Berserker Ring', baseId: 'base_ring_dmg', slot: 'ring', uniqueModifiers: [{ id: 'br_dmg', source: 'unique', stat: 'damage', op: 'more', value: 20 }, { id: 'br_hp', source: 'unique', stat: 'damage_per_missing_hp', op: 'flat', value: 1 }], description: '+20% More damage. +1% damage per 1% missing HP.', flavorText: 'Pain is fuel.', requiredLevel: 1 },
  { id: 'uniq_sapphire_ring', name: 'Ring of Frozen Time', baseId: 'base_ring_res', slot: 'ring', uniqueModifiers: [{ id: 'rt_freeze', source: 'unique', stat: 'freeze_buildup', op: 'more', value: 40 }, { id: 'rt_cold', source: 'unique', stat: 'cold_damage', op: 'more', value: 20 }], description: '+40% More Freeze Buildup. +20% More Cold damage.', flavorText: 'Time stands still within.', requiredLevel: 1 },
  { id: 'uniq_elixir', name: 'Elixir of Life', baseId: 'base_life_flask_lg', slot: 'life_flask', uniqueModifiers: [{ id: 'el_heal', source: 'unique', stat: 'flask_heal', op: 'more', value: 50 }, { id: 'el_charges', source: 'unique', stat: 'flask_charges', op: 'flat', value: 10 }], description: '+50% More flask healing. +10 flask charges.', flavorText: 'Tastes of eternal youth.', requiredLevel: 1 },
  { id: 'uniq_diamond_flask', name: 'Diamond Flask', baseId: 'base_utility_flask_armor', slot: 'utility_flask', uniqueModifiers: [{ id: 'df_armor', source: 'unique', stat: 'flask_armor', op: 'more', value: 100 }, { id: 'df_curse', source: 'unique', stat: 'curse_immune', op: 'override', value: 1 }], description: '+100% More Armor from flask. Immunity to Curses while active.', flavorText: 'Harder than diamond.', requiredLevel: 1 },
  { id: 'uniq_overcharge', name: 'Overcharge Flask', baseId: 'base_utility_flask_energy', slot: 'utility_flask', uniqueModifiers: [{ id: 'oc_energy', source: 'unique', stat: 'flask_energy', op: 'flat', value: 2 }, { id: 'oc_draw', source: 'unique', stat: 'flask_draw', op: 'flat', value: 1 }], description: '+2 Energy from flask. Draw 1 card when used.', flavorText: 'Bottled lightning.', requiredLevel: 1 },
  { id: 'uniq_doom_bringer', name: 'Doom Bringer', baseId: 'base_occult_staff', slot: 'weapon', uniqueModifiers: [{ id: 'db_doom', source: 'unique', stat: 'doom_damage', op: 'more', value: 50 }, { id: 'db_apply', source: 'unique', stat: 'doom_on_hit', op: 'flat', value: 1 }], description: '+50% More Doom damage. Attacks apply 1 Doom.', flavorText: 'Every ending begins with a single toll.', requiredLevel: 1 },
  { id: 'uniq_immortal', name: 'Immortal Fury', baseId: 'base_iron_sword', slot: 'weapon', uniqueModifiers: [{ id: 'if_dmg', source: 'unique', stat: 'damage', op: 'more', value: 25 }, { id: 'if_lifesteal', source: 'unique', stat: 'lifesteal_pct', op: 'flat', value: 5 }], description: '+25% More damage. 5% Lifesteal.', flavorText: 'The blade drinks deep.', requiredLevel: 1 },
];

export const affixes: AffixDefinition[] = [
  // Card prefixes
  { id: 'aff_sharp', name: 'Sharp', slot: 'prefix', tier: 1, modifiers: [{ id: 'sharp_dmg', source: 'affix', stat: 'damage', op: 'flat', value: 3 }], applicableTo: ['card', 'weapon'] },
  { id: 'aff_heavy', name: 'Heavy', slot: 'prefix', tier: 1, modifiers: [{ id: 'heavy_dmg', source: 'affix', stat: 'damage', op: 'more', value: 15 }], applicableTo: ['card', 'weapon'] },
  { id: 'aff Swift', name: 'Swift', slot: 'prefix', tier: 1, modifiers: [{ id: 'swift_cost', source: 'affix', stat: 'energy_cost', op: 'flat', value: -1 }], applicableTo: ['card'] },
  { id: 'aff_powerful', name: 'Powerful', slot: 'prefix', tier: 2, modifiers: [{ id: 'powerful_dmg', source: 'affix', stat: 'damage', op: 'more', value: 25 }], applicableTo: ['card', 'weapon'] },
  { id: 'aff_brutal', name: 'Brutal', slot: 'prefix', tier: 2, modifiers: [{ id: 'brutal_stun', source: 'affix', stat: 'stun_buildup', op: 'more', value: 30 }], applicableTo: ['card', 'weapon'] },
  // Card suffixes
  { id: 'aff_of_energy', name: 'of Energy', slot: 'suffix', tier: 1, modifiers: [{ id: 'energy_gain', source: 'affix', stat: 'gain_energy', op: 'flat', value: 1 }], applicableTo: ['card'] },
  { id: 'aff_of_drawing', name: 'of Drawing', slot: 'suffix', tier: 1, modifiers: [{ id: 'draw_card', source: 'affix', stat: 'draw_cards', op: 'flat', value: 1 }], applicableTo: ['card'] },
  { id: 'aff_of_guard', name: 'of Guard', slot: 'suffix', tier: 1, modifiers: [{ id: 'guard_gain', source: 'affix', stat: 'guard_gain', op: 'flat', value: 4 }], applicableTo: ['card', 'armor'] },
  { id: 'aff_of_power', name: 'of Power', slot: 'suffix', tier: 2, modifiers: [{ id: 'power_dmg', source: 'affix', stat: 'damage', op: 'more', value: 20 }], applicableTo: ['card', 'weapon'] },
  // Equipment affixes
  { id: 'aff_sturdy', name: 'Sturdy', slot: 'prefix', tier: 1, modifiers: [{ id: 'sturdy_armor', source: 'affix', stat: 'armor', op: 'flat', value: 5 }], applicableTo: ['armor', 'weapon'] },
  { id: 'aff_vital', name: 'Vital', slot: 'prefix', tier: 1, modifiers: [{ id: 'vital_hp', source: 'affix', stat: 'max_hp', op: 'flat', value: 10 }], applicableTo: ['armor', 'amulet', 'ring'] },
  { id: 'aff_spiritual', name: 'Spiritual', slot: 'prefix', tier: 1, modifiers: [{ id: 'spiritual_es', source: 'affix', stat: 'max_es', op: 'flat', value: 8 }], applicableTo: ['armor', 'amulet', 'ring'] },
  { id: 'aff_of_resistance', name: 'of Resistance', slot: 'suffix', tier: 1, modifiers: [{ id: 'res_all', source: 'affix', stat: 'all_resist', op: 'flat', value: 8 }], applicableTo: ['armor', 'amulet', 'ring'] },
  { id: 'aff_of_precision', name: 'of Precision', slot: 'suffix', tier: 2, modifiers: [{ id: 'prec_crit', source: 'affix', stat: 'crit_chance', op: 'flat', value: 10 }], applicableTo: ['weapon', 'ring', 'amulet'] },
];

export function getItemBaseDef(id: string): ItemBaseDefinition {
  const def = itemBases.find((i) => i.id === id);
  if (!def) throw new Error(`Unknown item base: ${id}`);
  return def;
}

export function getUniqueItemDef(id: string): UniqueItemDefinition {
  const def = uniqueItems.find((i) => i.id === id);
  if (!def) throw new Error(`Unknown unique item: ${id}`);
  return def;
}

export function getAffixDef(id: string): AffixDefinition {
  const def = affixes.find((a) => a.id === id);
  if (!def) throw new Error(`Unknown affix: ${id}`);
  return def;
}
