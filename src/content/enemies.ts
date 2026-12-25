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
  enemy({ id: 'e1_mire_lurker', act: 1, biome: 'A', tier: 'standard', name: 'Mire Lurker', hp: 26, damage: 7, ailmentThreshold: 22, intentPool: [atk(7), atk(5), guard(5)], rig: 'beast' }),
  enemy({ id: 'e1_bog_thrall', act: 1, biome: 'A', tier: 'standard', name: 'Bog Thrall', hp: 30, damage: 6, armor: 2, ailmentThreshold: 26, intentPool: [atk(6), guard(6), debuff()], rig: 'humanoid' }),
  enemy({ id: 'e1_swamp_hag', act: 1, biome: 'A', tier: 'standard', name: 'Swamp Hag', hp: 22, damage: 5, ailmentThreshold: 18, intentPool: [atk(5), debuff(), afflicter()], rig: 'caster' }),
  enemy({ id: 'e1_bone_crawler', act: 1, biome: 'B', tier: 'standard', name: 'Bone Crawler', hp: 24, damage: 8, ailmentThreshold: 20, intentPool: [atk(8), atk(4), debuff()], rig: 'skeleton' }),
  enemy({ id: 'e1_crypt_warden', act: 1, biome: 'B', tier: 'standard', name: 'Crypt Warden', hp: 32, damage: 5, armor: 3, ailmentThreshold: 28, intentPool: [atk(5), guard(7), atk(6)], rig: 'armored' }),
  enemy({ id: 'e1_grave_wisp', act: 1, biome: 'B', tier: 'standard', name: 'Grave Wisp', hp: 18, damage: 6, esPct: 0, ailmentThreshold: 14, intentPool: [atk(6), debuff(), afflicter()], rig: 'wisp' }),
  // Act 2
  enemy({ id: 'e2_ash_raider', act: 2, biome: 'A', tier: 'standard', name: 'Ash Raider', hp: 40, damage: 11, armor: 2, ailmentThreshold: 32, intentPool: [atk(11), multi(5, 2), guard(8)], rig: 'humanoid' }),
  enemy({ id: 'e2_cinder_hound', act: 2, biome: 'A', tier: 'standard', name: 'Cinder Hound', hp: 34, damage: 12, ailmentThreshold: 26, intentPool: [atk(12), atk(8), buff()], rig: 'beast' }),
  enemy({ id: 'e2_dune_stalker', act: 2, biome: 'A', tier: 'standard', name: 'Dune Stalker', hp: 36, damage: 9, ailmentThreshold: 30, intentPool: [multi(9, 2), atk(9), debuff()], rig: 'assassin' }),
  enemy({ id: 'e2_foundry_drone', act: 2, biome: 'B', tier: 'standard', name: 'Foundry Drone', hp: 44, damage: 8, armor: 5, ailmentThreshold: 38, intentPool: [atk(8), guard(10), slam(10)], rig: 'construct' }),
  enemy({ id: 'e2_drowned_deckhand', act: 2, biome: 'B', tier: 'standard', name: 'Drowned Deckhand', hp: 38, damage: 10, ailmentThreshold: 30, intentPool: [atk(10), afflicter(), atk(6)], rig: 'skeleton' }),
  enemy({ id: 'e2_tide_cultist', act: 2, biome: 'B', tier: 'standard', name: 'Tide Cultist', hp: 30, damage: 9, esPct: 20, ailmentThreshold: 24, intentPool: [atk(9), debuff(), buff()], rig: 'caster' }),
  // Act 3
  enemy({ id: 'e3_vaal_acolyte', act: 3, biome: 'A', tier: 'standard', name: 'Vaal Acolyte', hp: 52, damage: 14, esPct: 20, ailmentThreshold: 40, intentPool: [atk(14), debuff(), afflicter()], rig: 'caster' }),
  enemy({ id: 'e3_sanctum_golem', act: 3, biome: 'A', tier: 'standard', name: 'Sanctum Golem', hp: 66, damage: 11, armor: 6, ailmentThreshold: 52, intentPool: [atk(11), slam(14), guard(12)], rig: 'construct' }),
  enemy({ id: 'e3_blood_ritualist', act: 3, biome: 'A', tier: 'standard', name: 'Blood Ritualist', hp: 46, damage: 13, ailmentThreshold: 34, intentPool: [atk(13), multi(7, 2), buff()], rig: 'humanoid' }),
  enemy({ id: 'e3_spire_shardling', act: 3, biome: 'B', tier: 'standard', name: 'Spire Shardling', hp: 44, damage: 15, ailmentThreshold: 32, intentPool: [atk(15), atk(9), multi(6, 2)], rig: 'wisp' }),
  enemy({ id: 'e3_void_sentinel', act: 3, biome: 'B', tier: 'standard', name: 'Void Sentinel', hp: 58, damage: 12, esPct: 25, ailmentThreshold: 44, intentPool: [atk(12), guard(14), debuff()], rig: 'armored' }),
  enemy({ id: 'e3_fracture_prophet', act: 3, biome: 'B', tier: 'standard', name: 'Fracture Prophet', hp: 48, damage: 11, ailmentThreshold: 36, intentPool: [atk(11), afflicter(), debuff()], rig: 'caster' }),
];

