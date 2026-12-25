import { z } from 'zod';
import { EnemyDefSchema, RareModSchema, type EnemyDef, type RareMod } from './schema';

type EnemyInput = z.input<typeof EnemyDefSchema>;

function enemy(input: EnemyInput): EnemyDef {
  return EnemyDefSchema.parse({ armor: 0, esPct: 0, phase2: false, ...input });
}

const atk = (damage: number) => ({ kind: 'attack' as const, damage, times: 1, guard: 0, telegraphTurns: 0 });
const multi = (damage: number, times: number) => ({ kind: 'multi_attack' as const, damage, times, guard: 0, telegraphTurns: 0 });
const slam = (damage: number) => ({ kind: 'slam_aoe' as const, damage, times: 1, guard: 0, telegraphTurns: 1 });
const guard = (g: number) => ({ kind: 'guard' as const, damage: 0, times: 1, guard: g, telegraphTurns: 0 });
const buff = () => ({ kind: 'buff' as const, damage: 0, times: 1, guard: 0, telegraphTurns: 0 });
const debuff = () => ({ kind: 'debuff' as const, damage: 0, times: 1, guard: 0, telegraphTurns: 0 });
const afflicter = () => ({ kind: 'afflict_card' as const, damage: 5, times: 1, guard: 0, telegraphTurns: 0 });

export const STANDARD_ENEMIES: EnemyDef[] = [
  // Act 1
  enemy({ id: 'e1_mire_lurker', act: 1, biome: 'A', tier: 'standard', name: 'Mire Lurker', hp: 45, damage: 7, ailmentThreshold: 22, intentPool: [atk(13), atk(8), guard(5)], rig: 'beast' }),
  enemy({ id: 'e1_bog_thrall', act: 1, biome: 'A', tier: 'standard', name: 'Bog Thrall', hp: 53, damage: 6, armor: 2, ailmentThreshold: 26, intentPool: [atk(10), guard(6), debuff()], rig: 'humanoid' }),
  enemy({ id: 'e1_swamp_hag', act: 1, biome: 'A', tier: 'standard', name: 'Swamp Hag', hp: 38, damage: 5, ailmentThreshold: 18, intentPool: [atk(8), debuff(), afflicter()], rig: 'caster' }),
  enemy({ id: 'e1_bone_crawler', act: 1, biome: 'B', tier: 'standard', name: 'Bone Crawler', hp: 42, damage: 8, ailmentThreshold: 20, intentPool: [atk(14), atk(7), debuff()], rig: 'skeleton' }),
  enemy({ id: 'e1_crypt_warden', act: 1, biome: 'B', tier: 'standard', name: 'Crypt Warden', hp: 55, damage: 5, armor: 3, ailmentThreshold: 28, intentPool: [atk(8), guard(7), atk(10)], rig: 'armored' }),
  enemy({ id: 'e1_grave_wisp', act: 1, biome: 'B', tier: 'standard', name: 'Grave Wisp', hp: 31, damage: 6, esPct: 0, ailmentThreshold: 14, intentPool: [atk(10), debuff(), afflicter()], rig: 'wisp' }),
  // Act 2
  enemy({ id: 'e2_ash_raider', act: 2, biome: 'A', tier: 'standard', name: 'Ash Raider', hp: 61, damage: 8, armor: 2, ailmentThreshold: 32, intentPool: [atk(31), multi(12, 2), guard(8)], rig: 'humanoid' }),
  enemy({ id: 'e2_cinder_hound', act: 2, biome: 'A', tier: 'standard', name: 'Cinder Hound', hp: 55, damage: 9, ailmentThreshold: 26, intentPool: [atk(34), atk(22), buff()], rig: 'beast' }),
  enemy({ id: 'e2_dune_stalker', act: 2, biome: 'A', tier: 'standard', name: 'Dune Stalker', hp: 56, damage: 7, ailmentThreshold: 30, intentPool: [multi(25, 2), atk(25), debuff()], rig: 'assassin' }),
  enemy({ id: 'e2_foundry_drone', act: 2, biome: 'B', tier: 'standard', name: 'Foundry Drone', hp: 67, damage: 6, armor: 5, ailmentThreshold: 38, intentPool: [atk(22), guard(10), slam(26)], rig: 'construct' }),
  enemy({ id: 'e2_drowned_deckhand', act: 2, biome: 'B', tier: 'standard', name: 'Drowned Deckhand', hp: 59, damage: 8, ailmentThreshold: 30, intentPool: [atk(26), afflicter(), atk(15)], rig: 'skeleton' }),
  enemy({ id: 'e2_tide_cultist', act: 2, biome: 'B', tier: 'standard', name: 'Tide Cultist', hp: 50, damage: 7, esPct: 20, ailmentThreshold: 24, intentPool: [atk(25), debuff(), buff()], rig: 'caster' }),
  // Act 3
  enemy({ id: 'e3_vaal_acolyte', act: 3, biome: 'A', tier: 'standard', name: 'Vaal Acolyte', hp: 72, damage: 10, esPct: 20, ailmentThreshold: 40, intentPool: [atk(37), debuff(), afflicter()], rig: 'caster' }),
  enemy({ id: 'e3_sanctum_golem', act: 3, biome: 'A', tier: 'standard', name: 'Sanctum Golem', hp: 87, damage: 8, armor: 6, ailmentThreshold: 52, intentPool: [atk(31), slam(37), guard(12)], rig: 'construct' }),
  enemy({ id: 'e3_blood_ritualist', act: 3, biome: 'A', tier: 'standard', name: 'Blood Ritualist', hp: 70, damage: 9, ailmentThreshold: 34, intentPool: [atk(34), multi(21, 2), buff()], rig: 'humanoid' }),
  enemy({ id: 'e3_spire_shardling', act: 3, biome: 'B', tier: 'standard', name: 'Spire Shardling', hp: 67, damage: 10, ailmentThreshold: 32, intentPool: [atk(40), atk(25), multi(15, 2)], rig: 'wisp' }),
  enemy({ id: 'e3_void_sentinel', act: 3, biome: 'B', tier: 'standard', name: 'Void Sentinel', hp: 78, damage: 9, esPct: 25, ailmentThreshold: 44, intentPool: [atk(34), guard(14), debuff()], rig: 'armored' }),
  enemy({ id: 'e3_fracture_prophet', act: 3, biome: 'B', tier: 'standard', name: 'Fracture Prophet', hp: 68, damage: 8, ailmentThreshold: 36, intentPool: [atk(31), afflicter(), debuff()], rig: 'caster' }),
];

