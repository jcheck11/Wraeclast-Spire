import type { AncientDefinition, EventDefinition, ArchiveUpgradeDefinition } from './definitions';

export const ancients: AncientDefinition[] = [
  {
    id: 'ancient_mire', name: 'The Mire Mother\'s Echo', act: 1, biomeVariant: 'A',
    description: 'A ghostly presence rises from the swamp waters, offering power at a price.',
    blessings: [
      { id: 'bless_mire_hp', name: 'Bog Vitality', description: 'The swamp fills your lungs with strange energy.', upside: '+15 Max HP', downside: 'Start each combat with 1 Corroded card', modifiers: [{ id: 'mire_hp', source: 'blessing', stat: 'max_hp', op: 'flat', value: 15 }], specialEffect: 'start_corroded' },
      { id: 'bless_mire_energy', name: 'Primordial Surge', description: 'Raw energy courses through you.', upside: '+1 Max Energy', downside: 'Start each combat with 2 Corroded cards in draw pile', modifiers: [{ id: 'mire_energy', source: 'blessing', stat: 'max_energy', op: 'flat', value: 1 }], specialEffect: 'start_2_corroded' },
      { id: 'bless_mire_chaos', name: 'Blighted Power', description: 'Embrace the corruption.', upside: '+30% More Chaos damage', downside: '-10 Max HP', modifiers: [{ id: 'mire_chaos', source: 'blessing', stat: 'chaos_damage', op: 'more', value: 30 }, { id: 'mire_chaos_hp', source: 'blessing', stat: 'max_hp', op: 'flat', value: -10 }], specialEffect: 'chaos_boost' },
    ],
  },
  {
    id: 'ancient_ossuary', name: 'The Bone Collector', act: 1, biomeVariant: 'B',
    description: 'A skeletal figure rattles its collection of bones, each whispering a different bargain.',
    blessings: [
      { id: 'bless_oss_es', name: 'Ossuary Ward', description: 'Bones weave themselves into a protective shield.', upside: '+20 Max Energy Shield', downside: '-10 Max HP', modifiers: [{ id: 'oss_es', source: 'blessing', stat: 'max_es', op: 'flat', value: 20 }, { id: 'oss_es_hp', source: 'blessing', stat: 'max_hp', op: 'flat', value: -10 }], specialEffect: 'es_boost' },
      { id: 'bless_oss_doom', name: 'Death\'s Favor', description: 'Death itself takes notice of you.', upside: 'Attacks apply +1 Doom', downside: 'Enemies have +15% Ailment Threshold', modifiers: [{ id: 'oss_doom', source: 'blessing', stat: 'doom_on_hit', op: 'flat', value: 1 }], specialEffect: 'doom_boost' },
      { id: 'bless_oss_gold', name: 'Grave Robber', description: 'The dead have no need for gold.', upside: '+100 starting Gold', downside: 'Merchants charge +25% more', modifiers: [{ id: 'oss_gold', source: 'blessing', stat: 'starting_gold', op: 'flat', value: 100 }], specialEffect: 'merchant_tax' },
    ],
  },
  {
    id: 'ancient_ash', name: 'The Phoenix Spark', act: 2, biomeVariant: 'A',
    description: 'A bird of living flame circles overhead, its shadow burning patterns into the ground.',
    blessings: [
      { id: 'bless_ash_fire', name: 'Eternal Flame', description: 'Fire burns within your veins.', upside: '+25% More Fire damage', downside: 'Take 2 Fire damage at the start of each combat', modifiers: [{ id: 'ash_fire', source: 'blessing', stat: 'fire_damage', op: 'more', value: 25 }], specialEffect: 'start_burn' },
      { id: 'bless_ash_speed', name: 'Phoenix Speed', description: 'Move like wildfire.', upside: '+1 Evasion Charge at combat start', downside: '-10% Max HP', modifiers: [{ id: 'ash_speed', source: 'blessing', stat: 'start_evasion', op: 'flat', value: 1 }, { id: 'ash_speed_hp', source: 'blessing', stat: 'max_hp', op: 'more', value: -10 }], specialEffect: 'evasion_start' },
      { id: 'bless_ash_rebirth', name: 'Rebirth', description: 'Death is temporary.', upside: 'First lethal hit each combat leaves you at 1 HP', downside: 'Healing is 50% less effective', modifiers: [], specialEffect: 'phoenix_rebirth' },
    ],
  },
  {
    id: 'ancient_foundry', name: 'The Drowned Engineer', act: 2, biomeVariant: 'B',
    description: 'A waterlogged figure offers mechanical enhancements from its submerged workshop.',
    blessings: [
      { id: 'bless_foundry_armor', name: 'Mechanical Plating', description: 'Bolts and gears reinforce your body.', upside: '+10 Armor', downside: '-5% Movement (Dodge costs +1 Energy)', modifiers: [{ id: 'foundry_armor', source: 'blessing', stat: 'armor', op: 'flat', value: 10 }], specialEffect: 'dodge_tax' },
      { id: 'bless_foundry_ammo', name: 'Infinite Magazine', description: 'Ammo feeds itself.', upside: '+2 Max Ammo', downside: '-1 card draw per turn', modifiers: [{ id: 'foundry_ammo', source: 'blessing', stat: 'max_ammo', op: 'flat', value: 2 }], specialEffect: 'draw_reduction' },
      { id: 'bless_foundry_crit', name: 'Precision Calibration', description: 'Every shot is calculated.', upside: '+15% Crit Chance', downside: '-20% Crit Multiplier', modifiers: [{ id: 'foundry_crit', source: 'blessing', stat: 'crit_chance', op: 'flat', value: 15 }, { id: 'foundry_critdmg', source: 'blessing', stat: 'crit_mult', op: 'flat', value: -20 }], specialEffect: 'crit_tradeoff' },
    ],
  },
  {
    id: 'ancient_vaal', name: 'The Vaal Whisper', act: 3, biomeVariant: 'A',
    description: 'A voice from beyond reality offers ultimate power at the ultimate price.',
    blessings: [
      { id: 'bless_vaal_power', name: 'Corrupted Might', description: 'Vaal power flows through you.', upside: '+40% More damage', downside: 'Take 3 self-damage per card played', modifiers: [{ id: 'vaal_power', source: 'blessing', stat: 'damage', op: 'more', value: 40 }], specialEffect: 'self_damage_per_card' },
      { id: 'bless_vaal_energy', name: 'Void Energy', description: 'Energy from nothing.', upside: '+2 Max Energy', downside: '-20 Max HP', modifiers: [{ id: 'vaal_energy', source: 'blessing', stat: 'max_energy', op: 'flat', value: 2 }, { id: 'vaal_energy_hp', source: 'blessing', stat: 'max_hp', op: 'flat', value: -20 }], specialEffect: 'energy_boost' },
      { id: 'bless_vaal_immortal', name: 'Corrupted Flesh', description: 'Your body is no longer your own.', upside: 'Immune to Chaos damage', downside: 'Healing received is halved', modifiers: [{ id: 'vaal_chaos_immune', source: 'blessing', stat: 'chaos_immune', op: 'override', value: 1 }], specialEffect: 'chaos_immune' },
    ],
  },
  {
    id: 'ancient_spire', name: 'The Shattered Echo', act: 3, biomeVariant: 'B',
    description: 'A fractured version of yourself offers knowledge from a failed timeline.',
    blessings: [
      { id: 'bless_spire_time', name: 'Temporal Edge', description: 'You have done this before.', upside: 'Draw +1 card per turn', downside: 'Enemies have +20% HP', modifiers: [{ id: 'spire_draw', source: 'blessing', stat: 'draw_per_turn', op: 'flat', value: 1 }], specialEffect: 'draw_boost' },
      { id: 'bless_spire_power', name: 'Forgotten Technique', description: 'Muscle memory from another life.', upside: '+20% More damage with your first card each turn', downside: 'Cards cost +1 Energy (min 1)', modifiers: [], specialEffect: 'first_card_boost' },
      { id: 'bless_spire_fate', name: 'Defy Fate', description: 'You refuse your destined end.', upside: '+30 Max HP', downside: 'Gain 1 Affliction card at combat start', modifiers: [{ id: 'spire_hp', source: 'blessing', stat: 'max_hp', op: 'flat', value: 30 }], specialEffect: 'start_affliction' },
    ],
  },
];

