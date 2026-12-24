import type { ClassDefinition } from './definitions';

export const classes: ClassDefinition[] = [
  {
    id: 'titan',
    name: 'Titan',
    description: 'A heavily armored juggernaut specializing in Slam attacks, Stun buildup, and Guard mechanics. Excels at controlling the battlefield through sheer force.',
    baseHp: 100,
    baseEnergyShield: 0,
    baseSpirit: 100,
    baseEnergy: 3,
    baseAmmo: 0,
    startingDeckIds: [
      'titan_heavy_slam', 'titan_heavy_slam', 'titan_heavy_slam', 'titan_heavy_slam',
      'titan_guard_up', 'titan_guard_up', 'titan_guard_up', 'titan_guard_up',
      'titan_shield_bash', 'titan_shield_bash',
    ],
    color: '#d64545',
  },
  {
    id: 'necromancer',
    name: 'Necromancer',
    description: 'A frail spellcaster commanding undead companions and manipulating Doom, Energy Shield, and Chaos damage. Wins through attrition and minion warfare.',
    baseHp: 80,
    baseEnergyShield: 30,
    baseSpirit: 120,
    baseEnergy: 3,
    baseAmmo: 0,
    startingDeckIds: [
      'necro_chaos_bolt', 'necro_chaos_bolt', 'necro_chaos_bolt', 'necro_chaos_bolt',
      'necro_bone_shield', 'necro_bone_shield', 'necro_bone_shield', 'necro_bone_shield',
      'necro_wither', 'necro_wither',
    ],
    color: '#4589d6',
  },
  {
    id: 'mercenary',
    name: 'Mercenary',
    description: 'A versatile ranged fighter using Ammunition, Freeze/Shatter combos, and Electrocute chains. Relies on mobility and precision strikes.',
    baseHp: 100,
    baseEnergyShield: 0,
    baseSpirit: 100,
    baseEnergy: 3,
    baseAmmo: 8,
    startingDeckIds: [
      'merc_quick_shot', 'merc_quick_shot', 'merc_quick_shot', 'merc_quick_shot',
      'merc_evasive_roll', 'merc_evasive_roll', 'merc_evasive_roll',
      'merc_piercing_bolt', 'merc_piercing_bolt',
      'merc_reload', 'merc_reload',
    ],
    color: '#45b36b',
  },
];

export function getClassDef(id: string): ClassDefinition {
  const def = classes.find((c) => c.id === id);
  if (!def) throw new Error(`Unknown class: ${id}`);
  return def;
}
