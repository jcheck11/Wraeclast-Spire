import { EventDefSchema, type EventDef } from './schema';

export const EVENTS: EventDef[] = [
  EventDefSchema.parse({ id: 'ev_mire_shrine', act: 1, name: 'Sunken Shrine', text: 'A shrine of the old gods leaks black water. Offer blood or coin?', options: [
    { text: 'Offer blood: lose 8 HP, gain 2 Passive Points', hpDelta: -8, passivePoint: 2 },
    { text: 'Offer coin: pay 60 Gold, gain a Vaal Orb', goldDelta: -60, currency: 'vaal', currencyCount: 1 },
    { text: 'Leave', hpDelta: 0 },
  ]}),
  EventDefSchema.parse({ id: 'ev_bog_witch', act: 1, name: 'The Bog Witch', text: 'A witch offers a card of power for a price.', options: [
    { text: 'Take the Rare card, lose 10 Max HP', maxHpDelta: -10, addCardId: 't_cataclysm' },
    { text: 'Take 50 Gold', goldDelta: 50 },
    { text: 'Refuse', hpDelta: 0 },
  ]}),
  EventDefSchema.parse({ id: 'ev_forgotten_cache', act: 1, name: 'Forgotten Cache', text: 'A corpse clutches a satchel. Some things bite.', options: [
    { text: 'Loot it: 80 Gold or lose 10 HP', goldDelta: 80, hpDelta: 0 },
    { text: 'Search carefully: gain a Jeweller\'s Orb, lose 5 HP', hpDelta: -5, currency: 'jeweller', currencyCount: 1 },
    { text: 'Walk away', hpDelta: 0 },
  ]}),
  EventDefSchema.parse({ id: 'ev_haunted_ossuary', act: 1, name: 'Haunted Ossuary', text: 'Bones whisper of an afflicted contract.', options: [
    { text: 'Accept the Rimebound Contract quest card', addCardId: 'q_shatter_frozen' },
    { text: 'Defile the bones: lose 12 HP, gain 100 Gold', hpDelta: -12, goldDelta: 100 },
    { text: 'Leave', hpDelta: 0 },
  ]}),
  EventDefSchema.parse({ id: 'ev_wandering_smith', act: 1, name: 'Wandering Smith', text: 'A smith will upgrade your gear — for blood or gold.', options: [
    { text: 'Pay 75 Gold: gain a Regal Orb', goldDelta: -75, currency: 'regal', currencyCount: 1 },
    { text: 'Trade your vitality: lose 8 Max HP, gain 2 Chaos Orbs', maxHpDelta: -8, currency: 'chaos', currencyCount: 2 },
    { text: 'Decline', hpDelta: 0 },
  ]}),
  EventDefSchema.parse({ id: 'ev_ash_altar', act: 2, name: 'Altar of Ash', text: 'The flame demands devotion.', options: [
    { text: 'Burn 15 HP: +20 Max HP', hpDelta: -15, maxHpDelta: 20 },
    { text: 'Burn a card: remove a random card, gain 2 Passive Points', removeRandomCard: true, passivePoint: 2 },
    { text: 'Snuff the flame: gain 40 Gold', goldDelta: 40 },
  ]}),
  EventDefSchema.parse({ id: 'ev_slaver_cage', act: 2, name: 'The Slaver\'s Cage', text: 'Captives beg release. The slavers offer a bounty.', options: [
    { text: 'Free them: lose 60 Gold, gain a Rare card', goldDelta: -60, addCardId: 'x_last_stand' },
    { text: 'Take the slavers\' coin: gain 120 Gold, lose 8 Max HP', goldDelta: 120, maxHpDelta: -8 },
    { text: 'Ignore', hpDelta: 0 },
  ]}),
  EventDefSchema.parse({ id: 'ev_foundry_gambit', act: 2, name: 'Foundry Gambit', text: 'A malfunctioning machine dispenses wonders and wounds.', options: [
    { text: 'Reach in: lose 10 HP, gain a Vaal Orb', hpDelta: -10, currency: 'vaal', currencyCount: 1 },
    { text: 'Hack it: gain 2 Transmutation and 1 Augmentation Orb', currency: 'transmute', currencyCount: 2 },
    { text: 'Leave it alone', hpDelta: 0 },
  ]}),
  EventDefSchema.parse({ id: 'ev_hound_of_war', act: 2, name: 'Hound of War', text: 'A wounded war-hound watches you. Its master is dead.', options: [
    { text: 'Heal it: lose 10 HP, gain +15 Max HP', hpDelta: -10, maxHpDelta: 15 },
    { text: 'Put it down: gain 90 Gold', goldDelta: 90 },
    { text: 'Pass by', hpDelta: 0 },
  ]}),
  EventDefSchema.parse({ id: 'ev_desert_prophet', act: 2, name: 'The Ash Prophet', text: 'He preaches corruption as salvation.', options: [
    { text: 'Accept corruption: gain a Vaal Orb, lose 12 Max HP', maxHpDelta: -12, currency: 'vaal', currencyCount: 1 },
    { text: 'Argue: lose 8 HP, gain 2 Passive Points', hpDelta: -8, passivePoint: 2 },
    { text: 'Silence him permanently: gain 70 Gold, afflict a random card', goldDelta: 70, addAffliction: true },
  ]}),
  EventDefSchema.parse({ id: 'ev_vaal_gambit', act: 3, name: 'Vaal Blood Gambit', text: 'The machine of the Vaal offers power to the desperate.', options: [
    { text: 'Gamble your blood: lose 20 HP, gain 3 Passive Points', hpDelta: -20, passivePoint: 3 },
    { text: 'Gamble your coin: pay 100 Gold, gain 2 Vaal Orbs', goldDelta: -100, currency: 'vaal', currencyCount: 2 },
    { text: 'Gamble your mind: gain a Rare card, lose 10 Max HP', maxHpDelta: -10, addCardId: 'n_apocalypse' },
  ]}),
  EventDefSchema.parse({ id: 'ev_silent_choir', act: 3, name: 'The Silent Choir', text: 'Statues sing without sound. Their song scars.', options: [
    { text: 'Listen: lose 15 HP, gain +25 Max HP', hpDelta: -15, maxHpDelta: 25 },
    { text: 'Cover your ears: gain 120 Gold', goldDelta: 120 },
    { text: 'Hum along: gain 2 Passive Points, lose 10 Max HP', maxHpDelta: -10, passivePoint: 2 },
  ]}),
  EventDefSchema.parse({ id: 'ev_shard_merchant_ghost', act: 3, name: 'Ghost of the Shard Merchant', text: 'A dead merchant still haggles.', options: [
    { text: 'Buy his wares: pay 90 Gold, gain a Chaos and a Regal Orb', goldDelta: -90, currency: 'chaos', currencyCount: 1 },
    { text: 'Steal: gain 150 Gold, lose 12 HP', goldDelta: 150, hpDelta: -12 },
    { text: 'Mourn him: gain +10 Max HP', maxHpDelta: 10 },
  ]}),
  EventDefSchema.parse({ id: 'ev_spiral_of_doom', act: 3, name: 'Spiral of Doom', text: 'A contract written in your own blood awaits a signature.', options: [
    { text: 'Sign: gain the Bloodbound Contract quest card, lose 10 HP', hpDelta: -10, addCardId: 'q_kills' },
    { text: 'Burn it: gain 2 Passive Points', passivePoint: 2 },
    { text: 'Flee', hpDelta: 0 },
  ]}),
  EventDefSchema.parse({ id: 'ev_the_last_campfire', act: 3, name: 'The Last Campfire', text: 'An old soldier shares his final story.', options: [
    { text: 'Listen: heal 30 HP, gain 50 Gold', hpDelta: 30, goldDelta: 50 },
    { text: 'Trade tales: draw wisdom — gain 2 Passive Points and lose 30 Gold', goldDelta: -30, passivePoint: 2 },
    { text: 'Take his rations: gain +20 Max HP', maxHpDelta: 20 },
  ]}),
];

