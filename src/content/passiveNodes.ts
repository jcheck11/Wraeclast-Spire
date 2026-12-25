import type { PassiveNodeDefinition } from './definitions';
import type { Modifier, ClassId } from '../engine/types';

function polarToCartesian(radius: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: radius * Math.cos(rad), y: radius * Math.sin(rad) };
}

function makeNode(
  id: string,
  name: string,
  type: 'origin' | 'minor' | 'notable' | 'keystone',
  sector: PassiveNodeDefinition['sector'],
  radius: number,
  angle: number,
  description: string,
  modifiers: Modifier[],
  connections: string[],
  classOrigin?: ClassId,
  isWeaponSetExclusive = false,
): PassiveNodeDefinition {
  const { x, y } = polarToCartesian(radius, angle);
  return { id, name, type, sector, x, y, radius, angle, description, modifiers, connections, classOrigin, isWeaponSetExclusive };
}

const nodes: PassiveNodeDefinition[] = [];

// ============ CLASS ORIGINS (3) at radius 110 ============
nodes.push(makeNode('origin_titan', 'Titan Origin', 'origin', 'str', 110, 210, 'The path of the Titan begins here.', [{ id: 'org_titan_hp', source: 'passive', stat: 'max_hp', op: 'flat', value: 10 }], ['inner_str_1', 'inner_str_2'], 'titan'));
nodes.push(makeNode('origin_mercenary', 'Mercenary Origin', 'origin', 'dex', 110, 330, 'The path of the Mercenary begins here.', [{ id: 'org_merc_ammo', source: 'passive', stat: 'max_ammo', op: 'flat', value: 1 }], ['inner_dex_1', 'inner_dex_2'], 'mercenary'));
nodes.push(makeNode('origin_necromancer', 'Necromancer Origin', 'origin', 'int', 110, 90, 'The path of the Necromancer begins here.', [{ id: 'org_necro_es', source: 'passive', stat: 'max_es', op: 'flat', value: 8 }], ['inner_int_1', 'inner_int_2'], 'necromancer'));

// ============ INNER RING (12 Minor) at radius 140 ============
// STR sector (210° ± 40°)
nodes.push(makeNode('inner_str_1', 'Might', 'minor', 'str', 140, 190, '+5 Strength.', [{ id: 'in_str1', source: 'passive', stat: 'damage', op: 'more', value: 4 }], ['origin_titan', 'inner_str_2', 'mid_str_1']));
nodes.push(makeNode('inner_str_2', 'Vigor', 'minor', 'str', 140, 230, '+8 Max HP.', [{ id: 'in_str2', source: 'passive', stat: 'max_hp', op: 'flat', value: 8 }], ['origin_titan', 'inner_str_1', 'mid_str_2']));
nodes.push(makeNode('inner_center_1', 'Constitution', 'minor', 'center', 140, 270, '+6 Max HP.', [{ id: 'in_c1', source: 'passive', stat: 'max_hp', op: 'flat', value: 6 }], ['inner_str_2', 'inner_dex_2']));

// DEX sector (330° ± 40°)
nodes.push(makeNode('inner_dex_1', 'Agility', 'minor', 'dex', 140, 310, '+4% Evasion.', [{ id: 'in_dex1', source: 'passive', stat: 'evasion', op: 'more', value: 4 }], ['origin_mercenary', 'inner_dex_2', 'mid_dex_1']));
nodes.push(makeNode('inner_dex_2', 'Precision', 'minor', 'dex', 140, 350, '+3% Crit Chance.', [{ id: 'in_dex2', source: 'passive', stat: 'crit_chance', op: 'flat', value: 3 }], ['origin_mercenary', 'inner_dex_1', 'mid_dex_2']));
nodes.push(makeNode('inner_center_2', 'Reflexes', 'minor', 'center', 140, 30, '+3% Crit Chance.', [{ id: 'in_c2', source: 'passive', stat: 'crit_chance', op: 'flat', value: 3 }], ['inner_dex_2', 'inner_int_2']));

