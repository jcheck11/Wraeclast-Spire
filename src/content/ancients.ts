import { AncientSchema, type Ancient, AfflictionDefSchema, type AfflictionDef } from './schema';
import { mod } from './cards/helpers';

export const ANCIENTS: Ancient[] = [
  AncientSchema.parse({
    id: 'anc_marohi', act: 1, name: 'Marohi, the Mountain',
    blessings: [
      { id: 'bl_stoneheart', name: 'Stoneheart Boon', upside: '+30 Max HP', downside: '-1 Max Energy', maxHpDelta: 30, maxEnergyDelta: -1 },
      { id: 'bl_warmonger', name: 'Warmonger Pact', upside: '+20% increased damage', downside: 'Start every combat with 2 Corroded cards in your draw pile', startCorrodedCards: 2, modifiers: [mod('bl_wm', 'bl_warmonger', 'damage', 'increased', 20)] },
      { id: 'bl_titans_exchange', name: "Titan's Exchange", upside: '+2 Max Energy', downside: 'Healing effects are 40% less effective', maxEnergyDelta: 2, modifiers: [mod('bl_te', 'bl_titans_exchange', 'healing', 'more', -40)] },
    ],
  }),
  AncientSchema.parse({
    id: 'anc_eramir', act: 1, name: 'Eramir, Boneshaper',
    blessings: [
      { id: 'bl_soul_cage', name: 'Soul Cage', upside: '+40% increased Max Energy Shield', downside: '-10 Max HP', maxHpDelta: -10, modifiers: [mod('bl_sc', 'bl_soul_cage', 'max_es_pct', 'increased', 40)] },
      { id: 'bl_grave_pact', name: 'Grave Pact', upside: 'Kills heal 3 HP', downside: '-25% Guard gain', modifiers: [mod('bl_gp_h', 'bl_grave_pact', 'heal_on_kill', 'flat', 3), mod('bl_gp_g', 'bl_grave_pact', 'guard_gain', 'more', -25)] },
      { id: 'bl_misers', name: "Miser's Fortune", upside: '+100 Gold', downside: 'Maximum HP reduced by 15%', gold: 100, modifiers: [mod('bl_mf', 'bl_misers', 'max_hp_pct', 'more', -15)] },
    ],
  }),
  AncientSchema.parse({
    id: 'anc_kulemak', act: 2, name: 'Kulemak the Ash-Touched',
    blessings: [
      { id: 'bl_emberbrand', name: 'Emberbrand', upside: '+25% Fire damage', downside: '-20% Cold resistance', modifiers: [mod('bl_eb', 'bl_emberbrand', 'fire_damage', 'increased', 25)] },
      { id: 'bl_hunter_frenzy', name: "Hunter's Frenzy", upside: '+2 Max Ammo and +15% Projectile damage', downside: '-10% Armor', modifiers: [mod('bl_hf_a', 'bl_hunter_frenzy', 'max_ammo', 'flat', 2), mod('bl_hf_d', 'bl_hunter_frenzy', 'damage', 'increased', 15, { requiredTags: ['Projectile'] }), mod('bl_hf_ar', 'bl_hunter_frenzy', 'armor', 'more', -10)] },
      { id: 'bl_glass_orb', name: 'Glass Orb', upside: '+25% Crit damage', downside: 'Take 10% More damage', modifiers: [mod('bl_go_c', 'bl_glass_orb', 'crit_dmg', 'increased', 25), mod('bl_go_t', 'bl_glass_orb', 'damage_taken', 'more', 10)] },
    ],
  }),
  AncientSchema.parse({
    id: 'anc_yun', act: 2, name: 'Yun, the Waterbearer',
    blessings: [
      { id: 'bl_tidebinder', name: 'Tidebinder', upside: '+30% Freeze Buildup', downside: '-1 Evasion charge at combat start', modifiers: [mod('bl_tb', 'bl_tidebinder', 'freeze_buildup', 'increased', 30)] },
      { id: 'bl_arcane_loan', name: 'Arcane Loan', upside: '+1 Max Energy and +50 Gold', downside: 'Lose 1 Max Energy after Act 3', maxEnergyDelta: 1, gold: 50 },
      { id: 'bl_battery', name: 'Voltaic Battery', upside: '+30% Electrocute Buildup', downside: '-5 Max HP', maxHpDelta: -5, modifiers: [mod('bl_bt', 'bl_battery', 'electrocute_buildup', 'increased', 30)] },
    ],
  }),
  AncientSchema.parse({
    id: 'anc_xibaqua', act: 3, name: 'Xibaqua, Vaal Whisper',
    blessings: [
      { id: 'bl_bloodletter', name: 'Bloodletter', upside: '+35% Bleed and Poison damage', downside: 'Lifetap: all cards cost 1 HP per Energy', modifiers: [mod('bl_bl_b', 'bl_bloodletter', 'bleed_damage', 'increased', 35), mod('bl_bl_p', 'bl_bloodletter', 'poison_damage', 'increased', 35)] },
      { id: 'bl_dark_bargain', name: 'Dark Bargain', upside: '+45% increased damage', downside: 'Start every combat with 1 random card afflicted', modifiers: [mod('bl_db', 'bl_dark_bargain', 'damage', 'increased', 45)] },
      { id: 'bl_ascendant_mind', name: 'Ascendant Mind', upside: '+2 Ascendancy-like energy: +2 Max Energy', downside: '-20% healing received', maxEnergyDelta: 2, modifiers: [mod('bl_am', 'bl_ascendant_mind', 'healing', 'more', -20)] },
    ],
  }),
  AncientSchema.parse({
    id: 'anc_thrax', act: 3, name: 'Thraxos, Shard of the Spire',
    blessings: [
      { id: 'bl_shardfang', name: 'Shardfang', upside: '+30% Chaos damage', downside: '-15% Ailment buildup', modifiers: [mod('bl_sf', 'bl_shardfang', 'chaos_damage', 'increased', 30)] },
      { id: 'bl_eternal_guard', name: 'Eternal Guard', upside: '+30% Guard gain', downside: '-10 Max HP', maxHpDelta: -10, modifiers: [mod('bl_eg', 'bl_eternal_guard', 'guard_gain', 'increased', 30)] },
      { id: 'bl_spire_mark', name: 'Spire Mark', upside: '+1 Passive Point now', downside: '-25% Gold gained', passivePoint: 0, modifiers: [mod('bl_sm', 'bl_spire_mark', 'gold_gain', 'more', -25)] },
    ],
  }),
];

export const AFFLICTIONS: AfflictionDef[] = [
  AfflictionDefSchema.parse({ id: 'aff_corroded', name: 'Corroded', penalty: 'Exhausts after 2 plays', }),
  AfflictionDefSchema.parse({ id: 'aff_mana_siphoned', name: 'Mana Siphoned', penalty: '+1 Energy cost' }),
  AfflictionDefSchema.parse({ id: 'aff_grievous', name: 'Grievous Wound', penalty: 'Deals 4 damage to you when played' }),
  AfflictionDefSchema.parse({ id: 'aff_soulbound', name: 'Soulbound', penalty: 'Cannot be discarded — Retains', retain: true }),
  AfflictionDefSchema.parse({ id: 'aff_silenced', name: 'Silenced', penalty: 'Unplayable', unplayable: true }),
  AfflictionDefSchema.parse({ id: 'aff_volatile', name: 'Volatile', penalty: 'Deals 3 self-damage at end of turn while in hand', damageOnTurnEnd: 3 }),
];

