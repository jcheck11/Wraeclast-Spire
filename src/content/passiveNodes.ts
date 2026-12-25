import { PassiveNodeSchema, type PassiveNode } from './schema';
import { mod } from './cards/helpers';

// Deterministic radial passive tree: 3 Origins + 51 Minors + 24 Notables + 6 Keystones = 84 nodes.
// Inner ring (12 minors, r140) forms a closed loop so all sectors interconnect.

interface NodeSeed {
  id: string;
  name: string;
  kind: 'origin' | 'minor' | 'notable' | 'keystone';
  sector: 'titan' | 'mercenary' | 'necromancer' | 'shared';
  radius: number;
  angle: number;
  text: string;
  modifiers: PassiveNode['modifiers'];
  connectAngles?: number[];
}

function minor(id: string, name: string, sector: NodeSeed['sector'], radius: number, angle: number, stat: string, value: number, text: string): NodeSeed {
  return { id, name, kind: 'minor', sector, radius, angle, text, modifiers: [mod(id + '_m', id, stat, 'flat', value)] };
}

function notable(id: string, name: string, sector: NodeSeed['sector'], radius: number, angle: number, mods: PassiveNode['modifiers'], text: string): NodeSeed {
  return { id, name, kind: 'notable', sector, radius, angle, text, modifiers: mods };
}

const seeds: NodeSeed[] = [];

// 3 Origins at r110
seeds.push({ id: 'o_titan', name: 'Titan Origin', kind: 'origin', sector: 'titan', radius: 110, angle: 210, text: 'Titan: raw Strength.', modifiers: [mod('o_titan_hp', 'o_titan', 'max_hp', 'flat', 8)] });
seeds.push({ id: 'o_mercenary', name: 'Mercenary Origin', kind: 'origin', sector: 'mercenary', radius: 110, angle: 330, text: 'Mercenary: cunning Dexterity.', modifiers: [mod('o_merc_dmg', 'o_mercenary', 'damage', 'increased', 5)] });
seeds.push({ id: 'o_necromancer', name: 'Necromancer Origin', kind: 'origin', sector: 'necromancer', radius: 110, angle: 90, text: 'Necromancer: forbidden Intelligence.', modifiers: [mod('o_necro_es', 'o_necromancer', 'max_es', 'flat', 4)] });

// Inner ring: 12 minors at r140 every 30 degrees, starting at 0.
const innerStats: [string, string, number][] = [
  ['inner_hp', 'max_hp', 3], ['inner_dmg', 'damage', 3], ['inner_es', 'max_es', 2], ['inner_guard', 'guard_gain', 2],
  ['inner_hp2', 'max_hp', 3], ['inner_dmg2', 'damage', 3], ['inner_es2', 'max_es', 2], ['inner_guard2', 'guard_gain', 2],
  ['inner_hp3', 'max_hp', 3], ['inner_dmg3', 'damage', 3], ['inner_es3', 'max_es', 2], ['inner_guard3', 'guard_gain', 2],
];
for (let i = 0; i < 12; i++) {
  const angle = i * 30;
  const [statName, stat, value] = innerStats[i];
  const sector = angle >= 30 && angle < 150 ? 'necromancer' : angle >= 150 && angle < 270 ? 'titan' : 'mercenary';
  seeds.push(minor(`n_inner_${i}`, `Inner ${statName.replace(/2|3$/, '')}`, sector, 140, angle, stat, value, `+${value} ${stat}`));
}