export const events: EventDefinition[] = [
  // Act 1 Events (5)
  { id: 'evt_mire_shrine', act: 1, title: 'Sunken Shrine', description: 'A moss-covered shrine pulses with faint energy beneath the murky water.', options: [
    { label: 'Pray at the shrine', description: 'Offer your devotion', upside: 'Heal 20 HP', downside: 'Lose 25 Gold', effects: [{ kind: 'heal', value: 20, description: 'Heal 20 HP' }, { kind: 'gold', value: -25, description: 'Lose 25 Gold' }] },
    { label: 'Desecrate the shrine', description: 'Take what you want', upside: 'Gain 50 Gold', downside: 'Gain a Curse card', effects: [{ kind: 'gold', value: 50, description: 'Gain 50 Gold' }, { kind: 'curse_card', value: 1, description: 'Gain a Curse' }] },
    { label: 'Leave it alone', description: 'Some things are best left undisturbed', upside: 'Nothing', downside: 'Nothing', effects: [] },
  ]},
  { id: 'evt_ossuary_mirror', act: 1, title: 'Mirror of Bones', description: 'A mirror made from polished bone shows a version of yourself that made different choices.', options: [
    { label: 'Gaze into the mirror', description: 'Learn from your alternate self', upside: 'Gain a random Rare card', downside: 'Lose 10 Max HP', effects: [{ kind: 'card', value: 1, description: 'Gain Rare card' }, { kind: 'max_hp', value: -10, description: 'Lose 10 Max HP' }] },
    { label: 'Smash the mirror', description: 'Seven years bad luck', upside: 'Gain 30 Gold from the shards', downside: 'Take 8 damage', effects: [{ kind: 'gold', value: 30, description: 'Gain 30 Gold' }, { kind: 'hp', value: -8, description: 'Take 8 damage' }] },
    { label: 'Walk away', description: 'You dont want to see', upside: 'Nothing', downside: 'Nothing', effects: [] },
  ]},
  { id: 'evt_wandering_merchant', act: 1, title: 'Wandering Merchant', description: 'A hooded figure offers a deal too good to be true.', options: [
    { label: 'Buy the mystery box (40 Gold)', description: 'What could be inside?', upside: 'Gain a random Unique item', downside: 'Lose 40 Gold', effects: [{ kind: 'gold', value: -40, description: 'Lose 40 Gold' }, { kind: 'relic', value: 1, description: 'Gain Unique item' }] },
    { label: 'Sell some blood (gain 30 Gold)', description: 'The merchant pays well for blood', upside: 'Gain 30 Gold', downside: 'Lose 12 HP', effects: [{ kind: 'gold', value: 30, description: 'Gain 30 Gold' }, { kind: 'hp', value: -12, description: 'Lose 12 HP' }] },
    { label: 'Decline', description: 'Not today', upside: 'Nothing', downside: 'Nothing', effects: [] },
  ]},
  { id: 'evt_ancient_tree', act: 1, title: 'The Ancient Tree', description: 'A massive tree blocks the path, its fruits glowing with strange light.', options: [
    { label: 'Eat the fruit', description: 'It looks delicious', upside: '+5 Max HP permanently', downside: 'Gain a Quest card', effects: [{ kind: 'max_hp', value: 5, description: '+5 Max HP' }, { kind: 'quest_card', value: 1, description: 'Gain Quest card' }] },
    { label: 'Rest under the tree', description: 'Take a moment to recover', upside: 'Heal 30% Max HP', downside: 'Nothing', effects: [{ kind: 'heal', value: 30, description: 'Heal 30% Max HP' }] },
    { label: 'Chop it down', description: 'You need the wood', upside: 'Gain 2 Currency Orbs', downside: 'Take 10 damage from falling debris', effects: [{ kind: 'currency', value: 2, currencyId: 'transmute', description: 'Gain 2 Transmute Orbs' }, { kind: 'hp', value: -10, description: 'Take 10 damage' }] },
  ]},
  { id: 'evt_gambler_ghost', act: 1, title: 'The Gambler\'s Ghost', description: 'A translucent figure rattles dice in a cup, watching you expectantly.', options: [
    { label: 'Bet 50 Gold', description: 'Double or nothing', upside: '50% chance to win 100 Gold', downside: '50% chance to lose 50 Gold', effects: [{ kind: 'gold', value: 50, description: 'Gamble 50 Gold' }] },
    { label: 'Bet 20 HP', description: 'Blood is the ultimate currency', upside: '50% chance to heal 40 HP', downside: '50% chance to lose 20 HP', effects: [{ kind: 'hp', value: 20, description: 'Gamble 20 HP' }] },
    { label: 'Walk away', description: 'The house always wins', upside: 'Nothing', downside: 'Nothing', effects: [] },
  ]},

  // Act 2 Events (5)
  { id: 'evt_forge', act: 2, title: 'The Living Forge', description: 'A forge burns with green fire, its anvil stained with something dark.', options: [
    { label: 'Temper your weapon', description: 'Strike while the iron is hot', upside: 'Upgrade a card to Rare', downside: 'Lose 15 HP', effects: [{ kind: 'hp', value: -15, description: 'Lose 15 HP' }, { kind: 'card', value: 1, description: 'Upgrade card' }] },
    { label: 'Quench your wounds', description: 'The steam might heal', upside: 'Heal 25 HP', downside: 'Gain a Burn card', effects: [{ kind: 'heal', value: 25, description: 'Heal 25 HP' }, { kind: 'curse_card', value: 1, description: 'Gain Burn card' }] },
    { label: 'Salvage materials', description: 'Take what you can', upside: 'Gain a Jeweller\'s Orb', downside: 'Take 10 damage', effects: [{ kind: 'currency', value: 1, currencyId: 'jeweller', description: 'Gain Jeweller\'s Orb' }, { kind: 'hp', value: -10, description: 'Take 10 damage' }] },
  ]},
  { id: 'evt_drowned_bell', act: 2, title: 'The Drowned Bell', description: 'A massive bell hangs beneath the water, still ringing silently.', options: [
    { label: 'Dive to the bell', description: 'Answer its call', upside: 'Gain a Spirit Card', downside: 'Lose 20% Max HP', effects: [{ kind: 'relic', value: 1, description: 'Gain Spirit Card' }, { kind: 'max_hp', value: -20, description: 'Lose 20% Max HP' }] },
    { label: 'Ring the bell from shore', description: 'Use a rope', upside: 'All enemies in next combat start Weak', downside: 'Lose 30 Gold (rope cost)', effects: [{ kind: 'gold', value: -30, description: 'Lose 30 Gold' }] },
    { label: 'Cover your ears and leave', description: 'The sound drives you mad', upside: 'Nothing', downside: 'Nothing', effects: [] },
  ]},
  { id: 'evt_blood_altar', act: 2, title: 'Altar of Blood', description: 'A stone altar covered in fresh offerings. It hungers.', options: [
    { label: 'Offer 15 HP', description: 'Feed the altar', upside: '+1 Max Energy for next combat', downside: 'Lose 15 HP', effects: [{ kind: 'hp', value: -15, description: 'Lose 15 HP' }] },
    { label: 'Offer a card', description: 'Sacrifice a part of yourself', upside: 'Remove a card from deck + Gain 40 Gold', downside: 'Lose a random card', effects: [{ kind: 'remove_card', value: 1, description: 'Remove random card' }, { kind: 'gold', value: 40, description: 'Gain 40 Gold' }] },
    { label: 'Desecrate the altar', description: 'Take the offerings', upside: 'Gain 60 Gold', downside: 'Gain 2 Curse cards', effects: [{ kind: 'gold', value: 60, description: 'Gain 60 Gold' }, { kind: 'curse_card', value: 2, description: 'Gain 2 Curses' }] },
  ]},
  { id: 'evt_frozen_choir', act: 2, title: 'The Frozen Choir', description: 'Spectral singers frozen in ice, their mouths open in silent song.', options: [
    { label: 'Listen to the song', description: 'Let the music fill you', upside: '+15 Max Energy Shield', downside: 'Gain Frozen Affliction on a card', effects: [{ kind: 'relic', value: 1, description: '+15 Max ES' }, { kind: 'affliction', value: 1, description: 'Gain Affliction' }] },
    { label: 'Shatter the ice', description: 'Free the singers', upside: 'Gain 50 Gold from their gratitude', downside: 'Take 12 Cold damage', effects: [{ kind: 'gold', value: 50, description: 'Gain 50 Gold' }, { kind: 'hp', value: -12, description: 'Take 12 damage' }] },
    { label: 'Steal their treasures', description: 'The dead dont need gold', upside: 'Gain 80 Gold', downside: 'Gain a Curse', effects: [{ kind: 'gold', value: 80, description: 'Gain 80 Gold' }, { kind: 'curse_card', value: 1, description: 'Gain Curse' }] },
  ]},
  { id: 'evt_void_rift', act: 2, title: 'The Void Rift', description: 'A tear in reality whispers promises of power.', options: [
    { label: 'Reach into the rift', description: 'Take what it offers', upside: 'Gain a Vaal Orb', downside: 'Lose 20 HP and gain a Corrupted card', effects: [{ kind: 'currency', value: 1, currencyId: 'vaal', description: 'Gain Vaal Orb' }, { kind: 'hp', value: -20, description: 'Lose 20 HP' }] },
    { label: 'Throw gold into the rift', description: 'Make an offering', upside: '50% chance for a Unique item', downside: 'Lose 50 Gold', effects: [{ kind: 'gold', value: -50, description: 'Lose 50 Gold' }] },
    { label: 'Seal the rift', description: 'Some doors should stay closed', upside: 'Heal 15 HP', downside: 'Nothing', effects: [{ kind: 'heal', value: 15, description: 'Heal 15 HP' }] },
  ]},

  // Act 3 Events (5)
  { id: 'evt_vaal_template', act: 3, title: 'The Vaal Template', description: 'A perfect crystal formation hums with corruptive energy.', options: [
    { label: 'Touch the crystal', description: 'Embrace corruption', upside: 'Corrupt a card for free (Vaal Orb effect)', downside: 'Take 15 self-damage', effects: [{ kind: 'hp', value: -15, description: 'Take 15 damage' }] },
    { label: 'Harvest the crystal', description: 'Craft it into an orb', upside: 'Gain 2 Vaal Orbs', downside: 'Gain 2 Corrupted cards', effects: [{ kind: 'currency', value: 2, currencyId: 'vaal', description: 'Gain 2 Vaal Orbs' }, { kind: 'curse_card', value: 2, description: 'Gain 2 Corrupted' }] },
    { label: 'Destroy the template', description: 'Deny the Vaal', upside: 'Heal to full HP', downside: 'Lose 100 Gold', effects: [{ kind: 'heal', value: 999, description: 'Full heal' }, { kind: 'gold', value: -100, description: 'Lose 100 Gold' }] },
  ]},
  { id: 'evt_last_campfire', act: 3, title: 'The Last Campfire', description: 'A warm fire burns against the encroaching darkness. Someone has left supplies.', options: [
    { label: 'Rest by the fire', description: 'Recover your strength', upside: 'Heal 40% Max HP', downside: 'Nothing', effects: [{ kind: 'heal', value: 40, description: 'Heal 40% Max HP' }] },
    { label: 'Take the supplies', description: 'You need them more', upside: 'Gain 2 random Currency Orbs', downside: 'Gain a Guilt Curse', effects: [{ kind: 'currency', value: 2, currencyId: 'chaos', description: 'Gain 2 Orbs' }, { kind: 'curse_card', value: 1, description: 'Gain Guilt' }] },
    { label: 'Leave an offering', description: 'Pay it forward', upside: '+5 Max HP (blessing of the fire)', downside: 'Lose 30 Gold', effects: [{ kind: 'max_hp', value: 5, description: '+5 Max HP' }, { kind: 'gold', value: -30, description: 'Lose 30 Gold' }] },
  ]},
  { id: 'evt_mirror_self', act: 3, title: 'The Mirror of Truth', description: 'Your reflection steps out of the mirror, blade drawn.', options: [
    { label: 'Fight your reflection', description: 'Prove your worth', upside: 'Gain a Unique item if you win', downside: 'Lose 25% current HP', effects: [{ kind: 'hp', value: -25, description: 'Lose 25% HP' }, { kind: 'relic', value: 1, description: 'Gain Unique' }] },
    { label: 'Embrace your reflection', description: 'Become whole', upside: '+20 Max HP and +10 Max ES', downside: 'Lose all Gold', effects: [{ kind: 'max_hp', value: 20, description: '+20 Max HP' }, { kind: 'gold', value: -9999, description: 'Lose all Gold' }] },
    { label: 'Shatter the mirror', description: 'End this', upside: 'Gain 100 Gold', downside: 'Take 20 damage', effects: [{ kind: 'gold', value: 100, description: 'Gain 100 Gold' }, { kind: 'hp', value: -20, description: 'Take 20 damage' }] },
  ]},
  { id: 'evt_ascendant_gate', act: 3, title: 'The Ascendant Gate', description: 'A massive door wreathed in energy. It demands a toll.', options: [
    { label: 'Pay the toll (80 Gold)', description: 'Gold for passage', upside: 'Gain a random Ascendancy point', downside: 'Lose 80 Gold', effects: [{ kind: 'gold', value: -80, description: 'Lose 80 Gold' }] },
    { label: 'Offer blood (20 HP)', description: 'The gate thirsts', upside: '+10 Max HP permanently', downside: 'Lose 20 HP', effects: [{ kind: 'hp', value: -20, description: 'Lose 20 HP' }, { kind: 'max_hp', value: 10, description: '+10 Max HP' }] },
    { label: 'Turn back', description: 'Not yet', upside: 'Nothing', downside: 'Nothing', effects: [] },
  ]},
  { id: 'evt_final_template', act: 3, title: 'The First Template', description: 'The origin of all Vaal corruption pulses before you.', options: [
    { label: 'Merge with the Template', description: 'Become something more', upside: '+50% More all damage', downside: 'Max HP set to 30', effects: [{ kind: 'max_hp', value: -9999, description: 'Max HP to 30' }] },
    { label: 'Destroy the Template', description: 'End the corruption', upside: 'Heal to full + Gain 150 Gold', downside: 'All enemies in next 3 combats gain +20% damage', effects: [{ kind: 'heal', value: 999, description: 'Full heal' }, { kind: 'gold', value: 150, description: 'Gain 150 Gold' }] },
    { label: 'Study the Template', description: 'Knowledge is power', upside: 'Gain 2 random Rare cards', downside: 'Gain 2 Affliction cards', effects: [{ kind: 'card', value: 2, description: 'Gain 2 Rare cards' }, { kind: 'affliction', value: 2, description: 'Gain 2 Afflictions' }] },
  ]},
];

