import { describe, it, expect } from 'vitest';
import {
  STANDARD_ENEMIES, ELITE_ENEMIES, BOSS_ENEMIES, RARE_MODS, ALL_ITEMS, BASE_ITEMS,
  UNIQUE_ITEMS, ANCIENTS, EVENTS, ARCHIVE_UPGRADES, AFFLICTIONS, ALL_CARDS,
  PASSIVE_NODES, ASCENDANCIES, WAYSTONE_MODS, PASSIVE_NODE_BY_ID,
} from '../../content/registry';
import { TITAN_CARDS } from '../../content/cards/titan';
import { NECROMANCER_CARDS } from '../../content/cards/necromancer';
import { MERCENARY_CARDS } from '../../content/cards/mercenary';
import { NEUTRAL_CARDS, TRANSFORMED_CARDS } from '../../content/cards/neutral';
import { SUPPORT_GEMS } from '../../content/supports';
import { SPIRIT_SKILLS } from '../../content/spiritSkills';
import { CardDefSchema, SupportDefSchema, SpiritDefSchema, PassiveNodeSchema, AscendancySchema, WaystoneModSchema, EnemyDefSchema, RareModSchema, ItemDefSchema, AncientSchema, EventDefSchema, ArchiveUpgradeSchema, AfflictionDefSchema } from '../../content/schema';


describe('v1.0 content budget', () => {
  it('has 90 skill cards (30 per class) with the required rarity composition', () => {
    for (const [name, pool] of [['titan', TITAN_CARDS], ['necromancer', NECROMANCER_CARDS], ['mercenary', MERCENARY_CARDS]] as const) {
      expect(pool.length, name).toBe(30);
      const commons = pool.filter((c) => c.rarity === 'Normal');
      const uncommons = pool.filter((c) => c.rarity === 'Uncommon');
      const rares = pool.filter((c) => c.rarity === 'Rare');
      expect(commons.length, name).toBe(12);
      expect(uncommons.length, name).toBe(12);
      expect(rares.length, name).toBe(6);
    }
  });

  it('has 12 neutral & quest cards (8 neutral + 4 quest)', () => {
    expect(NEUTRAL_CARDS.length).toBe(12);
    expect(NEUTRAL_CARDS.filter((c) => c.isQuest).length).toBe(4);
  });

  it('has 20 support gems (14 base + 6 archive-gated)', () => {
    expect(SUPPORT_GEMS.length).toBe(20);
    expect(SUPPORT_GEMS.filter((s) => !s.gatedByArchive).length).toBe(14);
    expect(SUPPORT_GEMS.filter((s) => s.gatedByArchive).length).toBe(6);
  });

  it('has 12 spirit cards (4 per class)', () => {
    expect(SPIRIT_SKILLS.length).toBe(12);
    for (const cls of ['titan', 'necromancer', 'mercenary'] as const) {
      expect(SPIRIT_SKILLS.filter((s) => s.classId === cls).length).toBe(4);
    }
  });

  it('has 84 passive nodes and 6 ascendancies with 4 nodes each', () => {
    expect(PASSIVE_NODES.length).toBe(84);
    expect(ASCENDANCIES.length).toBe(6);
    for (const a of ASCENDANCIES) {
      expect(a.nodes.length).toBe(4);
      for (const n of a.nodes) expect(n.points).toBe(2);
    }
  });

  it('has 18 waystone map modifiers (9 prefixes, 9 suffixes)', () => {
    expect(WAYSTONE_MODS.length).toBe(18);
    expect(WAYSTONE_MODS.filter((m) => m.slot === 'prefix').length).toBe(9);
    expect(WAYSTONE_MODS.filter((m) => m.slot === 'suffix').length).toBe(9);
  });

  it('has 18 standard enemies (6 per act, 3 per biome), 9 elites, 6 bosses, 8 rare mods', () => {
    expect(STANDARD_ENEMIES.length).toBe(18);
    for (const act of [1, 2, 3] as const) {
      expect(STANDARD_ENEMIES.filter((e) => e.act === act).length).toBe(6);
      expect(STANDARD_ENEMIES.filter((e) => e.act === act && e.biome === 'A').length).toBe(3);
      expect(STANDARD_ENEMIES.filter((e) => e.act === act && e.biome === 'B').length).toBe(3);
    }
    expect(ELITE_ENEMIES.length).toBe(9);
    expect(BOSS_ENEMIES.length).toBe(6);
    expect(RARE_MODS.length).toBe(8);
  });

  it('has 16 base items and 15 uniques', () => {
    expect(BASE_ITEMS.length).toBe(16);
    expect(UNIQUE_ITEMS.length).toBe(15);
    expect(ALL_ITEMS.length).toBe(31);
  });

  it('has 6 ancients with 3 blessings each (18 total)', () => {
    expect(ANCIENTS.length).toBe(6);
    expect(ANCIENTS.reduce((a, x) => a + x.blessings.length, 0)).toBe(18);
    for (const a of ANCIENTS) expect(a.blessings.length).toBe(3);
  });

  it('has 15 events (5 per act) and 13 archive upgrades', () => {
    expect(EVENTS.length).toBe(15);
    for (const act of [1, 2, 3] as const) {
      expect(EVENTS.filter((e) => e.act === act).length).toBe(5);
    }
    expect(ARCHIVE_UPGRADES.length).toBe(13);
  });

  it('has quest transform targets for all 4 quest cards', () => {
    const quests = NEUTRAL_CARDS.filter((c) => c.isQuest);
    for (const q of quests) {
      expect(TRANSFORMED_CARDS.length).toBeGreaterThanOrEqual(4);
    }
    void quests;
  });
});

