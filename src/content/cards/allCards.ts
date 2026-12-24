import type { CardDefinition } from '../definitions';
import type { Tag, DamageType, Rarity, ClassId, Modifier } from '../../engine/types';

let cardCounter = 0;

function makeCard(partial: Partial<CardDefinition> & { id: string; name: string; classId: ClassId | 'neutral' }): CardDefinition {
  cardCounter++;
  return {
    id: partial.id,
    name: partial.name,
    classId: partial.classId,
    rarity: partial.rarity ?? 'Normal',
    tags: partial.tags ?? [],
    energyCost: partial.energyCost ?? 1,
    ammoCost: partial.ammoCost,
    hpCost: partial.hpCost,
    description: partial.description ?? '',
    flavorText: partial.flavorText,
    baseDamage: partial.baseDamage ?? 0,
    damageType: partial.damageType ?? 'Physical',
    hits: partial.hits ?? 1,
    isAoE: partial.isAoE ?? false,
    guardGain: partial.guardGain ?? 0,
    energyShieldGain: partial.energyShieldGain ?? 0,
    healAmount: partial.healAmount ?? 0,
    drawCards: partial.drawCards ?? 0,
    gainEnergy: partial.gainEnergy ?? 0,
    gainAmmo: partial.gainAmmo ?? 0,
    applyStunBuildup: partial.applyStunBuildup ?? 0,
    applyFreezeBuildup: partial.applyFreezeBuildup ?? 0,
    applyElectrocuteBuildup: partial.applyElectrocuteBuildup ?? 0,
    applyIgnite: partial.applyIgnite ?? { damage: 0, turns: 0 },
    applyBleed: partial.applyBleed ?? { damage: 0, turns: 0 },
    applyPoison: partial.applyPoison ?? { damage: 0, turns: 0 },
    applyDoom: partial.applyDoom ?? 0,
    applyVulnerable: partial.applyVulnerable ?? 0,
    applyWeak: partial.applyWeak ?? 0,
    selfDamage: partial.selfDamage ?? 0,
    exhausts: partial.exhausts ?? false,
    retain: partial.retain ?? false,
    innate: partial.innate ?? false,
    cooldown: partial.cooldown ?? 0,
    sly: partial.sly ?? false,
    modifiers: partial.modifiers ?? [],
    defaultSockets: partial.defaultSockets ?? 1,
    isQuest: partial.isQuest ?? false,
    questDescription: partial.questDescription,
    questTarget: partial.questTarget,
    transformsInto: partial.transformsInto,
    isStarter: partial.isStarter ?? false,
  };
}

// ============ TITAN CARDS (30) ============;