// INT sector (90° ± 40°)
nodes.push(makeNode('inner_int_1', 'Intellect', 'minor', 'int', 140, 70, '+6 Max ES.', [{ id: 'in_int1', source: 'passive', stat: 'max_es', op: 'flat', value: 6 }], ['origin_necromancer', 'inner_int_2', 'mid_int_1']));
nodes.push(makeNode('inner_int_2', 'Focus', 'minor', 'int', 140, 110, '+4% Spell damage.', [{ id: 'in_int2', source: 'passive', stat: 'spell_damage', op: 'more', value: 4 }], ['origin_necromancer', 'inner_int_1', 'mid_int_2']));
nodes.push(makeNode('inner_center_3', 'Willpower', 'minor', 'center', 140, 150, '+6 Max ES.', [{ id: 'in_c3', source: 'passive', stat: 'max_es', op: 'flat', value: 6 }], ['inner_int_2', 'inner_str_1']));

// Center connectors
nodes.push(makeNode('inner_center_4', 'Vitality', 'minor', 'center', 140, 180, '+5 Max HP.', [{ id: 'in_c4', source: 'passive', stat: 'max_hp', op: 'flat', value: 5 }], ['inner_center_3', 'inner_str_1']));
nodes.push(makeNode('inner_center_5', 'Dexterity', 'minor', 'center', 140, 300, '+3% Evasion.', [{ id: 'in_c5', source: 'passive', stat: 'evasion', op: 'more', value: 3 }], ['inner_center_1', 'inner_dex_1']));
nodes.push(makeNode('inner_center_6', 'Spirit', 'minor', 'center', 140, 60, '+5 Max Spirit.', [{ id: 'in_c6', source: 'passive', stat: 'max_spirit', op: 'flat', value: 5 }], ['inner_center_2', 'inner_int_1']));

// ============ MID RING (30 nodes: 18 Minor + 12 Notable) at radius 240 ============
// STR Mid - Slam/Armor cluster
nodes.push(makeNode('mid_str_1', 'Heavy Hands', 'minor', 'str', 240, 180, '+6% Melee damage.', [{ id: 'mid_str1', source: 'passive', stat: 'melee_damage', op: 'more', value: 6 }], ['inner_str_1', 'mid_str_2', 'mid_str_3']));
nodes.push(makeNode('mid_str_2', 'Thick Skin', 'minor', 'str', 240, 200, '+5 Armor.', [{ id: 'mid_str2', source: 'passive', stat: 'armor', op: 'flat', value: 5 }], ['inner_str_2', 'mid_str_1', 'mid_str_4']));
nodes.push(makeNode('mid_str_3', 'Slam Mastery', 'notable', 'str', 240, 170, 'Slam cards deal +15% More damage.', [{ id: 'mid_str3', source: 'passive', stat: 'damage', op: 'more', value: 15, requiredTags: ['Slam'] }], ['mid_str_1', 'mid_str_5']));
nodes.push(makeNode('mid_str_4', 'Iron Hide', 'notable', 'str', 240, 210, '+10 Armor and +10 Max HP.', [{ id: 'mid_str4a', source: 'passive', stat: 'armor', op: 'flat', value: 10 }, { id: 'mid_str4b', source: 'passive', stat: 'max_hp', op: 'flat', value: 10 }], ['mid_str_2', 'mid_str_6']));
nodes.push(makeNode('mid_str_5', 'Crushing Blows', 'minor', 'str', 240, 160, '+10% Stun Buildup.', [{ id: 'mid_str5', source: 'passive', stat: 'stun_buildup', op: 'more', value: 10 }], ['mid_str_3', 'mid_str_7']));
nodes.push(makeNode('mid_str_6', 'Bulwark', 'minor', 'str', 240, 220, 'Guard cards grant +20% More Guard.', [{ id: 'mid_str6', source: 'passive', stat: 'guard_gain', op: 'more', value: 20 }], ['mid_str_4', 'mid_str_8']));