export const ELITE_ENEMIES: EnemyDef[] = [
  enemy({ id: 'el1_bog_butchers', act: 1, biome: 'A', tier: 'elite', name: 'Bog Butchers', hp: 80, damage: 10, armor: 3, ailmentThreshold: 46, intentPool: [atk(21), multi(13, 2), guard(8), slam(25)], rig: 'humanoid' }),
  enemy({ id: 'el1_ossuary_knight', act: 1, biome: 'B', tier: 'elite', name: 'Ossuary Knight', hp: 87, damage: 8, armor: 6, ailmentThreshold: 55, intentPool: [atk(17), guard(14), slam(22)], rig: 'armored' }),
  enemy({ id: 'el1_primeval_titan', act: 1, biome: 'any', tier: 'elite', name: 'Primeval Titan', hp: 95, damage: 9, armor: 4, ailmentThreshold: 60, intentPool: [atk(19), slam(28), buff(), guard(10)], rig: 'giant' }),
  enemy({ id: 'el2_ashen_warlord', act: 2, biome: 'A', tier: 'elite', name: 'Ashen Warlord', hp: 153, damage: 12, armor: 5, ailmentThreshold: 70, intentPool: [atk(40), multi(22, 2), slam(53)], rig: 'giant' }),
  enemy({ id: 'el2_forgemaster_tolin', act: 2, biome: 'B', tier: 'elite', name: 'Forgemaster Tolin', hp: 145, damage: 11, armor: 8, ailmentThreshold: 66, intentPool: [atk(44), guard(18), slam(54)], rig: 'armored' }),
  enemy({ id: 'el2_mother_urbre', act: 2, biome: 'any', tier: 'elite', name: 'Mother Urbre', hp: 135, damage: 11, esPct: 30, ailmentThreshold: 58, intentPool: [atk(40), debuff(), afflicter(), multi(22, 2)], rig: 'caster' }),
  enemy({ id: 'el3_vaal_high_priest', act: 3, biome: 'A', tier: 'elite', name: 'Vaal High Priest', hp: 171, damage: 12, esPct: 30, ailmentThreshold: 84, intentPool: [atk(54), afflicter(), debuff(), multi(26, 2)], rig: 'caster' }),
  enemy({ id: 'el3_shard_queen', act: 3, biome: 'B', tier: 'elite', name: 'Shard Queen', hp: 161, damage: 13, ailmentThreshold: 76, intentPool: [atk(60), multi(31, 2), slam(71)], rig: 'wisp' }),
  enemy({ id: 'el3_null_ascendant', act: 3, biome: 'any', tier: 'elite', name: 'Null Ascendant', hp: 184, damage: 12, armor: 7, esPct: 25, ailmentThreshold: 90, intentPool: [atk(53), slam(67), guard(16), buff()], rig: 'humanoid' }),
];

