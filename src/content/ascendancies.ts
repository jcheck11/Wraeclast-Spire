import type { AscendancyDefinition, AscendancyNodeDefinition } from './definitions';

export const ascendancyNodes: AscendancyNodeDefinition[] = [
  // Earthshaker (Titan)
  { id: 'asc_earth_crushing', name: 'Crushing Impacts', ascendancyId: 'earthshaker', tier: 1, cost: 2, description: 'All Melee Attacks gain +30% More Stun Buildup and treat enemies above 75% Stun as Heavy Stunned.', modifiers: [{ id: 'crushing_stun', source: 'ascendancy', stat: 'stun_buildup', op: 'more', value: 30, requiredTags: ['Melee'] }], specialEffect: 'stun_threshold_75' },
  { id: 'asc_earth_hulking', name: 'Hulking Form', ascendancyId: 'earthshaker', tier: 2, cost: 2, description: 'Passive Tree Minor Nodes grant +50% increased effect.', modifiers: [{ id: 'hulking_minor', source: 'ascendancy', stat: 'minor_node_effect', op: 'more', value: 50 }], specialEffect: 'minor_boost' },
  { id: 'asc_earth_aftershock', name: 'Ancestral Aftershock', ascendancyId: 'earthshaker', tier: 3, cost: 2, description: 'Every Slam card creates an Aftershock dealing 45% of its damage again at End of Turn.', modifiers: [], specialEffect: 'slam_aftershock' },
  { id: 'asc_earth_lineage', name: 'Mysterious Lineage', ascendancyId: 'earthshaker', tier: 4, cost: 2, description: '+20 Max HP and +15% More Armor.', modifiers: [{ id: 'lineage_hp', source: 'ascendancy', stat: 'max_hp', op: 'flat', value: 20 }, { id: 'lineage_armor', source: 'ascendancy', stat: 'armor', op: 'more', value: 15 }], specialEffect: 'lineage' },

  // Warbringer (Titan)
  { id: 'asc_war_anvil', name: "Anvil's Weight", ascendancyId: 'warbringer', tier: 1, cost: 2, description: 'Hits reduce target Armor by 4 (can go negative down to -20).', modifiers: [], specialEffect: 'armor_break' },
  { id: 'asc_war_turtle', name: 'Turtle Charm', ascendancyId: 'warbringer', tier: 2, cost: 2, description: 'Retain up to 40% of unspent Guard between turns; Guard absorbs Chaos damage.', modifiers: [{ id: 'turtle_retain', source: 'ascendancy', stat: 'guard_retain_pct', op: 'flat', value: 40 }], specialEffect: 'guard_chaos' },
  { id: 'asc_war_answered', name: 'Answered Call', ascendancyId: 'warbringer', tier: 3, cost: 2, description: 'First Attack played each turn applies 1 Vulnerable to all enemies and grants +4 Guard.', modifiers: [], specialEffect: 'first_attack_vulnerable' },
  { id: 'asc_war_imploding', name: 'Imploding Impacts', ascendancyId: 'warbringer', tier: 4, cost: 2, description: "When an enemy's Armor drops below 0, deal 8 Physical damage to all enemies (once per enemy per turn).", modifiers: [], specialEffect: 'imploding_impacts' },

  // Lich (Necromancer)
  { id: 'asc_lich_soulless', name: 'Soulless Form', ascendancyId: 'lich', tier: 1, cost: 2, description: '+25% Max Energy Shield; ES regenerates even if you took Guard-absorbed hits.', modifiers: [{ id: 'soulless_es', source: 'ascendancy', stat: 'max_es', op: 'more', value: 25 }], specialEffect: 'es_always_regen' },
  { id: 'asc_lich_rupture', name: 'Rupture the Soul', ascendancyId: 'lich', tier: 2, cost: 2, description: 'Enemies killed while afflicted with Doom explode for 25% of their Max HP as Chaos damage to all enemies.', modifiers: [], specialEffect: 'doom_explosion' },
  { id: 'asc_lich_eternal', name: 'Eternal Life', ascendancyId: 'lich', tier: 3, cost: 2, description: 'While Energy Shield > 0, HP cannot be lowered by self-damage effects.', modifiers: [], specialEffect: 'es_protects_hp' },
  { id: 'asc_lich_price', name: 'Price of Power', ascendancyId: 'lich', tier: 4, cost: 2, description: '+1 Max Energy on Turn 1; first Spell each turn deals +30% More damage.', modifiers: [], specialEffect: 'first_spell_boost' },

  // Infernalist (Necromancer)
  { id: 'asc_infer_hellhound', name: 'Loyal Hellhound', ascendancyId: 'infernalist', tier: 1, cost: 2, description: 'Companion gains +35% Max HP, intercepts 25% of incoming unblocked damage, and applies Ignite (4 dmg/turn) on attack.', modifiers: [{ id: 'hellhound_hp', source: 'ascendancy', stat: 'companion_hp', op: 'more', value: 35 }], specialEffect: 'hellhound' },
  { id: 'asc_infer_pyromantic', name: 'Pyromantic Pact', ascendancyId: 'infernalist', tier: 2, cost: 2, description: 'Convert 50% of all Non-Fire card damage to Fire; +25% Increased Ignite damage.', modifiers: [], specialEffect: 'fire_conversion' },
  { id: 'asc_infer_altered', name: 'Altered Flesh', ascendancyId: 'infernalist', tier: 3, cost: 2, description: '20% of Cold and Lightning damage taken is taken as Fire instead; +20% Fire Resistance.', modifiers: [{ id: 'altered_fire_res', source: 'ascendancy', stat: 'fire_resist', op: 'flat', value: 20 }], specialEffect: 'altered_flesh' },
  { id: 'asc_infer_grinning', name: 'Grinning Immolation', ascendancyId: 'infernalist', tier: 4, cost: 2, description: '+25% Crit Chance and +50% Crit Multiplier; dealing a Crit inflicts 2 self-Fire damage.', modifiers: [{ id: 'grinning_crit', source: 'ascendancy', stat: 'crit_chance', op: 'flat', value: 25 }, { id: 'grinning_critdmg', source: 'ascendancy', stat: 'crit_mult', op: 'flat', value: 50 }], specialEffect: 'crit_self_burn' },

  // Tactician (Mercenary)
  { id: 'asc_tac_right', name: 'Right Where We Want Them', ascendancyId: 'tactician', tier: 1, cost: 2, description: 'Projectile hits build +35% More Electrocute and Freeze buildup.', modifiers: [{ id: 'right_buildup', source: 'ascendancy', stat: 'ailment_buildup', op: 'more', value: 35, requiredTags: ['Projectile'] }], specialEffect: 'projectile_buildup' },
  { id: 'asc_tac_solid', name: 'A Solid Plan', ascendancyId: 'tactician', tier: 2, cost: 2, description: 'Spirit Reservations cost 30% Less Spirit (rounded down).', modifiers: [{ id: 'solid_spirit', source: 'ascendancy', stat: 'spirit_cost', op: 'more', value: -30 }], specialEffect: 'spirit_discount' },
  { id: 'asc_tac_watch', name: 'Watch How I Do It', ascendancyId: 'tactician', tier: 3, cost: 2, description: 'Reloading grants +1 Energy (once per turn) and draws 1 card.', modifiers: [], specialEffect: 'reload_bonus' },
  { id: 'asc_tac_polish', name: 'Polish That Gear', ascendancyId: 'tactician', tier: 4, cost: 2, description: 'Start every combat with 2 Evasion Charges and +1 Max Ammo.', modifiers: [{ id: 'polish_ammo', source: 'ascendancy', stat: 'max_ammo', op: 'flat', value: 1 }], specialEffect: 'start_evasion' },

  // Witchhunter (Mercenary)
  { id: 'asc_witch_pitiless', name: 'Pitiless Killer', ascendancyId: 'witchhunter', tier: 1, cost: 2, description: 'Built-in Culling Strike on all Attacks (kills normal enemies below 20% HP, Elites/Bosses below 12%).', modifiers: [{ id: 'pitiless_cull', source: 'ascendancy', stat: 'culling_strike', op: 'flat', value: 20 }], specialEffect: 'culling_strike' },
  { id: 'asc_witch_zealous', name: 'Zealous Inquisition', ascendancyId: 'witchhunter', tier: 2, cost: 2, description: '30% chance on enemy death (100% on Elites) to detonate for 20% of its Max HP as Physical damage.', modifiers: [], specialEffect: 'death_detonate' },
  { id: 'asc_witch_sorcery', name: 'Sorcery Ward', ascendancyId: 'witchhunter', tier: 3, cost: 2, description: 'Start every combat with 15 Elemental Guard that regenerates +5 at the start of every turn.', modifiers: [], specialEffect: 'sorcery_ward' },
  { id: 'asc_witch_judge', name: 'Judge, Jury, and Executioner', ascendancyId: 'witchhunter', tier: 4, cost: 2, description: 'First card played each turn (Sly window) deals +40% More damage against full-HP or Boss targets.', modifiers: [], specialEffect: 'sly_window' },
];

