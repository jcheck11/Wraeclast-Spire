import { z } from 'zod';
import { ItemDefSchema, AffixDefSchema, type ItemDef } from './schema';
import { mod } from './cards/helpers';

type ItemInput = Omit<z.input<typeof ItemDefSchema>, 'modifiers' | 'affixCount'> & { modifiers?: z.input<typeof ItemDefSchema>['modifiers'] };

function item(input: ItemInput): ItemDef {
  return ItemDefSchema.parse({ unique: false, affixCount: 2, modifiers: [], ...input } as ItemInput);
}

export const BASE_ITEMS: ItemDef[] = [
  item({ id: 'w_iron_maul', name: 'Iron Maul', slot: 'weapon', modifiers: [mod('w_im', 'w_iron_maul', 'damage', 'increased', 10)], text: '+10% increased damage.' }),
  item({ id: 'w_bone_wand', name: 'Bone Wand', slot: 'weapon', modifiers: [mod('w_bw', 'w_bone_wand', 'spell_damage', 'increased', 12)], text: '+12% increased Spell damage.' }),
  item({ id: 'w_hunting_crossbow', name: 'Hunting Crossbow', slot: 'weapon', modifiers: [mod('w_hc', 'w_hunting_crossbow', 'damage', 'increased', 10, { requiredTags: ['Projectile'] })], text: '+10% increased Projectile damage.' }),
  item({ id: 'a_riad_plate', name: 'Rusted Plate', slot: 'armor', modifiers: [mod('a_rp', 'a_riad_plate', 'armor', 'flat', 4)], text: '+4 Armor.' }),
  item({ id: 'a_shaded_vestments', name: 'Shaded Vestments', slot: 'armor', modifiers: [mod('a_sv', 'a_shaded_vestments', 'max_es', 'flat', 8)], text: '+8 Max Energy Shield.' }),
  item({ id: 'a_skirmish_coat', name: 'Skirmish Coat', slot: 'armor', modifiers: [mod('a_sc', 'a_skirmish_coat', 'dodge', 'flat', 1)], text: '+1 starting Evasion charge.' }),
  item({ id: 'am_amber_amulet', name: 'Amber Amulet', slot: 'amulet', modifiers: [mod('am_aa', 'am_amber_amulet', 'max_hp', 'flat', 12)], text: '+12 Max HP.' }),
  item({ id: 'am_cobalt_amulet', name: 'Cobalt Amulet', slot: 'amulet', modifiers: [mod('am_ca', 'am_cobalt_amulet', 'max_es', 'flat', 10)], text: '+10 Max Energy Shield.' }),
  item({ id: 'r_signet_might', name: 'Signet of Might', slot: 'ring', modifiers: [mod('r_sm', 'r_signet_might', 'damage', 'increased', 8)], text: '+8% increased damage.' }),
  item({ id: 'r_warding_band', name: 'Warding Band', slot: 'ring', modifiers: [mod('r_wb', 'r_warding_band', 'guard_gain', 'increased', 15)], text: '+15% increased Guard gain.' }),
  item({ id: 'f_sanctified_vial', name: 'Sanctified Vial', slot: 'life_flask', flask: { maxCharges: 30, chargesPerUse: 10, restore: 20 }, text: 'Life Flask: restores 20 HP.' }),
  item({ id: 'f_greater_vial', name: 'Greater Sanctified Vial', slot: 'life_flask', flask: { maxCharges: 40, chargesPerUse: 10, restore: 32 }, text: 'Life Flask: restores 32 HP.' }),
  item({ id: 'f_quartz_flask', name: 'Quartz Flask', slot: 'utility_flask', flask: { maxCharges: 30, chargesPerUse: 10, utilityBuff: 'armor', utilityArmor: 20 }, text: 'Utility Flask: +20 Armor for 1 turn.' }),
  item({ id: 'f_azurite_flask', name: 'Azurite Flask', slot: 'utility_flask', flask: { maxCharges: 30, chargesPerUse: 10, utilityBuff: 'energy', utilityEnergy: 1 }, text: 'Utility Flask: +1 Energy this turn.' }),
  item({ id: 'f_verdant_flask', name: 'Verdant Flask', slot: 'utility_flask', flask: { maxCharges: 30, chargesPerUse: 10, utilityBuff: 'ailment', utilityAilment: 40, cures: ['bleed', 'poison'] }, text: 'Utility Flask: +40% Ailment Buildup, cures Bleed/Poison.' }),
  item({ id: 'f_ember_flask', name: 'Ember Flask', slot: 'utility_flask', flask: { maxCharges: 30, chargesPerUse: 10, utilityBuff: 'armor', utilityArmor: 10 }, text: 'Utility Flask: +10 Armor for 1 turn.' }),
];

