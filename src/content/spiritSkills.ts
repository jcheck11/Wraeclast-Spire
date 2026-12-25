import { z } from 'zod';
import { SpiritDefSchema, type SpiritDef } from './schema';

type SpiritInput = z.input<typeof SpiritDefSchema>;

function spirit(input: SpiritInput): SpiritDef {
  const { companion, ...rest } = input;
  const merged = companion
    ? { ...rest, companion: { shots: 1, interceptsHits: false, interceptRatio: 1, applyIgnite: 0, isStationary: false, respawnTimer: 0, ...companion } }
    : rest;
  return SpiritDefSchema.parse(merged as unknown as z.input<typeof SpiritDefSchema>);
}

export const SPIRIT_SKILLS: SpiritDef[] = [
  // Titan
  spirit({ id: 'sp_herald_ash', classId: 'titan', name: 'Herald of Ash', spiritCost: 30, overkillIgnite: true, modifiers: [], text: 'Overkill damage explodes as Ignite.' }),
  spirit({ id: 'sp_scavenged_plating', classId: 'titan', name: 'Scavenged Plating', spiritCost: 30, gainArmorOnStun: 4, modifiers: [], text: 'Gain +4 Armor on Stun/Armor Break.' }),
  spirit({ id: 'sp_time_of_need', classId: 'titan', name: 'Time of Need', spiritCost: 35, healOnTick: 4, tickEveryTurns: 3, modifiers: [], text: 'Heal 4 HP and cure 1 DoT every 3 turns.' }),
  spirit({ id: 'sp_overwhelming_presence', classId: 'titan', name: 'Overwhelming Presence', spiritCost: 40, ailmentThresholdReduction: 20, modifiers: [], text: 'Enemies have -20% Ailment Threshold.' }),
  // Necromancer
  spirit({ id: 'sp_raise_skeletal_guard', classId: 'necromancer', name: 'Raise Skeletal Guard', spiritCost: 40, companion: { hp: 22, damage: 5, respawnTimer: 2 }, modifiers: [], text: '22 HP companion, 5 dmg/turn, 2-turn respawn.' }),
  spirit({ id: 'sp_grim_feast', classId: 'necromancer', name: 'Grim Feast', spiritCost: 35, esOnKill: 6, modifiers: [], text: 'Gain +6 ES on enemy death.' }),
  spirit({ id: 'sp_withering_presence', classId: 'necromancer', name: 'Withering Presence', spiritCost: 35, doomPerTurn: 2, modifiers: [], text: 'Apply 2 Doom to a random enemy every turn.' }),
  spirit({ id: 'sp_blasphemy_enfeeble', classId: 'necromancer', name: 'Blasphemy: Enfeeble', spiritCost: 45, enemiesStartWeak: true, weakTurns: 2, modifiers: [], text: 'Enemies start Weak for 2 turns and deal 12% Less damage.' }),
  // Mercenary
  spirit({ id: 'sp_herald_thunder', classId: 'mercenary', name: 'Herald of Thunder', spiritCost: 30, thunderOnKill: 6, modifiers: [], text: 'Kills/Electrocutes strike a random enemy for 6 Lightning.' }),
  spirit({ id: 'sp_wind_dancer', classId: 'mercenary', name: 'Wind Dancer', spiritCost: 35, evadeEveryTurns: 2, retaliate: 6, modifiers: [], text: 'Gain 1 Evasion Charge every 2 turns; retaliate 6 damage when evading.' }),
  spirit({ id: 'sp_combat_frenzy', classId: 'mercenary', name: 'Combat Frenzy', spiritCost: 30, ammoOnFreeze: true, modifiers: [], text: 'Freezing/Electrocuting restores 1 Ammo.' }),
  spirit({ id: 'sp_ballista_totem', classId: 'mercenary', name: 'Ballista Totem', spiritCost: 45, companion: { hp: 16, damage: 3, shots: 2, isStationary: true }, modifiers: [], text: '16 HP stationary companion firing 2x3 Projectile damage at end of turn.' }),
];

export const CLASS_SPIRIT_SKILLS: Record<string, SpiritDef[]> = {
  titan: SPIRIT_SKILLS.filter((s) => s.classId === 'titan'),
  necromancer: SPIRIT_SKILLS.filter((s) => s.classId === 'necromancer'),
  mercenary: SPIRIT_SKILLS.filter((s) => s.classId === 'mercenary'),
};
