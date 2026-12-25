import type { SpiritDefinition } from './definitions';

export const spiritSkills: SpiritDefinition[] = [
  // Titan (4)
  { id: 'spirit_herald_ash', name: 'Herald of Ash', classId: 'titan', spiritCost: 30, description: 'Overkill damage explodes as Ignite, dealing 50% of overkill as Fire damage to all enemies.', tags: ['Spirit', 'Fire'], modifiers: [], onKillEffect: 'explode_ignite' },
  { id: 'spirit_scavenged_plating', name: 'Scavenged Plating', classId: 'titan', spiritCost: 30, description: 'Gain +4 Armor whenever you Stun an enemy or break their Armor.', tags: ['Spirit', 'Guard'], modifiers: [{ id: 'scav_plating', source: 'spirit', stat: 'armor_on_stun', op: 'flat', value: 4 }], auraEffect: 'armor_on_stun' },
  { id: 'spirit_time_of_need', name: 'Time of Need', classId: 'titan', spiritCost: 35, description: 'Every 3 turns, heal 4 HP and cure 1 DoT.', tags: ['Spirit'], modifiers: [], onTurnEffect: 'heal_cure' },
  { id: 'spirit_overwhelming_presence', name: 'Overwhelming Presence', classId: 'titan', spiritCost: 40, description: 'Enemies have -20% Ailment Threshold.', tags: ['Spirit', 'Curse'], modifiers: [], auraEffect: 'ailment_threshold_debuff' },

  // Necromancer (4)
  { id: 'spirit_raise_skeletal', name: 'Raise Skeletal Guard', classId: 'necromancer', spiritCost: 40, description: 'Summon a 22 HP companion that attacks for 5 damage each turn. Respawns after 2 turns.', tags: ['Spirit', 'Minion'], modifiers: [], companionDef: { name: 'Skeletal Guard', maxHp: 22, damage: 5, interceptsHits: false, interceptPct: 0, respawnTurns: 2, isStationary: false, attackDamage: 5, attackHits: 1, attackDamageType: 'Physical' } },
  { id: 'spirit_grim_feast', name: 'Grim Feast', classId: 'necromancer', spiritCost: 35, description: 'Gain +6 Energy Shield whenever an enemy dies.', tags: ['Spirit'], modifiers: [], onKillEffect: 'grim_feast' },
  { id: 'spirit_withering_presence', name: 'Withering Presence', classId: 'necromancer', spiritCost: 35, description: 'Apply 2 Doom to a random enemy every turn.', tags: ['Spirit', 'Curse', 'Chaos'], modifiers: [], onTurnEffect: 'apply_doom' },
  { id: 'spirit_blasphemy_enfeeble', name: 'Blasphemy: Enfeeble', classId: 'necromancer', spiritCost: 45, description: 'All enemies start combat Weak for 2 turns and deal 12% Less damage.', tags: ['Spirit', 'Curse'], modifiers: [], onTurnEffect: 'enfeeble', auraEffect: 'less_damage' },

  // Mercenary (4)
  { id: 'spirit_herald_thunder', name: 'Herald of Thunder', classId: 'mercenary', spiritCost: 30, description: 'On kill or Electrocute, strike a random enemy for 6 Lightning damage.', tags: ['Spirit', 'Lightning'], modifiers: [], onKillEffect: 'herald_thunder' },
  { id: 'spirit_wind_dancer', name: 'Wind Dancer', classId: 'mercenary', spiritCost: 35, description: 'Gain 1 Evasion Charge every 2 turns. Retaliate for 6 damage when evading.', tags: ['Spirit', 'Movement'], modifiers: [], onTurnEffect: 'evasion_charge' },
  { id: 'spirit_combat_frenzy', name: 'Combat Frenzy', classId: 'mercenary', spiritCost: 30, description: 'Freezing or Electrocuting an enemy restores 1 Ammo.', tags: ['Spirit', 'Ammo'], modifiers: [], onTurnEffect: 'restore_ammo' },
  { id: 'spirit_ballista_totem', name: 'Ballista Totem', classId: 'mercenary', spiritCost: 45, description: 'Summon a 16 HP stationary totem that fires 2x3 Projectile damage at end of turn.', tags: ['Spirit', 'Minion', 'Projectile'], modifiers: [], companionDef: { name: 'Ballista Totem', maxHp: 16, damage: 3, interceptsHits: false, interceptPct: 0, respawnTurns: 0, isStationary: true, attackDamage: 3, attackHits: 2, attackDamageType: 'Physical' }, onTurnEffect: 'ballista_fire' },
];

export function getSpiritDef(id: string): SpiritDefinition {
  const def = spiritSkills.find((s) => s.id === id);
  if (!def) throw new Error(`Unknown spirit: ${id}`);
  return def;
}

export function getSpiritsByClass(classId: string): SpiritDefinition[] {
  return spiritSkills.filter((s) => s.classId === classId);
}