const titanCards: CardDefinition[] = [
  // Starters (Common)
  makeCard({ id: 'titan_heavy_slam', name: 'Heavy Slam', classId: 'titan', rarity: 'Normal', tags: ['Attack', 'Melee', 'Slam', 'Physical', 'Strike'], energyCost: 1, description: 'Deal 8 Physical damage. Apply 15 Stun buildup.', baseDamage: 8, damageType: 'Physical', applyStunBuildup: 15, isStarter: true, defaultSockets: 1 }),
  makeCard({ id: 'titan_guard_up', name: 'Guard Up', classId: 'titan', rarity: 'Normal', tags: ['Guard'], energyCost: 1, description: 'Gain 6 Guard.', guardGain: 6, isStarter: true, defaultSockets: 1 }),
  makeCard({ id: 'titan_shield_bash', name: 'Shield Bash', classId: 'titan', rarity: 'Normal', tags: ['Attack', 'Melee', 'Physical', 'Strike'], energyCost: 1, description: 'Deal 5 Physical damage. Gain 4 Guard.', baseDamage: 5, guardGain: 4, isStarter: true, defaultSockets: 1 }),

  // Common (9 more)
  makeCard({ id: 'titan_earthquake', name: 'Earthquake', classId: 'titan', rarity: 'Normal', tags: ['Attack', 'Melee', 'Slam', 'AoE', 'Physical'], energyCost: 2, description: 'Deal 6 Physical damage to ALL enemies. Apply 10 Stun buildup to all.', baseDamage: 6, isAoE: true, applyStunBuildup: 10, defaultSockets: 1 }),
  makeCard({ id: 'titan_iron_wall', name: 'Iron Wall', classId: 'titan', rarity: 'Normal', tags: ['Guard'], energyCost: 1, description: 'Gain 9 Guard.', guardGain: 9, defaultSockets: 1 }),
  makeCard({ id: 'titan_crushing_blow', name: 'Crushing Blow', classId: 'titan', rarity: 'Normal', tags: ['Attack', 'Melee', 'Physical', 'Strike'], energyCost: 1, description: 'Deal 10 Physical damage. Apply 20 Stun buildup.', baseDamage: 10, applyStunBuildup: 20, defaultSockets: 2 }),
  makeCard({ id: 'titan_battle_cry', name: 'Battle Cry', classId: 'titan', rarity: 'Normal', tags: ['Spell'], energyCost: 0, description: 'Gain 1 Energy. Draw 1 card.', gainEnergy: 1, drawCards: 1, exhausts: true, defaultSockets: 1 }),
  makeCard({ id: 'titan_ground_strike', name: 'Ground Strike', classId: 'titan', rarity: 'Normal', tags: ['Attack', 'Melee', 'Slam', 'Physical'], energyCost: 1, description: 'Deal 7 Physical damage. Apply 12 Stun buildup.', baseDamage: 7, applyStunBuildup: 12, defaultSockets: 1 }),
  makeCard({ id: 'titan_bulwark', name: 'Bulwark', classId: 'titan', rarity: 'Normal', tags: ['Guard'], energyCost: 2, description: 'Gain 14 Guard.', guardGain: 14, defaultSockets: 2 }),
  makeCard({ id: 'titan_weapon_throw', name: 'Weapon Throw', classId: 'titan', rarity: 'Normal', tags: ['Attack', 'Projectile', 'Physical'], energyCost: 1, description: 'Deal 6 Physical damage. Draw 1 card.', baseDamage: 6, drawCards: 1, defaultSockets: 1 }),
  makeCard({ id: 'titan_second_wind', name: 'Second Wind', classId: 'titan', rarity: 'Normal', tags: ['Spell', 'Guard'], energyCost: 1, description: 'Heal 4 HP. Gain 4 Guard.', healAmount: 4, guardGain: 4, exhausts: true, defaultSockets: 1 }),
  makeCard({ id: 'titan_sweeping_strike', name: 'Sweeping Strike', classId: 'titan', rarity: 'Normal', tags: ['Attack', 'Melee', 'AoE', 'Physical'], energyCost: 2, description: 'Deal 5 Physical damage to ALL enemies.', baseDamage: 5, isAoE: true, defaultSockets: 1 }),

  // Uncommon (12)
  makeCard({ id: 'titan_seismic_slam', name: 'Seismic Slam', classId: 'titan', rarity: 'Magic', tags: ['Attack', 'Melee', 'Slam', 'AoE', 'Physical'], energyCost: 2, description: 'Deal 10 Physical damage to ALL enemies. Apply 18 Stun buildup to all.', baseDamage: 10, isAoE: true, applyStunBuildup: 18, defaultSockets: 2 }),
  makeCard({ id: 'titan_unbreakable', name: 'Unbreakable', classId: 'titan', rarity: 'Magic', tags: ['Guard'], energyCost: 2, description: 'Gain 10 Guard. Gain 5 Guard at the start of your next 2 turns.', guardGain: 10, modifiers: [{ id: 'unbreakable_reguard', source: 'card', stat: 'guard_regen', op: 'flat', value: 5 }], defaultSockets: 2 }),
  makeCard({ id: 'titan_berserker_rage', name: 'Berserker Rage', classId: 'titan', rarity: 'Magic', tags: ['Attack', 'Melee', 'Physical'], energyCost: 1, description: 'Deal 12 Physical damage. Take 3 self-damage.', baseDamage: 12, selfDamage: 3, defaultSockets: 2 }),
  makeCard({ id: 'titan_shield_charge', name: 'Shield Charge', classId: 'titan', rarity: 'Magic', tags: ['Attack', 'Melee', 'Physical', 'Movement'], energyCost: 1, description: 'Deal 6 Physical damage. Gain 6 Guard. Apply 15 Stun buildup.', baseDamage: 6, guardGain: 6, applyStunBuildup: 15, defaultSockets: 2 }),
  makeCard({ id: 'titan_warlords_might', name: "Warlord's Might", classId: 'titan', rarity: 'Magic', tags: ['Attack', 'Melee', 'Physical', 'Strike'], energyCost: 2, description: 'Deal 16 Physical damage. Apply 25 Stun buildup.', baseDamage: 16, applyStunBuildup: 25, defaultSockets: 2 }),
  makeCard({ id: 'titan_defensive_stance', name: 'Defensive Stance', classId: 'titan', rarity: 'Magic', tags: ['Guard', 'Movement'], energyCost: 0, description: 'Gain 5 Guard. Draw 1 card.', guardGain: 5, drawCards: 1, defaultSockets: 1 }),
  makeCard({ id: 'titan_bleeding_strike', name: 'Bleeding Strike', classId: 'titan', rarity: 'Magic', tags: ['Attack', 'Melee', 'Physical'], energyCost: 1, description: 'Deal 7 Physical damage. Apply Bleed (3 dmg, 3 turns).', baseDamage: 7, applyBleed: { damage: 3, turns: 3 }, defaultSockets: 2 }),
  makeCard({ id: 'titan_fortress', name: 'Fortress', classId: 'titan', rarity: 'Magic', tags: ['Guard'], energyCost: 3, description: 'Gain 22 Guard.', guardGain: 22, defaultSockets: 2 }),
  makeCard({ id: 'titan_riposte', name: 'Riposte', classId: 'titan', rarity: 'Magic', tags: ['Attack', 'Melee', 'Physical', 'Guard'], energyCost: 1, description: 'Deal 5 Physical damage. Gain 5 Guard. Draw 1 card.', baseDamage: 5, guardGain: 5, drawCards: 1, defaultSockets: 2 }),
  makeCard({ id: 'titan_avalanche', name: 'Avalanche', classId: 'titan', rarity: 'Magic', tags: ['Attack', 'Melee', 'Slam', 'AoE', 'Physical'], energyCost: 3, description: 'Deal 14 Physical damage to ALL enemies. Apply 20 Stun buildup to all.', baseDamage: 14, isAoE: true, applyStunBuildup: 20, defaultSockets: 2 }),
  makeCard({ id: 'titan_juggernaut', name: 'Juggernaut', classId: 'titan', rarity: 'Magic', tags: ['Attack', 'Melee', 'Physical'], energyCost: 2, description: 'Deal 14 Physical damage. Cannot be reduced by Armor.', baseDamage: 14, modifiers: [{ id: 'jugg_ignore_armor', source: 'card', stat: 'ignore_armor', op: 'override', value: 1 }], defaultSockets: 2 }),
  makeCard({ id: 'titan_rallying_roar', name: 'Rallying Roar', classId: 'titan', rarity: 'Magic', tags: ['Spell', 'Guard'], energyCost: 1, description: 'Gain 8 Guard. Heal 3 HP.', guardGain: 8, healAmount: 3, exhausts: true, defaultSockets: 1 }),

  // Rare (6)
  makeCard({ id: 'titan_worldbreaker', name: 'Worldbreaker', classId: 'titan', rarity: 'Rare', tags: ['Attack', 'Melee', 'Slam', 'AoE', 'Physical'], energyCost: 3, description: 'Deal 20 Physical damage to ALL enemies. Apply 30 Stun buildup to all.', baseDamage: 20, isAoE: true, applyStunBuildup: 30, defaultSockets: 3 }),
  makeCard({ id: 'titan_immortal_guard', name: 'Immortal Guard', classId: 'titan', rarity: 'Rare', tags: ['Guard'], energyCost: 2, description: 'Gain 15 Guard. Retain up to 50% Guard between turns this combat.', guardGain: 15, modifiers: [{ id: 'immortal_retain', source: 'card', stat: 'guard_retain_pct', op: 'flat', value: 50 }], defaultSockets: 3 }),
  makeCard({ id: 'titan_earthshaker_final', name: 'Earthshaker Finale', classId: 'titan', rarity: 'Rare', tags: ['Attack', 'Melee', 'Slam', 'Physical'], energyCost: 3, description: 'Deal 24 Physical damage. If target is Heavy Stunned, deal double damage.', baseDamage: 24, applyStunBuildup: 30, modifiers: [{ id: 'earthshaker_bonus', source: 'card', stat: 'bonus_vs_stunned', op: 'more', value: 100, condition: 'target_stunned' }], defaultSockets: 3 }),
  makeCard({ id: 'titan_blood_and_iron', name: 'Blood and Iron', classId: 'titan', rarity: 'Rare', tags: ['Attack', 'Melee', 'Physical'], energyCost: 2, description: 'Deal 18 Physical damage. Heal 50% of damage dealt.', baseDamage: 18, modifiers: [{ id: 'blood_iron_lifesteal', source: 'card', stat: 'lifesteal_pct', op: 'flat', value: 50 }], defaultSockets: 3 }),
  makeCard({ id: 'titan_unwavering', name: 'Unwavering', classId: 'titan', rarity: 'Rare', tags: ['Guard', 'Spell'], energyCost: 2, description: 'Gain 12 Guard. Draw 2 cards. Gain 1 Energy.', guardGain: 12, drawCards: 2, gainEnergy: 1, defaultSockets: 3 }),
  makeCard({ id: 'titan_titans_wrath', name: "Titan's Wrath", classId: 'titan', rarity: 'Rare', tags: ['Attack', 'Melee', 'Slam', 'AoE', 'Physical'], energyCost: 4, description: 'Deal 12 Physical damage to ALL enemies 3 times. Apply 15 Stun buildup per hit.', baseDamage: 12, hits: 3, isAoE: true, applyStunBuildup: 15, defaultSockets: 3 }),
];

