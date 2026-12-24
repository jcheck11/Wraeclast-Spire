import type { WaystoneModDefinition } from './definitions';

export const waystoneMods: WaystoneModDefinition[] = [
  // Prefixes (9)
  { id: 'mod_extra_fire', name: 'Burning', slot: 'prefix', description: 'Enemies deal +18% of Physical damage as extra Fire', effect: 'extra_fire', rewardBonus: 10 },
  { id: 'mod_extra_cold', name: 'Freezing', slot: 'prefix', description: 'Enemies deal +18% of Physical damage as extra Cold', effect: 'extra_cold', rewardBonus: 10 },
  { id: 'mod_extra_light', name: 'Shocking', slot: 'prefix', description: 'Enemies deal +18% of Physical damage as extra Lightning', effect: 'extra_lightning', rewardBonus: 10 },
  { id: 'mod_ailment_thresh', name: 'Unstoppable', slot: 'prefix', description: 'Enemies have +35% Ailment Threshold', effect: 'ailment_threshold', rewardBonus: 12 },
  { id: 'mod_enemy_es', name: 'Wardens', slot: 'prefix', description: 'All enemies start combat with Energy Shield equal to 20% Max HP', effect: 'enemy_es', rewardBonus: 12 },
  { id: 'mod_enemy_armor', name: 'Armored', slot: 'prefix', description: 'All enemies gain +15 Armor', effect: 'enemy_armor', rewardBonus: 10 },
  { id: 'mod_enemy_res', name: 'Elemental Equilibrium', slot: 'prefix', description: 'All enemies gain +25% Elemental & Chaos Resistance', effect: 'enemy_res', rewardBonus: 12 },
  { id: 'mod_boss_guard', name: 'Fortified Lords', slot: 'prefix', description: 'Elites and Bosses gain 10 Guard at the start of every turn', effect: 'boss_guard', rewardBonus: 15 },
  { id: 'mod_enrage', name: 'Bloodlust', slot: 'prefix', description: 'Enemies deal +25% More damage when below 40% HP', effect: 'enrage', rewardBonus: 12 },

  // Suffixes (9)
  { id: 'mod_less_flask', name: 'Drought', slot: 'suffix', description: 'Kills restore 10 Flask Charges instead of 15', effect: 'less_flask', rewardBonus: 10 },
  { id: 'mod_less_heal', name: 'Smothering', slot: 'suffix', description: 'Campfire Rest heals 20% Max HP instead of 30%', effect: 'less_heal', rewardBonus: 10 },
  { id: 'mod_afflict_start', name: 'Cursed Ground', slot: 'suffix', description: 'Start every combat with 1 random card afflicted with Mana Siphoned (+1 Energy)', effect: 'afflict_start', rewardBonus: 15 },
  { id: 'mod_volatile_elites', name: 'Volatile', slot: 'suffix', description: 'Slaying an Elite deals 6 Fire damage to the player', effect: 'volatile_elites', rewardBonus: 12 },
  { id: 'mod_less_guard', name: 'Vulnerability', slot: 'suffix', description: 'Player gains 15% Less Guard from Skill Cards', effect: 'less_guard', rewardBonus: 15 },
  { id: 'mod_spirit_tax', name: 'Oppressive Aura', slot: 'suffix', description: '-15 Max Spirit for the run', effect: 'spirit_tax', rewardBonus: 15 },
  { id: 'mod_merchant_tax', name: 'Scarcity', slot: 'suffix', description: 'Merchant prices increased by 25%', effect: 'merchant_tax', rewardBonus: 10 },
  { id: 'mod_dodge_tax', name: 'Heavy Ground', slot: 'suffix', description: 'Dodge Roll can only be used once every 2 turns', effect: 'dodge_tax', rewardBonus: 12 },
  { id: 'mod_double_afflict', name: 'Hexproof Foes', slot: 'suffix', description: 'Enemy Card Afflictions apply to 1 additional card', effect: 'double_afflict', rewardBonus: 15 },
];

export function getWaystoneModDef(id: string): WaystoneModDefinition {
  const def = waystoneMods.find((m) => m.id === id);
  if (!def) throw new Error(`Unknown waystone mod: ${id}`);
  return def;
}
