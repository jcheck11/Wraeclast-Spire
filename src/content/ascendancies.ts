import { AscendancySchema, type Ascendancy } from './schema';
import { mod } from './cards/helpers';

export const ASCENDANCIES: Ascendancy[] = [
  AscendancySchema.parse({
    id: 'earthshaker', classId: 'titan', name: 'Earthshaker',
    nodes: [
      { id: 'asc_crushing_impacts', name: 'Crushing Impacts', points: 2, text: 'All Melee Attacks gain +30% More Stun Buildup and treat enemies above 75% Stun as Heavy Stunned.', modifiers: [mod('asc_crushing_impacts', 'asc_crushing_impacts', 'stun_buildup', 'more', 30, { requiredTags: ['Melee'] })], special: 'stun_threshold_75' },
      { id: 'asc_hulking_form', name: 'Hulking Form', points: 2, text: 'Passive Tree Minor Nodes grant +50% increased effect.', modifiers: [], special: 'minor_node_boost' },
      { id: 'asc_ancestral_aftershock', name: 'Ancestral Aftershock', points: 2, text: 'Every Slam card creates an Aftershock dealing 45% of its damage again at End of Turn.', modifiers: [], special: 'aftershock' },
      { id: 'asc_mysterious_lineage', name: 'Mysterious Lineage', points: 2, text: '+20 Max HP and +15% More Armor.', modifiers: [mod('asc_ml_hp', 'asc_mysterious_lineage', 'max_hp', 'flat', 20), mod('asc_ml_armor', 'asc_mysterious_lineage', 'armor', 'more', 15)] },
    ],
  }),
  AscendancySchema.parse({
    id: 'warbringer', classId: 'titan', name: 'Warbringer',
    nodes: [
      { id: 'asc_anvils_weight', name: "Anvil's Weight", points: 2, text: 'Hits reduce target Armor by 4 (can go negative down to -20).', modifiers: [], special: 'armor_break_on_hit' },
      { id: 'asc_turtle_charm', name: 'Turtle Charm', points: 2, text: 'Retain up to 40% of unspent Guard between turns; Guard absorbs Chaos damage.', modifiers: [], special: 'retain_guard_40' },
      { id: 'asc_answered_call', name: 'Answered Call', points: 2, text: 'First Attack played each turn applies 1 Vulnerable to all enemies and grants +4 Guard.', modifiers: [], special: 'first_attack_vuln_guard' },
      { id: 'asc_imploding_impacts', name: 'Imploding Impacts', points: 2, text: "When an enemy's Armor drops below 0, deal 8 Physical damage to all enemies (once per enemy per turn).", modifiers: [], special: 'implode_negative_armor' },
    ],
  }),
  AscendancySchema.parse({
    id: 'lich', classId: 'necromancer', name: 'Lich',
    nodes: [
      { id: 'asc_soulless_form', name: 'Soulless Form', points: 2, text: '+25% Max Energy Shield; Energy Shield regenerates even on Guard-absorbed hits.', modifiers: [mod('asc_sf_es', 'asc_soulless_form', 'max_es_pct', 'increased', 25)], special: 'es_regen_on_guard_hits' },
      { id: 'asc_rupture_soul', name: 'Rupture the Soul', points: 2, text: 'Enemies killed while afflicted with Doom explode for 25% of their Max HP as Chaos damage to all enemies.', modifiers: [], special: 'doom_explode' },
      { id: 'asc_eternal_life', name: 'Eternal Life', points: 2, text: 'While Energy Shield is greater than 0, HP cannot be lowered by self-damage effects.', modifiers: [], special: 'es_blocks_selfdamage' },
      { id: 'asc_price_of_power', name: 'Price of Power', points: 2, text: '+1 Max Energy on Turn 1 of every combat; first Spell each turn deals +30% More damage.', modifiers: [mod('asc_pp_energy', 'asc_price_of_power', 'turn1_energy', 'flat', 1)], special: 'first_spell_more_30' },
    ],
  }),
  AscendancySchema.parse({
    id: 'infernalist', classId: 'necromancer', name: 'Infernalist',
    nodes: [
      { id: 'asc_loyal_hellhound', name: 'Loyal Hellhound', points: 2, text: 'Companion gains +35% Max HP, intercepts 25% of incoming unblocked damage, and applies Ignite (4 dmg/turn) on attack.', modifiers: [], special: 'hellhound' },
      { id: 'asc_pyromantic_pact', name: 'Pyromantic Pact', points: 2, text: 'Convert 50% of all Non-Fire card damage to Fire; +25% Increased Ignite damage.', modifiers: [], special: 'fire_convert' },
      { id: 'asc_altered_flesh', name: 'Altered Flesh', points: 2, text: '20% of Cold and Lightning damage taken is taken as Fire instead; +20% Fire Resistance.', modifiers: [mod('asc_af_fireres', 'asc_altered_flesh', 'fire_res', 'flat', 20)], special: 'altered_flesh' },
      { id: 'asc_grinning_immolation', name: 'Grinning Immolation', points: 2, text: '+25% Crit Chance and +50% Crit Multiplier; dealing a Crit inflicts 2 self-Fire damage (mitigated).', modifiers: [mod('asc_gi_crit', 'asc_grinning_immolation', 'crit_chance', 'flat', 25), mod('asc_gi_critdmg', 'asc_grinning_immolation', 'crit_dmg', 'increased', 50)], special: 'crit_self_fire' },
    ],
  }),
  AscendancySchema.parse({
    id: 'tactician', classId: 'mercenary', name: 'Tactician',
    nodes: [
      { id: 'asc_right_where', name: 'Right Where We Want Them', points: 2, text: 'Projectile hits build +35% More Electrocute and Freeze buildup.', modifiers: [mod('asc_rw_electro', 'asc_right_where', 'electrocute_buildup', 'more', 35, { requiredTags: ['Projectile'] }), mod('asc_rw_freeze', 'asc_right_where', 'freeze_buildup', 'more', 35, { requiredTags: ['Projectile'] })] },
      { id: 'asc_solid_plan', name: 'A Solid Plan', points: 2, text: 'Spirit Reservations cost 30% Less Spirit (rounded down).', modifiers: [], special: 'spirit_cost_less' },
      { id: 'asc_watch_how', name: 'Watch How I Do It', points: 2, text: 'Reloading grants +1 Energy (once per turn) and draws 1 card.', modifiers: [], special: 'reload_bounty' },
      { id: 'asc_polish_gear', name: 'Polish That Gear', points: 2, text: 'Start every combat with 2 Evasion Charges and +1 Max Ammo.', modifiers: [], special: 'start_evasion_ammo' },
    ],
  }),
  AscendancySchema.parse({
    id: 'witchhunter', classId: 'mercenary', name: 'Witchhunter',
    nodes: [
      { id: 'asc_pitiless_killer', name: 'Pitiless Killer', points: 2, text: 'Built-in Culling Strike on all Attacks (normal below 20% HP, Elites/Bosses below 12%).', modifiers: [], special: 'culling' },
      { id: 'asc_zealous_inquisition', name: 'Zealous Inquisition', points: 2, text: '30% chance on enemy death (100% on Elites) to detonate for 20% of its Max HP as Physical damage.', modifiers: [], special: 'zealous_detonate' },
      { id: 'asc_sorcery_ward', name: 'Sorcery Ward', points: 2, text: 'Start every combat with 15 Elemental Guard that regenerates +5 every turn.', modifiers: [], special: 'elemental_guard' },
      { id: 'asc_judge_jury', name: 'Judge, Jury, and Executioner', points: 2, text: 'First card played each turn (Sly window) deals +40% More damage against full-HP or Boss targets.', modifiers: [], special: 'sly_window' },
    ],
  }),
];

export const ASCENDANCY_BY_ID: Record<string, Ascendancy> = Object.fromEntries(
  ASCENDANCIES.map((a) => [a.id, a]),
);