// Mid ring: r240, 30 nodes (18 minor + 12 notable) at every 12 degrees.
// Cluster themes by angle range: [0-72) Merc Freeze/Ammo, [72-144) Necro ES/Doom,
// [144-216) Titan Slam/Armor, [216-288) Titan Bleed/Life, [288-336) Merc Lightning, rest shared.
const midThemes: { stat: string; value: number }[] = [];
for (let i = 0; i < 30; i++) {
  const angle = i * 12;
  if (angle < 72) midThemes.push({ stat: i % 5 === 2 ? 'freeze_buildup' : 'damage', value: 3 });
  else if (angle < 144) midThemes.push({ stat: i % 5 === 2 ? 'max_es' : 'damage', value: 3 });
  else if (angle < 216) midThemes.push({ stat: i % 5 === 2 ? 'armor' : 'damage', value: 3 });
  else if (angle < 288) midThemes.push({ stat: i % 5 === 2 ? 'max_hp' : 'damage', value: 3 });
  else midThemes.push({ stat: i % 5 === 2 ? 'electrocute_buildup' : 'damage', value: 3 });
}
const midNotables: Record<number, NodeSeed> = {};
const notableDefs: [number, string, NodeSeed['sector'], PassiveNode['modifiers'], string][] = [
  [24, 'Arctic Reach', 'mercenary', [mod('nt_arctic', 'nt_arctic', 'freeze_buildup', 'increased', 25)], '+25% increased Freeze Buildup'],
  [36, 'Cold Calculus', 'mercenary', [mod('nt_coldcalc', 'nt_coldcalc', 'damage', 'increased', 15, { requiredTags: ['Cold'] })], '+15% increased Cold damage'],
  [84, 'Essence Font', 'necromancer', [mod('nt_essence', 'nt_essence', 'max_es', 'flat', 8)], '+8 Max Energy Shield'],
  [96, 'Doom Herald', 'necromancer', [mod('nt_doomherald', 'nt_doomherald', 'doom_gain', 'increased', 30)], '+30% increased Doom application'],
  [156, 'Seismic Force', 'titan', [mod('nt_seismic', 'nt_seismic', 'damage', 'increased', 20, { requiredTags: ['Slam'] })], '+20% increased Slam damage'],
  [168, 'Iron Bastion', 'titan', [mod('nt_bastion', 'nt_bastion', 'armor', 'flat', 5)], '+5 Armor'],
  [216, 'Crimson Feast', 'titan', [mod('nt_crimson', 'nt_crimson', 'heal_on_kill', 'flat', 1)], 'Kills heal 1 HP'],
  [228, 'Gore Spring', 'titan', [mod('nt_gore', 'nt_gore', 'bleed_damage', 'increased', 30)], '+30% increased Bleed damage'],
  [300, 'Storm Conduit', 'mercenary', [mod('nt_storm', 'nt_storm', 'electrocute_buildup', 'increased', 25)], '+25% increased Electrocute Buildup'],
  [312, 'Live Ammo', 'mercenary', [mod('nt_liveammo', 'nt_liveammo', 'max_ammo', 'flat', 1)], '+1 Max Ammo'],
  [48, 'Rime Sorcery', 'necromancer', [mod('nt_rime', 'nt_rime', 'damage', 'increased', 15, { requiredTags: ['Spell'] })], '+15% increased Spell damage'],
  [276, 'Volley Discipline', 'mercenary', [mod('nt_volley', 'nt_volley', 'damage', 'increased', 15, { requiredTags: ['Projectile'] })], '+15% increased Projectile damage'],
];
for (const [angle, name, sector, mods, text] of notableDefs) {
  midNotables[angle] = notable(`nt_mid_${angle}`, name, sector, 240, angle, mods, text);
}
let midMinorCount = 0;
for (let i = 0; i < 30; i++) {
  const angle = i * 12;
  if (midNotables[angle]) { seeds.push(midNotables[angle]); continue; }
  const theme = midThemes[i];
  const sector = angle >= 72 && angle < 144 ? 'necromancer' : angle >= 144 && angle < 288 ? 'titan' : angle >= 288 || angle < 72 ? 'mercenary' : 'shared';
  seeds.push(minor(`n_mid_${i}`, `Mid Training ${++midMinorCount}`, sector, 240, angle, theme.stat, theme.value, `+${theme.value} ${theme.stat}`));
}

// Outer ring: r350, 33 nodes (21 minor + 12 notable), notables keyed by index.
const outerNotableByIndex: Record<number, [string, NodeSeed['sector'], PassiveNode['modifiers'], string]> = {
  2: ['Heart of Combustion', 'shared', [mod('nt_combustion', 'nt_combustion', 'damage', 'increased', 20, { requiredTags: ['Fire'] })], '+20% increased Fire damage'],
  5: ['Storm Arrowhead', 'shared', [mod('nt_stormarrow', 'nt_stormarrow', 'damage', 'increased', 20, { requiredTags: ['Lightning'] })], '+20% increased Lightning damage'],
  8: ['Astral Bulwark', 'shared', [mod('nt_astral', 'nt_astral', 'max_es_pct', 'increased', 15)], '+15% increased Max Energy Shield'],
  11: ['Miasma Weaver', 'shared', [mod('nt_miasma', 'nt_miasma', 'poison_damage', 'increased', 35)], '+35% increased Poison damage'],
  13: ['Deep Winter', 'shared', [mod('nt_deepwinter', 'nt_deepwinter', 'damage', 'increased', 20, { requiredTags: ['Cold'] })], '+20% increased Cold damage'],
  16: ['Blood Runner', 'shared', [mod('nt_bloodrunner', 'nt_bloodrunner', 'damage', 'increased', 15), mod('nt_bloodrunner_hp', 'nt_bloodrunner', 'max_hp', 'flat', 10)], '+15% increased damage, +10 Max HP'],
  18: ['Grave Colossus', 'shared', [mod('nt_gravecolossus', 'nt_gravecolossus', 'max_hp_pct', 'increased', 12)], '+12% increased Max HP'],
  21: ['Unbreakable', 'shared', [mod('nt_unbreakable', 'nt_unbreakable', 'armor', 'increased', 25)], '+25% increased Armor'],
  24: ['Minion Lords', 'shared', [mod('nt_minionlords', 'nt_minionlords', 'companion_damage', 'increased', 30)], '+30% Companion damage'],
  26: ['Shattershot', 'shared', [mod('nt_shattershot', 'nt_shattershot', 'crit_chance', 'flat', 5)], '+5% Crit Chance'],
  29: ['Ghost Steps', 'shared', [mod('nt_ghoststeps', 'nt_ghoststeps', 'guard_gain', 'increased', 20)], '+20% increased Guard gain'],
  31: ['Arcane Focus', 'shared', [mod('nt_arcfocus', 'nt_arcfocus', 'energy', 'flat', 1)], '+1 Max Energy'],
};
let outerMinorCount = 0;
for (let i = 0; i < 33; i++) {
  const angle = Math.round((i * 360) / 33);
  if (outerNotableByIndex[i]) {
    const [name, sector, mods, text] = outerNotableByIndex[i];
    seeds.push(notable(`nt_out_${angle}`, name, sector, 350, angle, mods, text));
    continue;
  }
  const sector = angle >= 60 && angle < 120 ? 'necromancer' : angle >= 150 && angle < 270 ? 'titan' : 'mercenary';
  seeds.push(minor(`n_out_${i}`, `Outer Training ${++outerMinorCount}`, sector, 350, angle, 'damage', 4, '+4% increased damage'));
}

