import { card } from './helpers';

// Necromancer: 12 Common (incl. starters), 12 Uncommon, 6 Rare.
// Archetypes: Companion (Minion) and Doom/Energy Shield.

const commons = [
  card({ id: 'n_bone_spike', classId: 'necromancer', name: 'Bone Spike', rarity: 'Normal', cost: 1, tags: ['Spell', 'Projectile', 'Physical'], damageType: 'Physical', damage: 5, sockets: 2, text: 'Deal 5 Physical damage.' }),
  card({ id: 'n_soul_lance', classId: 'necromancer', name: 'Soul Lance', rarity: 'Normal', cost: 1, tags: ['Spell', 'Projectile', 'Chaos'], damageType: 'Chaos', damage: 6, text: 'Deal 6 Chaos damage.' }),
  card({ id: 'n_dark_pact', classId: 'necromancer', name: 'Dark Pact', rarity: 'Normal', cost: 1, tags: ['Curse', 'Chaos'], applyDoom: 2, text: 'Apply 2 Doom.' }),
  card({ id: 'n_essence_ward', classId: 'necromancer', name: 'Essence Ward', rarity: 'Normal', cost: 1, tags: ['Guard'], guard: 5, text: 'Gain 5 Guard and 4 Energy Shield.' }),
  card({ id: 'n_grave_chill', classId: 'necromancer', name: 'Grave Chill', rarity: 'Normal', cost: 1, tags: ['Spell', 'Cold'], damageType: 'Cold', damage: 4, targets: 'all', text: 'Deal 4 Cold damage to all enemies.' }),
  card({ id: 'n_doom_touch', classId: 'necromancer', name: 'Doom Touch', rarity: 'Normal', cost: 1, tags: ['Spell', 'Chaos'], damageType: 'Chaos', damage: 3, applyDoom: 1, text: 'Deal 3 Chaos damage. Apply 1 Doom.' }),
  card({ id: 'n_command_undead', classId: 'necromancer', name: 'Command Undead', rarity: 'Normal', cost: 1, tags: ['Minion'], sockets: 2, text: 'Your Companion attacks for 150% damage this turn.' }),
  card({ id: 'n_unholy_mend', classId: 'necromancer', name: 'Unholy Mend', rarity: 'Normal', cost: 0, tags: [], heal: 4, exhausts: true, text: 'Heal 4 HP. Exhaust.' }),
  card({ id: 'n_hollow_guard', classId: 'necromancer', name: 'Hollow Guard', rarity: 'Normal', cost: 1, tags: ['Guard'], guard: 7, text: 'Gain 7 Guard.' }),
  card({ id: 'n_wither', classId: 'necromancer', name: 'Wither', rarity: 'Normal', cost: 1, tags: ['Curse'], vuln: 1, text: 'Apply 1 Vulnerable.' }),
  card({ id: 'n_pestilence', classId: 'necromancer', name: 'Pestilence', rarity: 'Normal', cost: 1, tags: ['Spell', 'Chaos'], damageType: 'Chaos', damage: 3, sockets: 2, text: 'Deal 3 Chaos damage and apply 3 Poison.' }),
  card({ id: 'n_soul_tap', classId: 'necromancer', name: 'Soul Tap', rarity: 'Normal', cost: 0, tags: [], draw: 2, text: 'Draw 2 cards.' }),
];

