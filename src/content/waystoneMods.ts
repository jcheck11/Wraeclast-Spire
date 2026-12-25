import { WaystoneModSchema, type WaystoneMod } from './schema';

function wm(id: string, name: string, slot: 'prefix' | 'suffix', effect: string, shardBonusPct: number): WaystoneMod {
  return WaystoneModSchema.parse({ id, name, slot, effect, shardBonusPct });
}

export const WAYSTONE_MODS: WaystoneMod[] = [
  wm('mod_extra_fire', 'Burning', 'prefix', 'Enemies deal +18% of Physical damage as extra Fire', 10),
  wm('mod_extra_cold', 'Freezing', 'prefix', 'Enemies deal +18% of Physical damage as extra Cold', 10),
  wm('mod_extra_light', 'Shocking', 'prefix', 'Enemies deal +18% of Physical damage as extra Lightning', 10),
  wm('mod_ailment_thresh', 'Unstoppable', 'prefix', 'Enemies have +35% Ailment Threshold', 12),
  wm('mod_enemy_es', 'Wardens', 'prefix', 'All enemies start combat with Energy Shield equal to 20% Max HP', 12),
  wm('mod_enemy_armor', 'Armored', 'prefix', 'All enemies gain +15 Armor', 10),
  wm('mod_enemy_res', 'Elemental Equilibrium', 'prefix', 'All enemies gain +25% Elemental & Chaos Resistance', 12),
  wm('mod_boss_guard', 'Fortified Lords', 'prefix', 'Elites and Bosses gain 10 Guard at the start of every turn', 15),
  wm('mod_enrage', 'Bloodlust', 'prefix', 'Enemies deal +25% More damage when below 40% HP', 12),
  wm('mod_less_flask', 'Drought', 'suffix', 'Kills restore 10 Flask Charges instead of 15', 10),
  wm('mod_less_heal', 'Smothering', 'suffix', 'Campfire Rest heals 20% Max HP instead of 30%', 10),
  wm('mod_afflict_start', 'Cursed Ground', 'suffix', 'Start every combat with 1 random card afflicted with Mana Siphoned (+1 Energy)', 15),
  wm('mod_volatile_elites', 'Volatile', 'suffix', 'Slaying an Elite deals 6 Fire damage to the player (mitigated normally)', 12),
  wm('mod_less_guard', 'Vulnerability', 'suffix', 'Player gains 15% Less Guard from Skill Cards', 15),
  wm('mod_spirit_tax', 'Oppressive Aura', 'suffix', '-15 Max Spirit for the run', 15),
  wm('mod_merchant_tax', 'Scarcity', 'suffix', 'Merchant prices increased by 25%', 10),
  wm('mod_dodge_tax', 'Heavy Ground', 'suffix', 'Dodge Roll can only be used once every 2 turns', 12),
  wm('mod_double_afflict', 'Hexproof Foes', 'suffix', 'Enemy Card Afflictions apply to 1 additional card', 15),
];

export const WAYSTONE_PREFIXES = WAYSTONE_MODS.filter((m) => m.slot === 'prefix');
export const WAYSTONE_SUFFIXES = WAYSTONE_MODS.filter((m) => m.slot === 'suffix');