// STR Mid - Bleed/Life cluster
nodes.push(makeNode('mid_str_7', 'Bloodletting', 'minor', 'str', 240, 150, 'Attacks have +10% chance to Bleed.', [{ id: 'mid_str7', source: 'passive', stat: 'bleed_chance', op: 'flat', value: 10 }], ['mid_str_5', 'mid_str_9']));
nodes.push(makeNode('mid_str_8', 'Second Wind', 'minor', 'str', 240, 230, 'Regenerate 1 HP per turn.', [{ id: 'mid_str8', source: 'passive', stat: 'hp_regen', op: 'flat', value: 1 }], ['mid_str_6', 'mid_str_10']));
nodes.push(makeNode('mid_str_9', 'Crimson Dance', 'notable', 'str', 240, 140, 'Bleed damage +50% More. Heal 1 HP on Bleed tick.', [{ id: 'mid_str9a', source: 'passive', stat: 'bleed_damage', op: 'more', value: 50 }, { id: 'mid_str9b', source: 'passive', stat: 'bleed_heal', op: 'flat', value: 1 }], ['mid_str_7', 'outer_str_1']));
nodes.push(makeNode('mid_str_10', 'Titan\'s Blood', 'notable', 'str', 240, 240, '+20 Max HP. +2 HP regen.', [{ id: 'mid_str10a', source: 'passive', stat: 'max_hp', op: 'flat', value: 20 }, { id: 'mid_str10b', source: 'passive', stat: 'hp_regen', op: 'flat', value: 2 }], ['mid_str_8', 'outer_str_2']));

// DEX Mid - Cold/Freeze cluster
nodes.push(makeNode('mid_dex_1', 'Frostbite', 'minor', 'dex', 240, 320, '+8% Cold damage.', [{ id: 'mid_dex1', source: 'passive', stat: 'cold_damage', op: 'more', value: 8 }], ['inner_dex_1', 'mid_dex_2', 'mid_dex_3']));
nodes.push(makeNode('mid_dex_2', 'Quick Draw', 'minor', 'dex', 240, 340, '+1 Ammo on Reload.', [{ id: 'mid_dex2', source: 'passive', stat: 'reload_ammo', op: 'flat', value: 1 }], ['inner_dex_2', 'mid_dex_1', 'mid_dex_4']));
nodes.push(makeNode('mid_dex_3', 'Glacial Precision', 'notable', 'dex', 240, 310, 'Freeze Buildup +25% More.', [{ id: 'mid_dex3', source: 'passive', stat: 'freeze_buildup', op: 'more', value: 25 }], ['mid_dex_1', 'mid_dex_5']));
nodes.push(makeNode('mid_dex_4', 'Rapid Fire', 'notable', 'dex', 240, 350, 'Projectile Attacks fire +1 projectile at 40% damage.', [{ id: 'mid_dex4', source: 'passive', stat: 'extra_projectile', op: 'flat', value: 1 }], ['mid_dex_2', 'mid_dex_6']));
nodes.push(makeNode('mid_dex_5', 'Ice Walker', 'minor', 'dex', 240, 300, 'Immune to Frozen ground.', [{ id: 'mid_dex5', source: 'passive', stat: 'cold_resist', op: 'flat', value: 15 }], ['mid_dex_3', 'mid_dex_7']));
nodes.push(makeNode('mid_dex_6', 'Deadeye', 'minor', 'dex', 240, 0, '+8% Crit Chance with Projectiles.', [{ id: 'mid_dex6', source: 'passive', stat: 'crit_chance', op: 'flat', value: 8, requiredTags: ['Projectile'] }], ['mid_dex_4', 'mid_dex_8']));