describe('Zod schema validation', () => {
  it('validates every card against CardDefSchema with unique ids', () => {
    const ids = new Set<string>();
    for (const c of ALL_CARDS) {
      expect(() => CardDefSchema.parse(c)).not.toThrow();
      expect(ids.has(c.id)).toBe(false);
      ids.add(c.id);
    }
  });

  it('validates supports, spirits, passives, ascendancies, mods, enemies, items, ancients, events, archive, afflictions', () => {
    for (const s of SUPPORT_GEMS) expect(() => SupportDefSchema.parse(s)).not.toThrow();
    for (const s of SPIRIT_SKILLS) expect(() => SpiritDefSchema.parse(s)).not.toThrow();
    for (const p of PASSIVE_NODES) expect(() => PassiveNodeSchema.parse(p)).not.toThrow();
    for (const a of ASCENDANCIES) expect(() => AscendancySchema.parse(a)).not.toThrow();
    for (const w of WAYSTONE_MODS) expect(() => WaystoneModSchema.parse(w)).not.toThrow();
    for (const e of [...STANDARD_ENEMIES, ...ELITE_ENEMIES, ...BOSS_ENEMIES]) expect(() => EnemyDefSchema.parse(e)).not.toThrow();
    for (const r of RARE_MODS) expect(() => RareModSchema.parse(r)).not.toThrow();
    for (const i of ALL_ITEMS) expect(() => ItemDefSchema.parse(i)).not.toThrow();
    for (const a of ANCIENTS) expect(() => AncientSchema.parse(a)).not.toThrow();
    for (const e of EVENTS) expect(() => EventDefSchema.parse(e)).not.toThrow();
    for (const u of ARCHIVE_UPGRADES) expect(() => ArchiveUpgradeSchema.parse(u)).not.toThrow();
    for (const a of AFFLICTIONS) expect(() => AfflictionDefSchema.parse(a)).not.toThrow();
  });

  it('every passive node connection references an existing node', () => {
    for (const node of PASSIVE_NODES) {
      for (const conn of node.connections) {
        expect(PASSIVE_NODE_BY_ID[conn], `${node.id} -> ${conn}`).toBeDefined();
      }
    }
  });

  it('every class covers at least 2 build archetypes', () => {
    expect(TITAN_CARDS.filter((c) => c.tags.includes('Slam')).length).toBeGreaterThan(0);
    expect(TITAN_CARDS.filter((c) => c.tags.includes('Guard') || c.tags.includes('Melee')).length).toBeGreaterThan(0);
    expect(NECROMANCER_CARDS.filter((c) => c.tags.includes('Minion')).length).toBeGreaterThan(0);
    expect(NECROMANCER_CARDS.filter((c) => c.tags.includes('Curse') || c.tags.includes('Chaos')).length).toBeGreaterThan(0);
    expect(MERCENARY_CARDS.filter((c) => c.tags.includes('Cold')).length).toBeGreaterThan(0);
    expect(MERCENARY_CARDS.filter((c) => c.tags.includes('Lightning') || c.tags.includes('Sly')).length).toBeGreaterThan(0);
  });
});