export const ascendancies: AscendancyDefinition[] = [
  { id: 'earthshaker', name: 'Earthshaker', classId: 'titan', description: 'Slam & Stun Specialist', nodeIds: ['asc_earth_crushing', 'asc_earth_hulking', 'asc_earth_aftershock', 'asc_earth_lineage'] },
  { id: 'warbringer', name: 'Warbringer', classId: 'titan', description: 'Guard, Armor Break & Thorns', nodeIds: ['asc_war_anvil', 'asc_war_turtle', 'asc_war_answered', 'asc_war_imploding'] },
  { id: 'lich', name: 'Lich', classId: 'necromancer', description: 'Energy Shield, Doom & Chaos Mastery', nodeIds: ['asc_lich_soulless', 'asc_lich_rupture', 'asc_lich_eternal', 'asc_lich_price'] },
  { id: 'infernalist', name: 'Infernalist', classId: 'necromancer', description: 'Minion Combustion & Fire Pact', nodeIds: ['asc_infer_hellhound', 'asc_infer_pyromantic', 'asc_infer_altered', 'asc_infer_grinning'] },
  { id: 'tactician', name: 'Tactician', classId: 'mercenary', description: 'Ammo Economy, Pin & Shock', nodeIds: ['asc_tac_right', 'asc_tac_solid', 'asc_tac_watch', 'asc_tac_polish'] },
  { id: 'witchhunter', name: 'Witchhunter', classId: 'mercenary', description: 'Boss Execution, Sly Burst & Ward', nodeIds: ['asc_witch_pitiless', 'asc_witch_zealous', 'asc_witch_sorcery', 'asc_witch_judge'] },
];

export function getAscendancyDef(id: string): AscendancyDefinition {
  const def = ascendancies.find((a) => a.id === id);
  if (!def) throw new Error(`Unknown ascendancy: ${id}`);
  return def;
}

export function getAscendancyNodeDef(id: string): AscendancyNodeDefinition {
  const def = ascendancyNodes.find((n) => n.id === id);
  if (!def) throw new Error(`Unknown ascendancy node: ${id}`);
  return def;
}

export function getAscendanciesByClass(classId: string): AscendancyDefinition[] {
  return ascendancies.filter((a) => a.classId === classId);
}