// DEX Mid - Lightning/Ammo cluster
nodes.push(makeNode('mid_dex_7', 'Static Charge', 'minor', 'dex', 240, 290, '+8% Lightning damage.', [{ id: 'mid_dex7', source: 'passive', stat: 'lightning_damage', op: 'more', value: 8 }], ['mid_dex_5', 'mid_dex_9']));
nodes.push(makeNode('mid_dex_8', 'Bandolier', 'minor', 'dex', 240, 10, '+2 Max Ammo.', [{ id: 'mid_dex8', source: 'passive', stat: 'max_ammo', op: 'flat', value: 2 }], ['mid_dex_6', 'mid_dex_10']));
nodes.push(makeNode('mid_dex_9', 'Storm Caller', 'notable', 'dex', 240, 280, 'Electrocute Buildup +30% More.', [{ id: 'mid_dex9', source: 'passive', stat: 'electrocute_buildup', op: 'more', value: 30 }], ['mid_dex_7', 'outer_dex_1']));
nodes.push(makeNode('mid_dex_10', 'Infinite Quiver', 'notable', 'dex', 240, 20, '+3 Max Ammo. Reload draws 1 card.', [{ id: 'mid_dex10a', source: 'passive', stat: 'max_ammo', op: 'flat', value: 3 }, { id: 'mid_dex10b', source: 'passive', stat: 'reload_draw', op: 'flat', value: 1 }], ['mid_dex_8', 'outer_dex_2']));

// INT Mid - ES/Doom cluster
nodes.push(makeNode('mid_int_1', 'Arcane Shield', 'minor', 'int', 240, 80, '+8 Max ES.', [{ id: 'mid_int1', source: 'passive', stat: 'max_es', op: 'flat', value: 8 }], ['inner_int_1', 'mid_int_2', 'mid_int_3']));
nodes.push(makeNode('mid_int_2', 'Dark Whisper', 'minor', 'int', 240, 100, '+6% Chaos damage.', [{ id: 'mid_int2', source: 'passive', stat: 'chaos_damage', op: 'more', value: 6 }], ['inner_int_2', 'mid_int_1', 'mid_int_4']));
nodes.push(makeNode('mid_int_3', 'Soul Barrier', 'notable', 'int', 240, 70, 'ES Regenerates +20% faster.', [{ id: 'mid_int3', source: 'passive', stat: 'es_regen', op: 'more', value: 20 }], ['mid_int_1', 'mid_int_5']));
nodes.push(makeNode('mid_int_4', 'Doom Speaker', 'notable', 'int', 240, 110, 'Doom effects +25% More damage.', [{ id: 'mid_int4', source: 'passive', stat: 'doom_damage', op: 'more', value: 25 }], ['mid_int_2', 'mid_int_6']));
nodes.push(makeNode('mid_int_5', 'Ethereal Form', 'minor', 'int', 240, 60, '+10% ES regen.', [{ id: 'mid_int5', source: 'passive', stat: 'es_regen', op: 'more', value: 10 }], ['mid_int_3', 'mid_int_7']));
nodes.push(makeNode('mid_int_6', 'Withering Gaze', 'minor', 'int', 240, 120, 'Curses last +1 turn.', [{ id: 'mid_int6', source: 'passive', stat: 'curse_duration', op: 'flat', value: 1 }], ['mid_int_4', 'mid_int_8']));

// INT Mid - Minion/Fire cluster
nodes.push(makeNode('mid_int_7', 'Minion Mastery', 'minor', 'int', 240, 50, 'Companions deal +10% damage.', [{ id: 'mid_int7', source: 'passive', stat: 'companion_damage', op: 'more', value: 10 }], ['mid_int_5', 'mid_int_9']));
nodes.push(makeNode('mid_int_8', 'Pyre', 'minor', 'int', 240, 130, '+8% Fire damage.', [{ id: 'mid_int8', source: 'passive', stat: 'fire_damage', op: 'more', value: 8 }], ['mid_int_6', 'mid_int_10']));
nodes.push(makeNode('mid_int_9', 'Legion Command', 'notable', 'int', 240, 40, 'Companions gain +30% Max HP and +20% damage.', [{ id: 'mid_int9a', source: 'passive', stat: 'companion_hp', op: 'more', value: 30 }, { id: 'mid_int9b', source: 'passive', stat: 'companion_damage', op: 'more', value: 20 }], ['mid_int_7', 'outer_int_1']));
nodes.push(makeNode('mid_int_10', 'infernal Pact', 'notable', 'int', 240, 140, 'Ignite damage +40% More.', [{ id: 'mid_int10', source: 'passive', stat: 'ignite_damage', op: 'more', value: 40 }], ['mid_int_8', 'outer_int_2']));