export const UNIQUE_ITEMS: ItemDef[] = [
  item({ id: 'u_meginords_girdle', name: "Megi's Girdle of the Colossus", slot: 'armor', unique: true, modifiers: [mod('u_mg_hp', 'u_meginords_girdle', 'max_hp', 'flat', 25), mod('u_mg_str', 'u_meginords_girdle', 'damage', 'increased', 10, { requiredTags: ['Melee'] })], text: '+25 Max HP, +10% Melee damage.' }),
  item({ id: 'u_kaoms_heart', name: "Kaom's Cauterizing Heart", slot: 'armor', unique: true, modifiers: [mod('u_kh_hp', 'u_kaoms_heart', 'max_hp', 'flat', 50), mod('u_kh_es', 'u_kaoms_heart', 'max_es_pct', 'more', -50)], text: '+50 Max HP, 50% Less Max ES.' }),
  item({ id: 'u_shavronnes_wrapping', name: "Shavronne's Soulsilk", slot: 'armor', unique: true, modifiers: [mod('u_sw_es', 'u_shavronnes_wrapping', 'max_es_pct', 'increased', 40)], text: '+40% increased Max ES.' }),
  item({ id: 'u_brinekings_harness', name: "The Brine King's Harness", slot: 'armor', unique: true, modifiers: [mod('u_bk_cold', 'u_brinekings_harness', 'cold_res', 'flat', 30), mod('u_bk_dmg', 'u_brinekings_harness', 'damage', 'increased', 15, { requiredTags: ['Cold'] })], text: '+30% Cold Res, +15% Cold damage.' }),
  item({ id: 'u_doomfletch', name: 'Doomfletchine Harbinger', slot: 'weapon', unique: true, modifiers: [mod('u_df', 'u_doomfletch', 'elemental_equal', 'flat', 60)], text: 'Adds damage equal to 60% of Physical as each element.' }),
  item({ id: 'u_heavens_wraith', name: "Heaven's Wraith", slot: 'weapon', unique: true, modifiers: [mod('u_hw_crit', 'u_heavens_wraith', 'crit_chance', 'flat', 10), mod('u_hw_cd', 'u_heavens_wraith', 'crit_dmg', 'increased', 30)], text: '+10% Crit Chance, +30% Crit Multiplier.' }),
  item({ id: 'u_brutus_leash', name: "Brutus' Shattered Leash", slot: 'weapon', unique: true, modifiers: [mod('u_bl_stun', 'u_brutus_leash', 'stun_buildup', 'more', 40)], text: '+40% More Stun Buildup.' }),
  item({ id: 'u_malachais_loop', name: "Malachai's Loop", slot: 'ring', unique: true, modifiers: [mod('u_ml_shock', 'u_malachais_loop', 'electrocute_buildup', 'more', 35)], text: '+35% More Electrocute Buildup.' }),
  item({ id: 'u_doryanis_catalyst', name: "Doryani's Catalyst", slot: 'ring', unique: true, modifiers: [mod('u_dc_ail', 'u_doryanis_catalyst', 'ailment_damage', 'increased', 25)], text: '+25% increased Ailment damage.' }),
  item({ id: 'u_volls_devotion', name: "Voll's Devotion", slot: 'amulet', unique: true, modifiers: [mod('u_vd_guard', 'u_volls_devotion', 'guard_gain', 'increased', 30)], text: '+30% Guard gain, +6 Guard on Ailment triggered.' }),
  item({ id: 'u_atslis_mortuary', name: "Atziri's Mortuary Urn", slot: 'amulet', unique: true, modifiers: [mod('u_am_doom', 'u_atslis_mortuary', 'doom_gain', 'increased', 50)], text: '+50% increased Doom application.' }),
  item({ id: 'u_the_red_blade', name: 'The Redblade Banner', slot: 'amulet', unique: true, modifiers: [mod('u_rb_bleed', 'u_the_red_blade', 'bleed_damage', 'increased', 50)], text: '+50% increased Bleed damage.' }),
  item({ id: 'u_chitus_tonic', name: "Chitus' Bottomless Tonic", slot: 'utility_flask', unique: true, flask: { maxCharges: 60, chargesPerUse: 10, utilityBuff: 'armor', utilityArmor: 30 }, text: 'Utility Flask: +30 Armor, 60 charges.' }),
  item({ id: 'u_zerphis_heart', name: "Zerphi's Last Gift", slot: 'life_flask', unique: true, flask: { maxCharges: 40, chargesPerUse: 10, restore: 28 }, text: 'Life Flask: restores 28 HP and grants +2 Energy.' }),
  item({ id: 'u_sanguine_gambol', name: 'The Sanguine Gambol', slot: 'ring', unique: true, modifiers: [mod('u_sg_lifesteal', 'u_sanguine_gambol', 'heal_on_kill', 'flat', 3)], text: 'Kills heal 3 HP.' }),
];