// ============ NECROMANCER CARDS (30) ============;

const necroCards: CardDefinition[] = [
  // Starters (Common)
  makeCard({ id: 'necro_chaos_bolt', name: 'Chaos Bolt', classId: 'necromancer', rarity: 'Normal', tags: ['Spell', 'Projectile', 'Chaos'], energyCost: 1, description: 'Deal 7 Chaos damage.', baseDamage: 7, damageType: 'Chaos', isStarter: true, defaultSockets: 1 }),
  makeCard({ id: 'necro_bone_shield', name: 'Bone Shield', classId: 'necromancer', rarity: 'Normal', tags: ['Spell', 'Guard'], energyCost: 1, description: 'Gain 5 Energy Shield.', energyShieldGain: 5, isStarter: true, defaultSockets: 1 }),
  makeCard({ id: 'necro_wither', name: 'Wither', classId: 'necromancer', rarity: 'Normal', tags: ['Spell', 'Chaos', 'Curse'], energyCost: 1, description: 'Deal 4 Chaos damage. Apply 2 Doom.', baseDamage: 4, damageType: 'Chaos', applyDoom: 2, isStarter: true, defaultSockets: 1 }),

  // Common (9 more)
  makeCard({ id: 'necro_souleech', name: 'Souleech', classId: 'necromancer', rarity: 'Normal', tags: ['Spell', 'Chaos'], energyCost: 1, description: 'Deal 6 Chaos damage. Heal 2 HP.', baseDamage: 6, damageType: 'Chaos', healAmount: 2, defaultSockets: 1 }),
  makeCard({ id: 'necro_raise_bones', name: 'Raise Bones', classId: 'necromancer', rarity: 'Normal', tags: ['Spell', 'Minion'], energyCost: 1, description: 'Gain 4 Energy Shield. Draw 1 card.', energyShieldGain: 4, drawCards: 1, defaultSockets: 1 }),
  makeCard({ id: 'necro_plague', name: 'Plague', classId: 'necromancer', rarity: 'Normal', tags: ['Spell', 'Chaos', 'AoE'], energyCost: 1, description: 'Apply Poison (2 dmg, 3 turns) to ALL enemies.', isAoE: true, applyPoison: { damage: 2, turns: 3 }, defaultSockets: 1 }),
  makeCard({ id: 'necro_dark_pact', name: 'Dark Pact', classId: 'necromancer', rarity: 'Normal', tags: ['Spell'], energyCost: 0, description: 'Gain 1 Energy. Take 2 self-damage.', gainEnergy: 1, selfDamage: 2, defaultSockets: 1 }),
  makeCard({ id: 'necro_spirit_siphon', name: 'Spirit Siphon', classId: 'necromancer', rarity: 'Normal', tags: ['Spell', 'Chaos'], energyCost: 1, description: 'Deal 5 Chaos damage. Gain 3 Energy Shield.', baseDamage: 5, damageType: 'Chaos', energyShieldGain: 3, defaultSockets: 1 }),
  makeCard({ id: 'necro_bone_armor', name: 'Bone Armor', classId: 'necromancer', rarity: 'Normal', tags: ['Spell', 'Guard'], energyCost: 2, description: 'Gain 10 Energy Shield.', energyShieldGain: 10, defaultSockets: 2 }),
  makeCard({ id: 'necro_curse_of_frailty', name: 'Curse of Frailty', classId: 'necromancer', rarity: 'Normal', tags: ['Spell', 'Curse'], energyCost: 1, description: 'Apply 2 Weak to target enemy.', applyWeak: 2, defaultSockets: 1 }),
  makeCard({ id: 'necro_essence_drain', name: 'Essence Drain', classId: 'necromancer', rarity: 'Normal', tags: ['Spell', 'Chaos'], energyCost: 2, description: 'Deal 10 Chaos damage.', baseDamage: 10, damageType: 'Chaos', defaultSockets: 2 }),
  makeCard({ id: 'necro_mind_over_matter', name: 'Mind Over Matter', classId: 'necromancer', rarity: 'Normal', tags: ['Spell', 'Guard'], energyCost: 1, description: 'Gain 6 Energy Shield. Draw 1 card.', energyShieldGain: 6, drawCards: 1, defaultSockets: 1 }),

  // Uncommon (12)
  makeCard({ id: 'necro_death_pact', name: 'Death Pact', classId: 'necromancer', rarity: 'Magic', tags: ['Spell', 'Minion'], energyCost: 1, description: 'Deal 8 Chaos damage. If you have a Companion, deal +4 damage.', baseDamage: 8, damageType: 'Chaos', modifiers: [{ id: 'death_pact_companion', source: 'card', stat: 'bonus_with_companion', op: 'flat', value: 4 }], defaultSockets: 2 }),
  makeCard({ id: 'necro_soul_rend', name: 'Soul Rend', classId: 'necromancer', rarity: 'Magic', tags: ['Spell', 'Chaos'], energyCost: 2, description: 'Deal 12 Chaos damage. Apply 3 Doom.', baseDamage: 12, damageType: 'Chaos', applyDoom: 3, defaultSockets: 2 }),
  makeCard({ id: 'necro_lich_form', name: 'Lich Form', classId: 'necromancer', rarity: 'Magic', tags: ['Spell', 'Guard'], energyCost: 2, description: 'Gain 8 Energy Shield. Energy Shield regenerates this turn even if hit.', energyShieldGain: 8, modifiers: [{ id: 'lich_form_es', source: 'card', stat: 'es_regen_always', op: 'override', value: 1 }], defaultSockets: 2 }),
  makeCard({ id: 'necro_contagion', name: 'Contagion', classId: 'necromancer', rarity: 'Magic', tags: ['Spell', 'Chaos', 'AoE'], energyCost: 2, description: 'Apply 2 Doom and Poison (3 dmg, 3 turns) to ALL enemies.', isAoE: true, applyDoom: 2, applyPoison: { damage: 3, turns: 3 }, defaultSockets: 2 }),
  makeCard({ id: 'necro_blood_offering', name: 'Blood Offering', classId: 'necromancer', rarity: 'Magic', tags: ['Spell'], energyCost: 0, description: 'Take 4 self-damage. Gain 2 Energy. Draw 2 cards.', selfDamage: 4, gainEnergy: 2, drawCards: 2, defaultSockets: 2 }),
  makeCard({ id: 'necro_witheringe_presence', name: 'Withering Presence', classId: 'necromancer', rarity: 'Magic', tags: ['Spell', 'Curse', 'AoE'], energyCost: 2, description: 'Apply 2 Weak and 2 Vulnerable to ALL enemies.', isAoE: true, applyWeak: 2, applyVulnerable: 2, defaultSockets: 2 }),
  makeCard({ id: 'necro_ossuary_armor', name: 'Ossuary Armor', classId: 'necromancer', rarity: 'Magic', tags: ['Spell', 'Guard'], energyCost: 2, description: 'Gain 14 Energy Shield.', energyShieldGain: 14, defaultSockets: 2 }),
  makeCard({ id: 'necro_soul_feast', name: 'Soul Feast', classId: 'necromancer', rarity: 'Magic', tags: ['Spell', 'Chaos'], energyCost: 1, description: 'Deal 7 Chaos damage. Heal 4 HP.', baseDamage: 7, damageType: 'Chaos', healAmount: 4, defaultSockets: 2 }),
  makeCard({ id: 'necro_doom_blade', name: 'Doom Blade', classId: 'necromancer', rarity: 'Magic', tags: ['Spell', 'Chaos'], energyCost: 2, description: 'Deal 10 Chaos damage. Double Doom on target.', baseDamage: 10, damageType: 'Chaos', applyDoom: 4, defaultSockets: 2 }),
  makeCard({ id: 'necro_spirit_walk', name: 'Spirit Walk', classId: 'necromancer', rarity: 'Magic', tags: ['Spell', 'Movement'], energyCost: 0, description: 'Gain 1 Evasion Charge. Draw 1 card.', drawCards: 1, modifiers: [{ id: 'spirit_walk_evade', source: 'card', stat: 'evasion_charge', op: 'flat', value: 1 }], defaultSockets: 1 }),
  makeCard({ id: 'necro_final_harvest', name: 'Final Harvest', classId: 'necromancer', rarity: 'Magic', tags: ['Spell', 'Chaos', 'AoE'], energyCost: 3, description: 'Deal 8 Chaos damage to ALL enemies. Execute enemies with 10+ Doom.', baseDamage: 8, damageType: 'Chaos', isAoE: true, applyDoom: 2, defaultSockets: 2 }),
  makeCard({ id: 'necro_ethereal_chains', name: 'Ethereal Chains', classId: 'necromancer', rarity: 'Magic', tags: ['Spell', 'Curse'], energyCost: 1, description: 'Apply 3 Vulnerable to target. Draw 1 card.', applyVulnerable: 3, drawCards: 1, defaultSockets: 2 }),

  // Rare (6)
  makeCard({ id: 'necro_army_of_darkness', name: 'Army of Darkness', classId: 'necromancer', rarity: 'Rare', tags: ['Spell', 'Minion', 'AoE'], energyCost: 3, description: 'Deal 6 Chaos damage to ALL enemies for each active Spirit Card you have.', baseDamage: 6, damageType: 'Chaos', isAoE: true, modifiers: [{ id: 'army_per_spirit', source: 'card', stat: 'damage_per_spirit', op: 'flat', value: 6 }], defaultSockets: 3 }),
  makeCard({ id: 'necro_lich_lord', name: 'Lich Lord', classId: 'necromancer', rarity: 'Rare', tags: ['Spell', 'Guard'], energyCost: 3, description: 'Gain 20 Energy Shield. +25% Max Energy Shield this combat.', energyShieldGain: 20, modifiers: [{ id: 'lich_lord_es', source: 'card', stat: 'max_es_more', op: 'more', value: 25 }], defaultSockets: 3 }),
  makeCard({ id: 'necro_soul_extraction', name: 'Soul Extraction', classId: 'necromancer', rarity: 'Rare', tags: ['Spell', 'Chaos'], energyCost: 3, description: 'Deal 22 Chaos damage. If target dies, gain 2 Energy and draw 2 cards.', baseDamage: 22, damageType: 'Chaos', modifiers: [{ id: 'soul_extract_onkill', source: 'card', stat: 'onkill_energy_draw', op: 'flat', value: 1 }], defaultSockets: 3 }),
  makeCard({ id: 'necro_eternal_suffering', name: 'Eternal Suffering', classId: 'necromancer', rarity: 'Rare', tags: ['Spell', 'Chaos', 'Curse', 'AoE'], energyCost: 3, description: 'Apply 4 Doom, 3 Weak, and 3 Vulnerable to ALL enemies.', isAoE: true, applyDoom: 4, applyWeak: 3, applyVulnerable: 3, defaultSockets: 3 }),
  makeCard({ id: 'necro_deathless', name: 'Deathless', classId: 'necromancer', rarity: 'Rare', tags: ['Spell', 'Guard'], energyCost: 2, description: 'Gain 10 Energy Shield. While ES > 0, HP cannot be lowered by self-damage.', energyShieldGain: 10, modifiers: [{ id: 'deathless_protect', source: 'card', stat: 'es_protects_hp', op: 'override', value: 1 }], defaultSockets: 3 }),
  makeCard({ id: 'necro_oblivion', name: 'Oblivion', classId: 'necromancer', rarity: 'Rare', tags: ['Spell', 'Chaos', 'AoE'], energyCost: 4, description: 'Deal 16 Chaos damage to ALL enemies 2 times. Apply 3 Doom per hit.', baseDamage: 16, damageType: 'Chaos', hits: 2, isAoE: true, applyDoom: 3, defaultSockets: 3 }),
];