// ============ OUTER RING (33 nodes: 21 Minor + 12 Notable) at radius 350 ============
// Outer STR
nodes.push(makeNode('outer_str_1', 'Warlord', 'minor', 'str', 350, 130, '+10% Melee damage.', [{ id: 'out_str1', source: 'passive', stat: 'melee_damage', op: 'more', value: 10 }], ['mid_str_9', 'outer_str_3']));
nodes.push(makeNode('outer_str_2', 'Juggernaut', 'minor', 'str', 350, 250, '+15 Max HP.', [{ id: 'out_str2', source: 'passive', stat: 'max_hp', op: 'flat', value: 15 }], ['mid_str_10', 'outer_str_4']));
nodes.push(makeNode('outer_str_3', 'Earthshaker', 'notable', 'hybrid_str_dex', 350, 120, 'Slam AoE radius +50%. Stun threshold -10%.', [{ id: 'out_str3a', source: 'passive', stat: 'slam_aoe', op: 'more', value: 50 }, { id: 'out_str3b', source: 'passive', stat: 'ailment_threshold_debuff', op: 'more', value: -10 }], ['outer_str_1', 'outer_hybrid_1']));
nodes.push(makeNode('outer_str_4', 'Undying', 'notable', 'hybrid_int_str', 350, 260, 'First lethal hit each combat leaves you at 1 HP.', [{ id: 'out_str4', source: 'passive', stat: 'cheat_death', op: 'override', value: 1 }], ['outer_str_2', 'outer_hybrid_6']));
nodes.push(makeNode('outer_str_5', 'Brute Force', 'minor', 'str', 350, 140, '+8% damage.', [{ id: 'out_str5', source: 'passive', stat: 'damage', op: 'more', value: 8 }], ['outer_str_1', 'outer_str_7']));
nodes.push(makeNode('outer_str_6', 'Iron Will', 'minor', 'str', 350, 240, '+8 Armor.', [{ id: 'out_str6', source: 'passive', stat: 'armor', op: 'flat', value: 8 }], ['outer_str_2', 'outer_str_8']));
nodes.push(makeNode('outer_str_7', 'Devastator', 'notable', 'str', 350, 150, 'Heavy Stunned enemies take +20% More damage from you.', [{ id: 'out_str7', source: 'passive', stat: 'damage_vs_stunned', op: 'more', value: 20 }], ['outer_str_5', 'keystone_150']));

