import { SupportDefSchema, type SupportDef } from './schema';

type SupportInput = Partial<Omit<SupportDef, 'id' | 'name' | 'text'>> &
  Pick<SupportDef, 'id' | 'name' | 'text'>;

function support(input: SupportInput): SupportDef {
  return SupportDefSchema.parse({
    color: 'blue', requiredTags: [], excludedTags: [], spiritCostDelta: 0, costDelta: 0,
    extraRepeat: 0, chainBounce: false, fork: false, convertsToChaos: false,
    triggerOnFreeze: false, triggerCastOnFreeze: false, cullPct: 0, cullPctBoss: 0,
    grantsEvasion: false, aoeConversionPct: 0, cooldown: 0, modifiers: [], gatedByArchive: false,
    ...input,
  });
}

const m = (id: string, stat: string, op: 'flat' | 'increased' | 'more' | 'override', value: number, requiredTags?: string[]) => ({
  id, source: id, stat, op, value, requiredTags: requiredTags as never,
});

export const SUPPORT_GEMS: SupportDef[] = [
  support({ id: 'sup_brutality', name: 'Brutality', color: 'red', requiredTags: [], excludedTags: [], modifiers: [m('sup_brutality', 'physical_damage', 'more', 35)], text: '+35% More Physical damage; deals 0 Elemental/Chaos damage.' }),
  support({ id: 'sup_multistrike', name: 'Multistrike', color: 'red', requiredTags: ['Melee', 'Strike'], excludedTags: [], extraRepeat: 1, modifiers: [m('sup_multistrike', 'repeat', 'flat', 1)], costDelta: 1, text: 'Repeats 1x at 60% damage; +1 Energy.' }),
  support({ id: 'sup_overpower', name: 'Overpower', color: 'red', requiredTags: ['Attack'], excludedTags: [], modifiers: [m('sup_overpower', 'stun_buildup', 'more', 60)], text: '+60% More Stun Buildup.' }),
  support({ id: 'sup_lifetap', name: 'Lifetap', color: 'red', requiredTags: [], excludedTags: [], modifiers: [m('sup_lifetap', 'hp_cost', 'override', 3)], text: 'Card costs 3 HP per Energy instead of Energy.' }),
  support({ id: 'sup_executioner', name: 'Executioner', color: 'red', requiredTags: [], excludedTags: [], modifiers: [m('sup_executioner', 'damage_low_hp', 'more', 40)], text: '+40% More damage vs targets below 50% HP.' }),
  support({ id: 'sup_meat_shield', name: 'Meat Shield', color: 'red', requiredTags: ['Minion'], excludedTags: [], modifiers: [m('sup_meat_shield', 'companion_max_hp', 'increased', 40)], text: 'Companion gains +40% Max HP and intercepts hits.' }),
  support({ id: 'sup_heavy_swing', name: 'Heavy Swing', color: 'red', requiredTags: ['Melee'], excludedTags: [], modifiers: [m('sup_heavy_swing', 'melee_damage', 'more', 30), m('sup_heavy_swing_b', 'stun_buildup', 'increased', -10)], text: '+30% More Melee damage; -10% Stun Buildup.' }),
  support({ id: 'sup_chain', name: 'Chain', color: 'green', requiredTags: ['Projectile'], excludedTags: [], chainBounce: true, modifiers: [], text: 'Bounces to 1 random other enemy at 75% damage.' }),
  support({ id: 'sup_fork', name: 'Fork', color: 'green', requiredTags: ['Projectile'], excludedTags: [], fork: true, modifiers: [], text: 'Hits 2 enemies for 65% damage each.' }),
  support({ id: 'sup_culling_strike', name: 'Culling Strike', color: 'green', requiredTags: [], excludedTags: [], cullPct: 20, cullPctBoss: 10, modifiers: [], text: 'Kills non-bosses below 20% HP (bosses below 10%) after damage.' }),
  support({ id: 'sup_glaciation', name: 'Glaciation', color: 'green', requiredTags: ['Cold'], excludedTags: [], modifiers: [m('sup_glaciation', 'freeze_buildup', 'more', 50)], text: '+50% More Freeze Buildup.' }),
  support({ id: 'sup_biting_frost', name: 'Biting Frost', color: 'green', requiredTags: [], excludedTags: ['Spirit'], modifiers: [m('sup_biting_frost', 'damage_frozen', 'more', 80)], text: '+80% More damage to Frozen targets.' }),
  support({ id: 'sup_deadly_poison', name: 'Deadly Poison', color: 'green', requiredTags: [], excludedTags: [], modifiers: [m('sup_deadly_poison', 'poison_damage', 'more', 40), m('sup_deadly_poison_b', 'hit_damage', 'increased', -20)], text: '+40% More Poison damage; -20% hit damage.' }),
  support({ id: 'sup_acceleration', name: 'Acceleration', color: 'green', requiredTags: ['Movement', 'Guard'], excludedTags: [], grantsEvasion: true, costDelta: 1, modifiers: [m('sup_acceleration', 'evasion_on_play', 'flat', 1)], text: 'Grants +1 Evasion Charge on play; +1 Energy.' }),
  // The 6 below are gated behind Atlas Archive "Expanded Gem & Unique Pools".
  support({ id: 'sup_magnified_effect', name: 'Magnified Effect', color: 'blue', requiredTags: [], excludedTags: [], aoeConversionPct: 70, costDelta: 1, gatedByArchive: true, modifiers: [m('sup_magnified_effect', 'aoe_convert', 'flat', 70)], text: 'Single-target becomes AoE at 70% damage; +1 Energy.' }),
  support({ id: 'sup_conduction', name: 'Conduction', color: 'blue', requiredTags: ['Lightning'], excludedTags: [], modifiers: [m('sup_conduction', 'electrocute_buildup', 'more', 50)], gatedByArchive: true, text: '+50% More Electrocute Buildup.' }),
  support({ id: 'sup_inspiration', name: 'Inspiration', color: 'blue', requiredTags: [], excludedTags: [], costDelta: -1, exhaustAfterPlays: 2, gatedByArchive: true, modifiers: [m('sup_inspiration', 'cost', 'flat', -1)], text: '-1 Energy cost (min 0); card Exhausts after 2 plays per combat.' }),
  support({ id: 'sup_persistence', name: 'Persistence', color: 'blue', requiredTags: [], excludedTags: [], modifiers: [m('sup_persistence', 'buff_duration', 'flat', 1)], gatedByArchive: true, text: 'Buffs, Debuffs, and DoTs applied last +1 turn.' }),
  support({ id: 'sup_hourglass', name: 'Hourglass', color: 'blue', requiredTags: [], excludedTags: [], cooldown: 2, modifiers: [m('sup_hourglass', 'damage', 'more', 45)], gatedByArchive: true, text: '+45% More damage; adds 2-turn Cooldown.' }),
  support({ id: 'sup_cast_on_freeze', name: 'Cast on Freeze', color: 'blue', requiredTags: ['Spell'], excludedTags: [], triggerCastOnFreeze: true, gatedByArchive: true, modifiers: [], text: 'Unplayable manually; auto-casts for 0 Energy when an enemy becomes Frozen (max once per turn).' }),
];

export const BASE_SUPPORT_GEMS = SUPPORT_GEMS.filter((s) => !s.gatedByArchive).map((s) => s.id);
export const ARCHIVE_SUPPORT_GEMS = SUPPORT_GEMS.filter((s) => s.gatedByArchive).map((s) => s.id);