// ============ MERCENARY CARDS (30) ============;

const mercCards: CardDefinition[] = [
  // Starters (Common)
  makeCard({ id: 'merc_quick_shot', name: 'Quick Shot', classId: 'mercenary', rarity: 'Normal', tags: ['Attack', 'Projectile', 'Physical', 'Ammo'], energyCost: 1, ammoCost: 1, description: 'Deal 6 Physical damage. Costs 1 Ammo.', baseDamage: 6, isStarter: true, defaultSockets: 1 }),
  makeCard({ id: 'merc_evasive_roll', name: 'Evasive Roll', classId: 'mercenary', rarity: 'Normal', tags: ['Movement', 'Guard'], energyCost: 1, description: 'Gain 1 Evasion Charge. Draw 1 card.', drawCards: 1, modifiers: [{ id: 'evasive_charge', source: 'card', stat: 'evasion_charge', op: 'flat', value: 1 }], isStarter: true, defaultSockets: 1 }),
  makeCard({ id: 'merc_piercing_bolt', name: 'Piercing Bolt', classId: 'mercenary', rarity: 'Normal', tags: ['Attack', 'Projectile', 'Physical', 'Ammo'], energyCost: 1, ammoCost: 1, description: 'Deal 8 Physical damage. Ignores 50% Armor.', baseDamage: 8, modifiers: [{ id: 'piercing_armor', source: 'card', stat: 'armor_pen_pct', op: 'flat', value: 50 }], isStarter: true, defaultSockets: 1 }),

  // Common (9 more)
  makeCard({ id: 'merc_double_shot', name: 'Double Shot', classId: 'mercenary', rarity: 'Normal', tags: ['Attack', 'Projectile', 'Physical', 'Ammo'], energyCost: 1, ammoCost: 2, description: 'Deal 5 Physical damage 2 times.', baseDamage: 5, hits: 2, defaultSockets: 1 }),
  makeCard({ id: 'merc_reload', name: 'Reload', classId: 'mercenary', rarity: 'Normal', tags: ['Ammo'], energyCost: 0, description: 'Refill Ammo to max. Draw 1 card.', gainAmmo: 99, drawCards: 1, exhausts: true, defaultSockets: 1 }),
  makeCard({ id: 'merc_frost_shot', name: 'Frost Shot', classId: 'mercenary', rarity: 'Normal', tags: ['Attack', 'Projectile', 'Cold', 'Ammo'], energyCost: 1, ammoCost: 1, description: 'Deal 5 Cold damage. Apply 15 Freeze buildup.', baseDamage: 5, damageType: 'Cold', applyFreezeBuildup: 15, defaultSockets: 1 }),
  makeCard({ id: 'merc_shock_round', name: 'Shock Round', classId: 'mercenary', rarity: 'Normal', tags: ['Attack', 'Projectile', 'Lightning', 'Ammo'], energyCost: 1, ammoCost: 1, description: 'Deal 5 Lightning damage. Apply 15 Electrocute buildup.', baseDamage: 5, damageType: 'Lightning', applyElectrocuteBuildup: 15, defaultSockets: 1 }),
  makeCard({ id: 'merc_tactical_retreat', name: 'Tactical Retreat', classId: 'mercenary', rarity: 'Normal', tags: ['Movement', 'Guard'], energyCost: 0, description: 'Gain 4 Guard. Draw 1 card.', guardGain: 4, drawCards: 1, defaultSockets: 1 }),
  makeCard({ id: 'merc_scatter_shot', name: 'Scatter Shot', classId: 'mercenary', rarity: 'Normal', tags: ['Attack', 'Projectile', 'AoE', 'Physical', 'Ammo'], energyCost: 2, ammoCost: 2, description: 'Deal 4 Physical damage to ALL enemies.', baseDamage: 4, isAoE: true, defaultSockets: 1 }),
  makeCard({ id: 'merc_hunters_mark', name: "Hunter's Mark", classId: 'mercenary', rarity: 'Normal', tags: ['Spell', 'Curse'], energyCost: 1, description: 'Apply 2 Vulnerable to target. Draw 1 card.', applyVulnerable: 2, drawCards: 1, defaultSockets: 1 }),
  makeCard({ id: 'merc_steady_aim', name: 'Steady Aim', classId: 'mercenary', rarity: 'Normal', tags: ['Spell'], energyCost: 1, description: 'Your next Attack this turn deals +50% More damage.', modifiers: [{ id: 'steady_aim_buff', source: 'card', stat: 'next_attack_more', op: 'more', value: 50 }], drawCards: 1, defaultSockets: 1 }),
  makeCard({ id: 'merc_caltrops', name: 'Caltrops', classId: 'mercenary', rarity: 'Normal', tags: ['Spell', 'Physical'], energyCost: 1, description: 'Deal 3 Physical damage to ALL enemies. Apply Bleed (2 dmg, 2 turns) to all.', baseDamage: 3, isAoE: true, applyBleed: { damage: 2, turns: 2 }, defaultSockets: 1 }),

  // Uncommon (12)
  makeCard({ id: 'merc_freezing_trap', name: 'Freezing Trap', classId: 'mercenary', rarity: 'Magic', tags: ['Spell', 'Cold', 'AoE'], energyCost: 2, description: 'Apply 30 Freeze buildup to ALL enemies.', isAoE: true, applyFreezeBuildup: 30, defaultSockets: 2 }),
  makeCard({ id: 'merc_chain_lightning', name: 'Chain Lightning', classId: 'mercenary', rarity: 'Magic', tags: ['Attack', 'Projectile', 'Lightning', 'Ammo'], energyCost: 2, ammoCost: 1, description: 'Deal 8 Lightning damage. Bounces to 1 other enemy at 60% damage.', baseDamage: 8, damageType: 'Lightning', applyElectrocuteBuildup: 20, modifiers: [{ id: 'chain_bounce', source: 'card', stat: 'chain_count', op: 'flat', value: 1 }], defaultSockets: 2 }),
  makeCard({ id: 'merc_sniper_shot', name: 'Sniper Shot', classId: 'mercenary', rarity: 'Magic', tags: ['Attack', 'Projectile', 'Physical', 'Ammo', 'Sly'], energyCost: 2, ammoCost: 1, description: 'Deal 16 Physical damage. +40% More damage against full-HP targets.', baseDamage: 16, sly: true, modifiers: [{ id: 'sniper_full_hp', source: 'card', stat: 'bonus_damage', op: 'more', value: 40, condition: 'target_full_hp' }], defaultSockets: 2 }),
  makeCard({ id: 'merc_smoke_bomb', name: 'Smoke Bomb', classId: 'mercenary', rarity: 'Magic', tags: ['Movement', 'Guard'], energyCost: 1, description: 'Gain 2 Evasion Charges. Draw 1 card.', drawCards: 1, modifiers: [{ id: 'smoke_evade', source: 'card', stat: 'evasion_charge', op: 'flat', value: 2 }], defaultSockets: 2 }),
  makeCard({ id: 'merc_explosive_round', name: 'Explosive Round', classId: 'mercenary', rarity: 'Magic', tags: ['Attack', 'Projectile', 'Fire', 'AoE', 'Ammo'], energyCost: 2, ammoCost: 1, description: 'Deal 10 Fire damage to target and 5 Fire damage to all other enemies.', baseDamage: 10, damageType: 'Fire', isAoE: true, applyIgnite: { damage: 3, turns: 2 }, defaultSockets: 2 }),
  makeCard({ id: 'merc_adrenaline', name: 'Adrenaline', classId: 'mercenary', rarity: 'Magic', tags: ['Spell'], energyCost: 0, description: 'Gain 1 Energy. Gain 1 Ammo. Draw 1 card.', gainEnergy: 1, gainAmmo: 1, drawCards: 1, exhausts: true, defaultSockets: 2 }),
  makeCard({ id: 'merc_ice_nova', name: 'Ice Nova', classId: 'mercenary', rarity: 'Magic', tags: ['Spell', 'Cold', 'AoE'], energyCost: 2, description: 'Deal 7 Cold damage to ALL enemies. Apply 20 Freeze buildup to all.', baseDamage: 7, damageType: 'Cold', isAoE: true, applyFreezeBuildup: 20, defaultSockets: 2 }),
  makeCard({ id: 'merc_poison_tip', name: 'Poison Tip', classId: 'mercenary', rarity: 'Magic', tags: ['Attack', 'Projectile', 'Chaos', 'Ammo'], energyCost: 1, ammoCost: 1, description: 'Deal 4 Chaos damage. Apply Poison (4 dmg, 4 turns).', baseDamage: 4, damageType: 'Chaos', applyPoison: { damage: 4, turns: 4 }, defaultSockets: 2 }),
  makeCard({ id: 'merc_combat_stim', name: 'Combat Stim', classId: 'mercenary', rarity: 'Magic', tags: ['Spell', 'Guard'], energyCost: 1, description: 'Gain 8 Guard. Gain 1 Energy.', guardGain: 8, gainEnergy: 1, exhausts: true, defaultSockets: 2 }),
  makeCard({ id: 'merc_railgun', name: 'Railgun', classId: 'mercenary', rarity: 'Magic', tags: ['Attack', 'Projectile', 'Lightning', 'Ammo'], energyCost: 3, ammoCost: 2, description: 'Deal 20 Lightning damage. Ignores Armor and Energy Shield.', baseDamage: 20, damageType: 'Lightning', applyElectrocuteBuildup: 30, modifiers: [{ id: 'railgun_pierce', source: 'card', stat: 'ignore_armor_es', op: 'override', value: 1 }], defaultSockets: 2 }),
  makeCard({ id: 'merc_shrapnel', name: 'Shrapnel', classId: 'mercenary', rarity: 'Magic', tags: ['Attack', 'Projectile', 'Physical', 'AoE', 'Ammo'], energyCost: 2, ammoCost: 2, description: 'Deal 6 Physical damage to ALL enemies 2 times.', baseDamage: 6, hits: 2, isAoE: true, defaultSockets: 2 }),
  makeCard({ id: 'merc_shadowstep', name: 'Shadowstep', classId: 'mercenary', rarity: 'Magic', tags: ['Movement', 'Sly'], energyCost: 0, description: 'Gain 1 Evasion Charge. Your next card this turn costs 0 Energy.', modifiers: [{ id: 'shadowstep_free', source: 'card', stat: 'next_card_free', op: 'override', value: 1 }], defaultSockets: 2 }),

  // Rare (6)
  makeCard({ id: 'merc_dead_eye', name: 'Dead Eye', classId: 'mercenary', rarity: 'Rare', tags: ['Attack', 'Projectile', 'Physical', 'Ammo', 'Sly'], energyCost: 3, ammoCost: 1, description: 'Deal 28 Physical damage. Always Crits against full-HP or Boss targets.', baseDamage: 28, sly: true, modifiers: [{ id: 'deadeye_crit', source: 'card', stat: 'guaranteed_crit', op: 'override', value: 1, condition: 'target_full_hp' }], defaultSockets: 3 }),
  makeCard({ id: 'merc_blizzard', name: 'Blizzard', classId: 'mercenary', rarity: 'Rare', tags: ['Spell', 'Cold', 'AoE'], energyCost: 3, description: 'Deal 10 Cold damage to ALL enemies 2 times. Apply 25 Freeze buildup per hit.', baseDamage: 10, damageType: 'Cold', hits: 2, isAoE: true, applyFreezeBuildup: 25, defaultSockets: 3 }),
  makeCard({ id: 'merc_stormcaller', name: 'Stormcaller', classId: 'mercenary', rarity: 'Rare', tags: ['Spell', 'Lightning', 'AoE'], energyCost: 3, description: 'Deal 12 Lightning damage to ALL enemies. Apply 30 Electrocute buildup to all.', baseDamage: 12, damageType: 'Lightning', isAoE: true, applyElectrocuteBuildup: 30, defaultSockets: 3 }),
  makeCard({ id: 'merc_perfect_form', name: 'Perfect Form', classId: 'mercenary', rarity: 'Rare', tags: ['Movement', 'Guard'], energyCost: 2, description: 'Gain 3 Evasion Charges. Draw 2 cards. Gain 1 Energy.', drawCards: 2, gainEnergy: 1, modifiers: [{ id: 'perfect_evade', source: 'card', stat: 'evasion_charge', op: 'flat', value: 3 }], defaultSockets: 3 }),
  makeCard({ id: 'merc_execution', name: 'Execution', classId: 'mercenary', rarity: 'Rare', tags: ['Attack', 'Projectile', 'Physical', 'Ammo'], energyCost: 2, ammoCost: 1, description: 'Deal 14 Physical damage. Kills non-bosses below 20% HP.', baseDamage: 14, modifiers: [{ id: 'execution_cull', source: 'card', stat: 'culling_strike', op: 'flat', value: 20 }], defaultSockets: 3 }),
  makeCard({ id: 'merc_bullet_hell', name: 'Bullet Hell', classId: 'mercenary', rarity: 'Rare', tags: ['Attack', 'Projectile', 'Physical', 'AoE', 'Ammo'], energyCost: 4, ammoCost: 3, description: 'Deal 8 Physical damage to ALL enemies 4 times.', baseDamage: 8, hits: 4, isAoE: true, defaultSockets: 3 }),
];