export const archiveUpgrades: ArchiveUpgradeDefinition[] = [
  { id: 'archive_biome_1b', name: 'Sunken Ossuary', description: 'Adds Act 1B (Sunken Ossuary) to run generation.', cost: 60, category: 'biome', tier: 1, effect: 'unlock_biome_1b' },
  { id: 'archive_biome_2b', name: 'Drowned Foundry', description: 'Adds Act 2B (Drowned Foundry) to run generation.', cost: 60, category: 'biome', tier: 1, effect: 'unlock_biome_2b' },
  { id: 'archive_biome_3b', name: 'Shattered Spire', description: 'Adds Act 3B (Shattered Spire) to run generation.', cost: 60, category: 'biome', tier: 1, effect: 'unlock_biome_3b' },
  { id: 'archive_gem_pool_1', name: 'Gem Pool I', description: 'Adds 2 advanced Support Gems to drop tables.', cost: 50, category: 'gem_pool', tier: 1, effect: 'gem_pool_1' },
  { id: 'archive_gem_pool_2', name: 'Gem Pool II', description: 'Adds 2 more advanced Support Gems to drop tables.', cost: 50, category: 'gem_pool', tier: 2, effect: 'gem_pool_2' },
  { id: 'archive_gem_pool_3', name: 'Gem Pool III', description: 'Adds 2 more advanced Support Gems to drop tables.', cost: 50, category: 'gem_pool', tier: 3, effect: 'gem_pool_3' },
  { id: 'archive_unique_pool_1', name: 'Unique Pool I', description: 'Adds 5 Unique items to drop tables.', cost: 50, category: 'unique_pool', tier: 1, effect: 'unique_pool_1' },
  { id: 'archive_unique_pool_2', name: 'Unique Pool II', description: 'Adds 5 more Unique items to drop tables.', cost: 50, category: 'unique_pool', tier: 2, effect: 'unique_pool_2' },
  { id: 'archive_unique_pool_3', name: 'Unique Pool III', description: 'Adds 5 more Unique items to drop tables.', cost: 50, category: 'unique_pool', tier: 3, effect: 'unique_pool_3' },
  { id: 'archive_satchel_1', name: 'Currency Satchel I', description: 'Start runs with 1x Transmutation Orb.', cost: 40, category: 'currency_satchel', tier: 1, effect: 'satchel_1' },
  { id: 'archive_satchel_2', name: 'Currency Satchel II', description: 'Start runs with +1x Jeweller\'s Orb.', cost: 80, category: 'currency_satchel', tier: 2, effect: 'satchel_2' },
  { id: 'archive_satchel_3', name: 'Currency Satchel III', description: 'Start runs with +1x Vaal Orb.', cost: 120, category: 'currency_satchel', tier: 3, effect: 'satchel_3' },
  { id: 'archive_respec', name: 'Passive Respec Wells', description: 'Grants 2 free Passive Tree respecs per Act outside Campfires.', cost: 75, category: 'respec_wells', tier: 1, effect: 'respec_wells' },
];

export function getAncientDef(id: string): AncientDefinition {
  const def = ancients.find((a) => a.id === id);
  if (!def) throw new Error(`Unknown ancient: ${id}`);
  return def;
}

export function getEventDef(id: string): EventDefinition {
  const def = events.find((e) => e.id === id);
  if (!def) throw new Error(`Unknown event: ${id}`);
  return def;
}

export function getArchiveUpgradeDef(id: string): ArchiveUpgradeDefinition {
  const def = archiveUpgrades.find((a) => a.id === id);
  if (!def) throw new Error(`Unknown archive upgrade: ${id}`);
  return def;
}

export function getAncientsByAct(act: 1 | 2 | 3, biome: 'A' | 'B'): AncientDefinition[] {
  return ancients.filter((a) => a.act === act && a.biomeVariant === biome);
}

export function getEventsByAct(act: 1 | 2 | 3): EventDefinition[] {
  return events.filter((e) => e.act === act);
}