export interface AffixDefz {
  id: string;
  name: string;
  isPrefix: boolean;
  onCard: boolean;
  onGear: boolean;
  modifiers: ReturnType<typeof mod>[];
}

export const AFFIX_POOL = [
  AffixDefSchema.parse({ id: 'afx_cruel', name: 'Cruel', isPrefix: true, onCard: true, onGear: true, modifiers: [mod('afx_cr', 'afx_cruel', 'damage', 'increased', 15)] }),
  AffixDefSchema.parse({ id: 'afx_heavy', name: 'Heavy', isPrefix: true, onCard: true, onGear: true, modifiers: [mod('afx_hv', 'afx_heavy', 'damage', 'flat', 2)] }),
  AffixDefSchema.parse({ id: 'afx_earthquake', name: 'Seismic', isPrefix: true, onCard: true, onGear: false, modifiers: [mod('afx_eq', 'afx_earthquake', 'stun_buildup', 'increased', 30)] }),
  AffixDefSchema.parse({ id: 'afx_glacial', name: 'Glacial', isPrefix: true, onCard: true, onGear: true, modifiers: [mod('afx_gl', 'afx_glacial', 'freeze_buildup', 'increased', 30)] }),
  AffixDefSchema.parse({ id: 'afx_conductive', name: 'Conductive', isPrefix: true, onCard: true, onGear: true, modifiers: [mod('afx_cd', 'afx_conductive', 'electrocute_buildup', 'increased', 30)] }),
  AffixDefSchema.parse({ id: 'afx_prudent', name: 'Prudent', isPrefix: false, onCard: true, onGear: true, modifiers: [mod('afx_pr', 'afx_prudent', 'guard_gain', 'increased', 20)] }),
  AffixDefSchema.parse({ id: 'afx_faceted', name: 'Faceted', isPrefix: false, onCard: true, onGear: true, modifiers: [mod('afx_fc', 'afx_faceted', 'crit_chance', 'flat', 4)] }),
  AffixDefSchema.parse({ id: 'afx_vital', name: 'Vital', isPrefix: false, onCard: false, onGear: true, modifiers: [mod('afx_vt', 'afx_vital', 'max_hp', 'flat', 10)] }),
  AffixDefSchema.parse({ id: 'afx_warded', name: 'Warded', isPrefix: false, onCard: false, onGear: true, modifiers: [mod('afx_wd', 'afx_warded', 'max_es', 'flat', 8)] }),
  AffixDefSchema.parse({ id: 'afx_embered', name: 'Embered', isPrefix: true, onCard: true, onGear: true, modifiers: [mod('afx_em', 'afx_embered', 'fire_damage', 'increased', 20)] }),
  AffixDefSchema.parse({ id: 'afx_venomed', name: 'Venomed', isPrefix: true, onCard: true, onGear: true, modifiers: [mod('afx_vn', 'afx_venomed', 'poison_damage', 'increased', 25)] }),
  AffixDefSchema.parse({ id: 'afx_brutal', name: 'Brutal', isPrefix: true, onCard: true, onGear: true, modifiers: [mod('afx_bt', 'afx_brutal', 'crit_dmg', 'increased', 25)] }),
];

export const ALL_ITEMS = [...BASE_ITEMS, ...UNIQUE_ITEMS];
export const ITEM_BY_ID: Record<string, ItemDef> = Object.fromEntries(ALL_ITEMS.map((i) => [i.id, i]));
export const AFFIX_BY_ID: Record<string, typeof AFFIX_POOL[number]> = Object.fromEntries(AFFIX_POOL.map((a) => [a.id, a]));