export const ELITE_ENEMIES: EnemyDef[] = [
  enemy({ id: 'el1_bog_butchers', act: 1, biome: 'A', tier: 'elite', name: 'Bog Butchers', hp: 62, damage: 12, armor: 3, ailmentThreshold: 46, intentPool: [atk(12), multi(7, 2), guard(8), slam(15)], rig: 'humanoid' }),
  enemy({ id: 'el1_ossuary_knight', act: 1, biome: 'B', tier: 'elite', name: 'Ossuary Knight', hp: 70, damage: 10, armor: 6, ailmentThreshold: 55, intentPool: [atk(10), guard(14), slam(13)], rig: 'armored' }),
  enemy({ id: 'el1_primeval_titan', act: 1, biome: 'any', tier: 'elite', name: 'Primeval Titan', hp: 78, damage: 11, armor: 4, ailmentThreshold: 60, intentPool: [atk(11), slam(16), buff(), guard(10)], rig: 'giant' }),
  enemy({ id: 'el2_ashen_warlord', act: 2, biome: 'A', tier: 'elite', name: 'Ashen Warlord', hp: 110, damage: 18, armor: 5, ailmentThreshold: 70, intentPool: [atk(18), multi(9, 2), slam(22)], rig: 'giant' }),
  enemy({ id: 'el2_forgemaster_tolin', act: 2, biome: 'B', tier: 'elite', name: 'Forgemaster Tolin', hp: 100, damage: 16, armor: 8, ailmentThreshold: 66, intentPool: [atk(16), guard(18), slam(20)], rig: 'armored' }),
  enemy({ id: 'el2_mother_urbre', act: 2, biome: 'any', tier: 'elite', name: 'Mother Urbre', hp: 92, damage: 15, esPct: 30, ailmentThreshold: 58, intentPool: [atk(15), debuff(), afflicter(), multi(8, 2)], rig: 'caster' }),
  enemy({ id: 'el3_vaal_high_priest', act: 3, biome: 'A', tier: 'elite', name: 'Vaal High Priest', hp: 140, damage: 20, esPct: 30, ailmentThreshold: 84, intentPool: [atk(20), afflicter(), debuff(), multi(10, 2)], rig: 'caster' }),
  enemy({ id: 'el3_shard_queen', act: 3, biome: 'B', tier: 'elite', name: 'Shard Queen', hp: 130, damage: 22, ailmentThreshold: 76, intentPool: [atk(22), multi(11, 2), slam(26)], rig: 'wisp' }),
  enemy({ id: 'el3_null_ascendant', act: 3, biome: 'any', tier: 'elite', name: 'Null Ascendant', hp: 150, damage: 19, armor: 7, esPct: 25, ailmentThreshold: 90, intentPool: [atk(19), slam(24), guard(16), buff()], rig: 'humanoid' }),
];