// Outer DEX
nodes.push(makeNode('outer_dex_1', 'Storm Archer', 'minor', 'dex', 350, 270, '+10% Projectile damage.', [{ id: 'out_dex1', source: 'passive', stat: 'projectile_damage', op: 'more', value: 10 }], ['mid_dex_9', 'outer_dex_3']));
nodes.push(makeNode('outer_dex_2', 'Quick Hands', 'minor', 'dex', 350, 30, '+10% Attack Speed (draw).', [{ id: 'out_dex2', source: 'passive', stat: 'draw_per_turn', op: 'flat', value: 1 }], ['mid_dex_10', 'outer_dex_4']));
nodes.push(makeNode('outer_dex_3', 'Tempest', 'notable', 'hybrid_str_dex', 350, 260, 'Electrocuted enemies chain Lightning to 1 other enemy.', [{ id: 'out_dex3', source: 'passive', stat: 'electrocute_chain', op: 'override', value: 1 }], ['outer_dex_1', 'outer_hybrid_1']));
nodes.push(makeNode('outer_dex_4', 'Ghost', 'notable', 'hybrid_dex_int', 350, 40, '+2 Evasion Charges at combat start.', [{ id: 'out_dex4', source: 'passive', stat: 'start_evasion', op: 'flat', value: 2 }], ['outer_dex_2', 'outer_hybrid_2']));
nodes.push(makeNode('outer_dex_5', 'Deadly Aim', 'minor', 'dex', 350, 280, '+6% Crit Chance.', [{ id: 'out_dex5', source: 'passive', stat: 'crit_chance', op: 'flat', value: 6 }], ['outer_dex_1', 'outer_dex_7']));
nodes.push(makeNode('outer_dex_6', 'Fleet Foot', 'minor', 'dex', 350, 20, '+8% Evasion.', [{ id: 'out_dex6', source: 'passive', stat: 'evasion', op: 'more', value: 8 }], ['outer_dex_2', 'outer_dex_8']));
nodes.push(makeNode('outer_dex_7', 'Executioner', 'notable', 'dex', 350, 290, 'Culling Strike threshold +10%.', [{ id: 'out_dex7', source: 'passive', stat: 'culling_strike', op: 'flat', value: 10 }], ['outer_dex_5', 'keystone_330']));

// Outer INT
nodes.push(makeNode('outer_int_1', 'Archmage', 'minor', 'int', 350, 30, '+10% Spell damage.', [{ id: 'out_int1', source: 'passive', stat: 'spell_damage', op: 'more', value: 10 }], ['mid_int_9', 'outer_int_3']));
nodes.push(makeNode('outer_int_2', 'Pyromancer', 'minor', 'int', 350, 150, '+10% Fire damage.', [{ id: 'out_int2', source: 'passive', stat: 'fire_damage', op: 'more', value: 10 }], ['mid_int_10', 'outer_int_4']));
nodes.push(makeNode('outer_int_3', 'Soul Harvest', 'notable', 'hybrid_dex_int', 350, 20, 'Enemy deaths grant +8 ES.', [{ id: 'out_int3', source: 'passive', stat: 'es_on_kill', op: 'flat', value: 8 }], ['outer_int_1', 'outer_hybrid_2']));
nodes.push(makeNode('outer_int_4', 'Doom Bringer', 'notable', 'hybrid_int_str', 350, 160, 'Doom executes at 50% lower threshold.', [{ id: 'out_int4', source: 'passive', stat: 'doom_threshold', op: 'more', value: -50 }], ['outer_int_2', 'outer_hybrid_6']));
nodes.push(makeNode('outer_int_5', 'Void Touch', 'minor', 'int', 350, 40, '+8% Chaos damage.', [{ id: 'out_int5', source: 'passive', stat: 'chaos_damage', op: 'more', value: 8 }], ['outer_int_1', 'outer_int_7']));
nodes.push(makeNode('outer_int_6', 'Eternal Flame', 'minor', 'int', 350, 140, '+8% Fire damage.', [{ id: 'out_int6', source: 'passive', stat: 'fire_damage', op: 'more', value: 8 }], ['outer_int_2', 'outer_int_8']));
nodes.push(makeNode('outer_int_7', 'Lich Lord', 'notable', 'int', 350, 50, '+30% Max ES. ES protects HP from self-damage.', [{ id: 'out_int7a', source: 'passive', stat: 'max_es', op: 'more', value: 30 }, { id: 'out_int7b', source: 'passive', stat: 'es_protects_hp', op: 'override', value: 1 }], ['outer_int_5', 'keystone_90']));