// Keystone rim at r440, 6 keystones at 30/90/150/210/270/330.
const keystoneDefs: [number, string, PassiveNode['modifiers'], string][] = [
  [90, 'Chaos Inoculation', [mod('ks_ci', 'ks_ci', 'max_hp_override', 'override', 1), mod('ks_ci_es', 'ks_ci', 'max_es_pct', 'more', 100)], 'Max HP = 1; immune to Chaos/Poison; +100% More ES, regenerating every turn.'],
  [210, 'Blood Magic', [mod('ks_bm_hp', 'ks_bm', 'max_hp_pct', 'increased', 35)], 'Remove Energy; cards cost 3 HP per Energy; +35% Max HP and heal 2 HP on Attack hit.'],
  [150, 'Resolute Technique', [mod('ks_rt', 'ks_rt', 'crit_chance_override', 'override', 0), mod('ks_rt_dmg', 'ks_rt', 'damage', 'more', 20)], 'Never Crit; Attacks ignore Evasion and deal +20% More damage.'],
  [30, 'Eldritch Battery', [mod('ks_eb', 'ks_eb', 'energy_per_es', 'flat', 1)], 'Convert ES into +1 Max Energy per 25 Max ES (min +1); Guard absorbs before HP.'],
  [270, 'Minion Instability', [mod('ks_mi', 'ks_mi', 'minion_explode', 'flat', 50)], 'Companions below 25% HP explode for 50% Max HP as Fire AoE.'],
  [330, 'Acrobatics', [mod('ks_acro_guard', 'ks_acro', 'guard_gain', 'more', -50)], '-50% Guard from cards; Dodge Roll costs 0 Energy and fully evades AoE Slams.'],
];
for (const [angle, name, mods, text] of keystoneDefs) {
  seeds.push({ id: `ks_${angle}`, name, kind: 'keystone', sector: 'shared', radius: 440, angle, text, modifiers: mods });
}

function nearestSeeds(target: NodeSeed, pool: NodeSeed[], count: number): NodeSeed[] {
  const angDiff = (a: number, b: number) => {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  };
  return [...pool]
    .filter((s) => s.radius < target.radius)
    .sort((a, b) => angDiff(a.angle, target.angle) - angDiff(b.angle, target.angle))
    .slice(0, count);
}

const nodes: PassiveNode[] = seeds.map((s) => {
  const inner: string[] = [];
  if (s.kind === 'origin') {
    inner.push(...nearestSeeds(s, seeds.filter((x) => x.radius === 140), 2).map((x) => x.id));
  } else if (s.radius === 140) {
    const idx = seeds.findIndex((x) => x.id === s.id);
    inner.push(seeds[(((idx - 3) + 11) % 12) + 3].id, seeds[(((idx - 3) + 1) % 12) + 3].id);
    inner.push(...nearestSeeds(s, seeds.filter((x) => x.radius === 110), 1).map((x) => x.id));
  } else if (s.radius === 240) {
    inner.push(...nearestSeeds(s, seeds.filter((x) => x.radius === 140), 2).map((x) => x.id));
  } else if (s.radius === 350) {
    inner.push(...nearestSeeds(s, seeds.filter((x) => x.radius === 240), 2).map((x) => x.id));
  } else {
    inner.push(...nearestSeeds(s, seeds.filter((x) => x.radius === 350), 2).map((x) => x.id));
  }
  return PassiveNodeSchema.parse({
    id: s.id, name: s.name, kind: s.kind, sector: s.sector, radius: s.radius, angle: s.angle,
    text: s.text, modifiers: s.modifiers, connections: inner,
  });
});

export const PASSIVE_NODES: PassiveNode[] = nodes;
export const PASSIVE_NODE_BY_ID: Record<string, PassiveNode> = Object.fromEntries(nodes.map((n) => [n.id, n]));
export const ORIGIN_IDS: Record<string, string> = {
  titan: 'o_titan',
  mercenary: 'o_mercenary',
  necromancer: 'o_necromancer',
};