const uncommons = [
  card({ id: 'n_soulrend', classId: 'necromancer', name: 'Soulrend', rarity: 'Uncommon', cost: 2, tags: ['Spell', 'Chaos'], damageType: 'Chaos', damage: 9, sockets: 2, text: 'Deal 9 Chaos damage. Apply 2 Doom.' }),
  card({ id: 'n_corpse_explosion', classId: 'necromancer', name: 'Corpse Explosion', rarity: 'Uncommon', cost: 2, tags: ['Spell', 'AoE', 'Fire'], damageType: 'Fire', damage: 7, targets: 'all', text: 'Deal 7 Fire damage to all enemies.' }),
  card({ id: 'n_contagion', classId: 'necromancer', name: 'Contagion', rarity: 'Uncommon', cost: 1, tags: ['Curse', 'Chaos'], applyDoom: 3, targets: 'all', sockets: 2, text: 'Apply 3 Doom to all enemies.' }),
  card({ id: 'n_desecrate', classId: 'necromancer', name: 'Desecrate', rarity: 'Uncommon', cost: 1, tags: ['Spell', 'Chaos'], damageType: 'Chaos', damage: 5, targets: 'all', text: 'Deal 5 Chaos damage to all enemies.' }),
  card({ id: 'n_bone_nova', classId: 'necromancer', name: 'Bone Nova', rarity: 'Uncommon', cost: 1, tags: ['Spell', 'AoE', 'Physical'], damageType: 'Physical', damage: 4, times: 2, targets: 'all', text: 'Deal 4 Physical damage to all enemies, twice.' }),
  card({ id: 'n_marked_death', classId: 'necromancer', name: 'Marked for Death', rarity: 'Uncommon', cost: 1, tags: ['Curse'], applyDoom: 4, text: 'Apply 4 Doom to one enemy.' }),
  card({ id: 'n_es_surge', classId: 'necromancer', name: 'Essence Surge', rarity: 'Uncommon', cost: 0, tags: [], guard: 4, draw: 1, text: 'Gain 4 Guard. Draw 1 card.' }),
  card({ id: 'n_grim_ward', classId: 'necromancer', name: 'Grim Ward', rarity: 'Uncommon', cost: 1, tags: ['Guard'], guard: 10, text: 'Gain 10 Guard.' }),
  card({ id: 'n_dark_inspiration', classId: 'necromancer', name: 'Dark Inspiration', rarity: 'Uncommon', cost: 0, tags: [], energyGain: 1, draw: 1, exhausts: true, text: 'Gain 1 Energy. Draw 1 card. Exhaust.' }),
  card({ id: 'n_hex_enfeeble', classId: 'necromancer', name: 'Hex of Enfeeble', rarity: 'Uncommon', cost: 1, tags: ['Curse'], vuln: 2, sockets: 2, text: 'Apply 2 Vulnerable.' }),
  card({ id: 'n_marrow_sacrifice', classId: 'necromancer', name: 'Marrow Sacrifice', rarity: 'Uncommon', cost: 1, tags: ['Spell', 'Chaos'], damageType: 'Chaos', damage: 12, text: 'Deal 12 Chaos damage. Lose 3 HP.' }),
  card({ id: 'n_wraith_command', classId: 'necromancer', name: 'Wraith Command', rarity: 'Uncommon', cost: 1, tags: ['Minion'], sockets: 2, text: 'Companion attacks twice this turn.' }),
];

const rares = [
  card({ id: 'n_apocalypse', classId: 'necromancer', name: 'Apocalypse', rarity: 'Rare', cost: 3, tags: ['Spell', 'Curse', 'Chaos'], applyDoom: 5, targets: 'all', sockets: 2, text: 'Apply 5 Doom to all enemies.' }),
  card({ id: 'n_soul_purge', classId: 'necromancer', name: 'Soul Purge', rarity: 'Rare', cost: 2, tags: ['Spell', 'Chaos'], damageType: 'Chaos', damage: 8, times: 3, sockets: 2, text: 'Deal 8 Chaos damage three times.' }),
  card({ id: 'n_everlasting_essence', classId: 'necromancer', name: 'Everlasting Essence', rarity: 'Rare', cost: 2, tags: ['Guard'], guard: 14, heal: 5, text: 'Gain 14 Guard. Heal 5 HP.' }),
  card({ id: 'n_death_crown', classId: 'necromancer', name: 'Death Crown', rarity: 'Rare', cost: 2, tags: ['Minion'], sockets: 2, text: 'Companion gains +6 damage for this combat and attacks.' }),
  card({ id: 'n_void_eruption', classId: 'necromancer', name: 'Void Eruption', rarity: 'Rare', cost: 3, tags: ['Spell', 'AoE', 'Chaos'], damageType: 'Chaos', damage: 13, targets: 'all', sockets: 2, text: 'Deal 13 Chaos damage to all enemies.' }),
  card({ id: 'n_spine_treachery', classId: 'necromancer', name: 'Spine of Treachery', rarity: 'Rare', cost: 2, tags: ['Spell', 'Projectile', 'Physical'], damageType: 'Physical', damage: 6, times: 2, sockets: 2, text: 'Deal 6 Physical damage twice. Applies 4 Poison.' }),
];

export const NECROMANCER_CARDS = [...commons, ...uncommons, ...rares];