// Outer hybrid bridges
nodes.push(makeNode('outer_hybrid_1', 'Battle Mage', 'notable', 'hybrid_str_dex', 350, 90, 'Melee Attacks deal +15% damage as Lightning.', [{ id: 'out_hyb1', source: 'passive', stat: 'melee_lightning', op: 'more', value: 15 }], ['outer_str_3', 'outer_dex_3']));
nodes.push(makeNode('outer_hybrid_2', 'Spellblade', 'notable', 'hybrid_dex_int', 350, 350, 'Spells grant +1 Evasion Charge on cast.', [{ id: 'out_hyb2', source: 'passive', stat: 'spell_evasion', op: 'flat', value: 1 }], ['outer_dex_4', 'outer_int_3']));
nodes.push(makeNode('outer_hybrid_3', 'Berserker', 'minor', 'hybrid_str_dex', 350, 100, '+5% damage, +5% damage taken.', [{ id: 'out_hyb3a', source: 'passive', stat: 'damage', op: 'more', value: 5 }, { id: 'out_hyb3b', source: 'passive', stat: 'damage_taken', op: 'more', value: 5 }], ['outer_hybrid_1', 'outer_str_5']));
nodes.push(makeNode('outer_hybrid_4', 'Wind Dancer', 'minor', 'hybrid_dex_int', 350, 0, '+5% Evasion, +5 Max ES.', [{ id: 'out_hyb4a', source: 'passive', stat: 'evasion', op: 'more', value: 5 }, { id: 'out_hyb4b', source: 'passive', stat: 'max_es', op: 'flat', value: 5 }], ['outer_hybrid_2', 'outer_dex_6']));
nodes.push(makeNode('outer_hybrid_5', 'Blood Mage', 'minor', 'hybrid_int_str', 350, 170, '+5% Spell damage, +5 Max HP.', [{ id: 'out_hyb5a', source: 'passive', stat: 'spell_damage', op: 'more', value: 5 }, { id: 'out_hyb5b', source: 'passive', stat: 'max_hp', op: 'flat', value: 5 }], ['outer_int_6', 'outer_str_6']));
nodes.push(makeNode('outer_hybrid_6', 'Death Knight', 'notable', 'hybrid_int_str', 350, 180, 'Heal 2 HP on Attack hit. +10% More Chaos damage.', [{ id: 'out_hyb6a', source: 'passive', stat: 'lifesteal_flat', op: 'flat', value: 2 }, { id: 'out_hyb6b', source: 'passive', stat: 'chaos_damage', op: 'more', value: 10 }], ['outer_str_4', 'outer_int_4']));

// Outer minor fillers
nodes.push(makeNode('outer_str_8', 'Colossus', 'minor', 'str', 350, 230, '+10 Max HP.', [{ id: 'out_str8', source: 'passive', stat: 'max_hp', op: 'flat', value: 10 }], ['outer_str_6', 'keystone_210']));
nodes.push(makeNode('outer_dex_8', 'Hawkeye', 'minor', 'dex', 350, 10, '+5% Projectile damage.', [{ id: 'out_dex8', source: 'passive', stat: 'projectile_damage', op: 'more', value: 5 }], ['outer_dex_6', 'keystone_330']));
nodes.push(makeNode('outer_int_8', 'Elementalist', 'minor', 'int', 350, 130, '+5% Elemental damage.', [{ id: 'out_int8', source: 'passive', stat: 'elemental_damage', op: 'more', value: 5 }], ['outer_int_6', 'keystone_30']));

// Additional outer ring nodes to reach 33 total
nodes.push(makeNode('outer_str_9', 'Warlord\'s Banner', 'minor', 'str', 350, 160, '+5% damage.', [{ id: 'out_str9', source: 'passive', stat: 'damage', op: 'more', value: 5 }], ['outer_str_7', 'outer_hybrid_3']));
nodes.push(makeNode('outer_dex_9', 'Deadshot', 'minor', 'dex', 350, 300, '+5% Crit Chance.', [{ id: 'out_dex9', source: 'passive', stat: 'crit_chance', op: 'flat', value: 5 }], ['outer_dex_7', 'outer_dex_5']));
nodes.push(makeNode('outer_int_9', 'Void Scholar', 'minor', 'int', 350, 60, '+5% Chaos damage.', [{ id: 'out_int9', source: 'passive', stat: 'chaos_damage', op: 'more', value: 5 }], ['outer_int_7', 'outer_int_5']));