export const BOSS_ENEMIES: EnemyDef[] = [
  enemy({ id: 'boss1_mirefather', act: 1, biome: 'A', tier: 'boss', name: 'Mirefather Grobb', hp: 143, damage: 11, armor: 4, ailmentThreshold: 100, intentPool: [atk(19), slam(25), multi(10, 3), guard(6)], phase2: true, rig: 'giant' }),
  enemy({ id: 'boss1_ossuary_lich', act: 1, biome: 'B', tier: 'boss', name: 'Ossuary Lich', hp: 136, damage: 10, esPct: 30, ailmentThreshold: 92, intentPool: [atk(17), afflicter(), debuff(), slam(24)], phase2: true, rig: 'caster' }),
  enemy({ id: 'boss2_ash_tyrrus', act: 2, biome: 'A', tier: 'boss', name: 'Ash Tyrant Rykus', hp: 158, damage: 10, armor: 6, ailmentThreshold: 130, intentPool: [atk(40), slam(58), multi(22, 2), buff()], phase2: true, rig: 'giant' }),
  enemy({ id: 'boss2_forged_maw', act: 2, biome: 'B', tier: 'boss', name: 'The Forged Maw', hp: 165, damage: 9, armor: 10, ailmentThreshold: 150, intentPool: [atk(25), slam(40), guard(8), multi(15, 2)], phase2: true, rig: 'construct' }),
  enemy({ id: 'boss3_vaal_atropos', act: 3, biome: 'A', tier: 'boss', name: 'Atropos, Vaal Hive-Mother', hp: 191, damage: 11, armor: 8, esPct: 25, ailmentThreshold: 190, intentPool: [atk(31), slam(44), multi(15, 2), debuff()], phase2: true, rig: 'caster' }),
  enemy({ id: 'boss3_spire_heart', act: 3, biome: 'B', tier: 'boss', name: 'The Shattered Heart', hp: 202, damage: 10, esPct: 30, ailmentThreshold: 200, intentPool: [atk(26), afflicter(), slam(40), multi(12, 3)], phase2: true, rig: 'wisp' }),
];

export const RARE_MODS: RareMod[] = [
  RareModSchema.parse({ id: 'rm_hasted', name: 'Hasted', effect: '+25% damage, +15% ailment threshold', dmgMult: 1.25, hpMult: 1 }),
  RareModSchema.parse({ id: 'rm_mana_siphoner', name: 'Mana Siphoner', effect: 'Afflicts cards with Siphon', hpMult: 1.1, dmgMult: 1 }),
  RareModSchema.parse({ id: 'rm_volatile_core', name: 'Volatile Core', effect: 'Explodes for 8 Fire on death', hpMult: 1 }),
  RareModSchema.parse({ id: 'rm_armored', name: 'Armored', effect: '+8 Armor', hpMult: 1.15, dmgMult: 1 }),
  RareModSchema.parse({ id: 'rm_frostweaver', name: 'Frostweaver', effect: 'Attacks gain extra Cold damage', dmgMult: 1.15, hpMult: 1.1 }),
  RareModSchema.parse({ id: 'rm_soul_eater', name: 'Soul Eater', effect: 'Heals 2 HP on hitting you', hpMult: 1.15, dmgMult: 1.05 }),
  RareModSchema.parse({ id: 'rm_vampiric', name: 'Vampiric', effect: 'Lifesteal: heals 30% of damage dealt', hpMult: 1.15, dmgMult: 1.05 }),
  RareModSchema.parse({ id: 'rm_hexer', name: 'Hexer', effect: 'Starts with a random card Afflicted', hpMult: 1.05, dmgMult: 1 }),
];

export const ALL_ENEMIES = [...STANDARD_ENEMIES, ...ELITE_ENEMIES, ...BOSS_ENEMIES];
export const ENEMY_BY_ID: Record<string, EnemyDef> = Object.fromEntries(ALL_ENEMIES.map((e) => [e.id, e]));
export const RARE_MOD_BY_ID: Record<string, RareMod> = Object.fromEntries(RARE_MODS.map((m) => [m.id, m]));