export const BOSS_ENEMIES: EnemyDef[] = [
  enemy({ id: 'boss1_mirefather', act: 1, biome: 'A', tier: 'boss', name: 'Mirefather Grobb', hp: 150, damage: 16, armor: 4, ailmentThreshold: 100, intentPool: [atk(16), slam(22), multi(8, 3), guard(14)], phase2: true, rig: 'giant' }),
  enemy({ id: 'boss1_ossuary_lich', act: 1, biome: 'B', tier: 'boss', name: 'Ossuary Lich', hp: 140, damage: 15, esPct: 30, ailmentThreshold: 92, intentPool: [atk(15), afflicter(), debuff(), slam(20)], phase2: true, rig: 'caster' }),
  enemy({ id: 'boss2_ash_tyrrus', act: 2, biome: 'A', tier: 'boss', name: 'Ash Tyrant Rykus', hp: 230, damage: 22, armor: 6, ailmentThreshold: 130, intentPool: [atk(22), slam(28), multi(11, 2), buff()], phase2: true, rig: 'giant' }),
  enemy({ id: 'boss2_forged_maw', act: 2, biome: 'B', tier: 'boss', name: 'The Forged Maw', hp: 250, damage: 20, armor: 10, ailmentThreshold: 150, intentPool: [atk(20), slam(30), guard(20), multi(10, 2)], phase2: true, rig: 'construct' }),
  enemy({ id: 'boss3_vaal_atropos', act: 3, biome: 'A', tier: 'boss', name: 'Atropos, Vaal Hive-Mother', hp: 340, damage: 27, armor: 8, esPct: 25, ailmentThreshold: 190, intentPool: [atk(27), slam(34), multi(13, 2), debuff()], phase2: true, rig: 'caster' }),
  enemy({ id: 'boss3_spire_heart', act: 3, biome: 'B', tier: 'boss', name: 'The Shattered Heart', hp: 360, damage: 25, esPct: 30, ailmentThreshold: 200, intentPool: [atk(25), afflicter(), slam(32), multi(12, 3)], phase2: true, rig: 'wisp' }),
];

export const RARE_MODS: RareMod[] = [
  RareModSchema.parse({ id: 'rm_hasted', name: 'Hasted', effect: '+25% damage, +15% ailment threshold', dmgMult: 1.25, hpMult: 1 }),
  RareModSchema.parse({ id: 'rm_mana_siphoner', name: 'Mana Siphoner', effect: 'Afflicts cards with Siphon', hpMult: 1.1, dmgMult: 1 }),
  RareModSchema.parse({ id: 'rm_volatile_core', name: 'Volatile Core', effect: 'Explodes for 8 Fire on death', hpMult: 1 }),
  RareModSchema.parse({ id: 'rm_armored', name: 'Armored', effect: '+8 Armor', hpMult: 1.15, dmgMult: 1 }),
  RareModSchema.parse({ id: 'rm_frostweaver', name: 'Frostweaver', effect: 'Attacks gain extra Cold damage', dmgMult: 1.15, hpMult: 1.1 }),
  RareModSchema.parse({ id: 'rm_soul_eater', name: 'Soul Eater', effect: 'Heals 5 HP on hitting you', hpMult: 1.2, dmgMult: 1.1 }),
  RareModSchema.parse({ id: 'rm_vampiric', name: 'Vampiric', effect: 'Lifesteal: heals 30% of damage dealt', hpMult: 1.15, dmgMult: 1.05 }),
  RareModSchema.parse({ id: 'rm_hexer', name: 'Hexer', effect: 'Starts with a random card Afflicted', hpMult: 1.05, dmgMult: 1 }),
];

export const ALL_ENEMIES = [...STANDARD_ENEMIES, ...ELITE_ENEMIES, ...BOSS_ENEMIES];
export const ENEMY_BY_ID: Record<string, EnemyDef> = Object.fromEntries(ALL_ENEMIES.map((e) => [e.id, e]));
export const RARE_MOD_BY_ID: Record<string, RareMod> = Object.fromEntries(RARE_MODS.map((m) => [m.id, m]));