// ============ NEUTRAL & QUEST CARDS (12) ============;

const neutralCards: CardDefinition[] = [
  // Neutral (8)
  makeCard({ id: 'neutral_gold_find', name: 'Gold Find', classId: 'neutral', rarity: 'Normal', tags: ['Spell'], energyCost: 0, description: 'Gain 15 Gold. Exhaust.', gainEnergy: 0, exhausts: true, modifiers: [{ id: 'gold_find', source: 'card', stat: 'gold_gain', op: 'flat', value: 15 }], defaultSockets: 0 }),
  makeCard({ id: 'neutral_potion', name: 'Potion', classId: 'neutral', rarity: 'Normal', tags: ['Spell'], energyCost: 0, description: 'Heal 8 HP. Exhaust.', healAmount: 8, exhausts: true, defaultSockets: 0 }),
  makeCard({ id: 'neutral_scroll', name: 'Scroll of Insight', classId: 'neutral', rarity: 'Normal', tags: ['Spell'], energyCost: 0, description: 'Draw 2 cards. Exhaust.', drawCards: 2, exhausts: true, defaultSockets: 0 }),
  makeCard({ id: 'neutral_bomb', name: 'Bomb', classId: 'neutral', rarity: 'Normal', tags: ['Spell', 'Fire', 'AoE'], energyCost: 1, description: 'Deal 8 Fire damage to ALL enemies. Exhaust.', baseDamage: 8, damageType: 'Fire', isAoE: true, exhausts: true, defaultSockets: 1 }),
  makeCard({ id: 'neutral_whetstone', name: 'Whetstone', classId: 'neutral', rarity: 'Magic', tags: ['Spell'], energyCost: 1, description: 'Your Attacks deal +3 damage this combat.', modifiers: [{ id: 'whetstone_buff', source: 'card', stat: 'attack_flat', op: 'flat', value: 3 }], defaultSockets: 1 }),
  makeCard({ id: 'neutral_armor_kit', name: 'Armor Kit', classId: 'neutral', rarity: 'Magic', tags: ['Spell', 'Guard'], energyCost: 1, description: 'Gain 10 Guard. Exhaust.', guardGain: 10, exhausts: true, defaultSockets: 1 }),
  makeCard({ id: 'neutral_adrenaline_shot', name: 'Adrenaline Shot', classId: 'neutral', rarity: 'Magic', tags: ['Spell'], energyCost: 0, description: 'Gain 2 Energy. Take 3 self-damage. Exhaust.', gainEnergy: 2, selfDamage: 3, exhausts: true, defaultSockets: 1 }),
  makeCard({ id: 'neutral_smoke', name: 'Smoke Cloud', classId: 'neutral', rarity: 'Magic', tags: ['Spell', 'Movement'], energyCost: 1, description: 'Gain 2 Evasion Charges. Exhaust.', modifiers: [{ id: 'smoke_cloud', source: 'card', stat: 'evasion_charge', op: 'flat', value: 2 }], exhausts: true, defaultSockets: 1 }),

  // Quest (4)
  makeCard({ id: 'quest_shatter', name: 'Quest: Shatterpoint', classId: 'neutral', rarity: 'Normal', tags: ['Spell'], energyCost: 99, description: 'Unplayable. Shatter 3 Frozen enemies.', isQuest: true, questDescription: 'Shatter 3 Frozen enemies', questTarget: 3, transformsInto: 'quest_shatter_done', defaultSockets: 0 }),
  makeCard({ id: 'quest_stun', name: 'Quest: Concussion', classId: 'neutral', rarity: 'Normal', tags: ['Spell'], energyCost: 99, description: 'Unplayable. Trigger 4 Heavy Stuns.', isQuest: true, questDescription: 'Trigger 4 Heavy Stuns', questTarget: 4, transformsInto: 'quest_stun_done', defaultSockets: 0 }),
  makeCard({ id: 'quest_es', name: 'Quest: Aegis', classId: 'neutral', rarity: 'Normal', tags: ['Spell'], energyCost: 99, description: 'Unplayable. End 3 combats at full Energy Shield.', isQuest: true, questDescription: 'End 3 combats at full Energy Shield', questTarget: 3, transformsInto: 'quest_es_done', defaultSockets: 0 }),
  makeCard({ id: 'quest_kills', name: 'Quest: Reaper', classId: 'neutral', rarity: 'Normal', tags: ['Spell'], energyCost: 99, description: 'Unplayable. Slay 15 enemies.', isQuest: true, questDescription: 'Slay 15 enemies', questTarget: 15, transformsInto: 'quest_kills_done', defaultSockets: 0 }),

  // Quest rewards (transformed)
  makeCard({ id: 'quest_shatter_done', name: 'Shatterpoint (Complete)', classId: 'neutral', rarity: 'Rare', tags: ['Attack', 'Melee', 'Cold', 'Physical'], energyCost: 2, description: 'Deal 15 Physical damage. Deals double damage to Frozen enemies.', baseDamage: 15, modifiers: [{ id: 'shatter_bonus', source: 'card', stat: 'bonus_damage', op: 'more', value: 100, condition: 'target_frozen' }], defaultSockets: 2 }),
  makeCard({ id: 'quest_stun_done', name: 'Concussion (Complete)', classId: 'neutral', rarity: 'Rare', tags: ['Attack', 'Melee', 'Slam', 'Physical', 'AoE'], energyCost: 2, description: 'Deal 10 Physical damage to ALL enemies. Apply 40 Stun buildup to all.', baseDamage: 10, isAoE: true, applyStunBuildup: 40, defaultSockets: 2 }),
  makeCard({ id: 'quest_es_done', name: 'Aegis (Complete)', classId: 'neutral', rarity: 'Rare', tags: ['Spell', 'Guard'], energyCost: 1, description: 'Gain 15 Energy Shield. Draw 2 cards.', energyShieldGain: 15, drawCards: 2, defaultSockets: 2 }),
  makeCard({ id: 'quest_kills_done', name: 'Reaper (Complete)', classId: 'neutral', rarity: 'Rare', tags: ['Attack', 'Melee', 'Physical', 'AoE'], energyCost: 2, description: 'Deal 12 Physical damage to ALL enemies. Heal 2 HP per enemy killed.', baseDamage: 12, isAoE: true, modifiers: [{ id: 'reaper_heal', source: 'card', stat: 'heal_per_kill', op: 'flat', value: 2 }], defaultSockets: 2 }),
];

export const allCards: CardDefinition[] = [...titanCards, ...necroCards, ...mercCards, ...neutralCards];

export function getCardDef(id: string): CardDefinition {
  const def = allCards.find((c) => c.id === id);
  if (!def) throw new Error(`Unknown card: ${id}`);
  return def;
}

export function getCardsByClass(classId: ClassId | 'neutral'): CardDefinition[] {
  return allCards.filter((c) => c.classId === classId);
}

export function getStarterDeck(classId: ClassId): string[] {
  return allCards.filter((c) => c.classId === classId && c.isStarter).map((c) => c.id);
}