// ============ KEYSTONE RIM (6) at radius 440 ============
nodes.push(makeNode('keystone_90', 'Chaos Inoculation', 'keystone', 'int', 440, 90, 'Max HP = 1; immune to Chaos/Poison; +100% More ES and ES regenerates every turn.', [{ id: 'ci_hp', source: 'keystone', stat: 'max_hp', op: 'override', value: 1 }, { id: 'ci_immune', source: 'keystone', stat: 'chaos_immune', op: 'override', value: 1 }, { id: 'ci_es', source: 'keystone', stat: 'max_es', op: 'more', value: 100 }], ['outer_int_7', 'outer_int_5']));
nodes.push(makeNode('keystone_210', 'Blood Magic', 'keystone', 'str', 440, 210, 'Remove Energy; cards cost 3 HP per Energy; +35% Max HP and heal 2 HP on Attack hit.', [{ id: 'bm_no_energy', source: 'keystone', stat: 'no_energy', op: 'override', value: 1 }, { id: 'bm_hp', source: 'keystone', stat: 'max_hp', op: 'more', value: 35 }, { id: 'bm_heal', source: 'keystone', stat: 'lifesteal_flat', op: 'flat', value: 2 }], ['outer_str_8', 'outer_str_6']));
nodes.push(makeNode('keystone_150', 'Resolute Technique', 'keystone', 'str', 440, 150, 'Never Crit; Attacks ignore Evasion and deal +20% More damage.', [{ id: 'rt_no_crit', source: 'keystone', stat: 'no_crit', op: 'override', value: 1 }, { id: 'rt_dmg', source: 'keystone', stat: 'damage', op: 'more', value: 20, requiredTags: ['Attack'] }], ['outer_str_7', 'outer_str_5']));
nodes.push(makeNode('keystone_30', 'Eldritch Battery', 'keystone', 'int', 440, 30, 'Convert ES into +1 Max Energy per 25 Max ES (min +1); Guard absorbs before HP.', [{ id: 'eb_energy', source: 'keystone', stat: 'es_to_energy', op: 'override', value: 1 }], ['outer_int_8', 'outer_int_1']));
nodes.push(makeNode('keystone_270', 'Minion Instability', 'keystone', 'dex', 440, 270, 'Companions below 25% HP explode for 50% Max HP as Fire AoE.', [{ id: 'mi_explode', source: 'keystone', stat: 'minion_explode', op: 'override', value: 1 }], ['outer_dex_1', 'outer_dex_5']));
nodes.push(makeNode('keystone_330', 'Acrobatics', 'keystone', 'dex', 440, 330, '-50% Guard from cards; Dodge Roll costs 0 Energy and fully evades AoE Slams.', [{ id: 'ac_guard', source: 'keystone', stat: 'guard_gain', op: 'more', value: -50 }, { id: 'ac_dodge', source: 'keystone', stat: 'dodge_free', op: 'override', value: 1 }], ['outer_dex_7', 'outer_dex_8']));

// Enforce bidirectional connections
for (const node of nodes) {
  for (const connId of node.connections) {
    const connNode = nodes.find((n) => n.id === connId);
    if (connNode && !connNode.connections.includes(node.id)) {
      connNode.connections.push(node.id);
    }
  }
}

export const passiveNodes: PassiveNodeDefinition[] = nodes;

export function getPassiveNodeDef(id: string): PassiveNodeDefinition {
  const def = passiveNodes.find((n) => n.id === id);
  if (!def) throw new Error(`Unknown passive node: ${id}`);
  return def;
}

export function getPassiveNodeCount(): { total: number; origins: number; minors: number; notables: number; keystones: number } {
  return {
    total: passiveNodes.length,
    origins: passiveNodes.filter((n) => n.type === 'origin').length,
    minors: passiveNodes.filter((n) => n.type === 'minor').length,
    notables: passiveNodes.filter((n) => n.type === 'notable').length,
    keystones: passiveNodes.filter((n) => n.type === 'keystone').length,
  };
}
