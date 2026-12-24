import { describe, it, expect } from 'vitest';
import {
  CardDefinitionSchema, SupportDefinitionSchema, SpiritDefinitionSchema,
  PassiveNodeDefinitionSchema, AscendancyNodeDefinitionSchema, AscendancyDefinitionSchema,
  WaystoneModDefinitionSchema, EnemyDefinitionSchema, RareModDefinitionSchema,
  ItemBaseDefinitionSchema, UniqueItemDefinitionSchema, AffixDefinitionSchema,
  AncientDefinitionSchema, EventDefinitionSchema, ArchiveUpgradeDefinitionSchema,
  ClassDefinitionSchema,
} from '../../content/schema';
import { allCards } from '../../content/cards/allCards';
import { allSupports } from '../../content/supports';
import { spiritSkills } from '../../content/spiritSkills';
import { passiveNodes } from '../../content/passiveNodes';
import { ascendancyNodes, ascendancies } from '../../content/ascendancies';
import { waystoneMods } from '../../content/waystoneMods';
import { enemies, rareMods } from '../../content/enemies';
import { itemBases, uniqueItems, affixes } from '../../content/items';
import { ancients, events, archiveUpgrades } from '../../content/ancients';
import { classes } from '../../content/classes';

describe('Content Validation', () => {
  describe('Card counts', () => {
    it('has 90 class skill cards (30 per class)', () => {
      const titanCards = allCards.filter((c) => c.classId === 'titan');
      const necroCards = allCards.filter((c) => c.classId === 'necromancer');
      const mercCards = allCards.filter((c) => c.classId === 'mercenary');
      expect(titanCards).toHaveLength(30);
      expect(necroCards).toHaveLength(30);
      expect(mercCards).toHaveLength(30);
    });

    it('has 12 neutral & quest cards', () => {
      const neutralCards = allCards.filter((c) => c.classId === 'neutral');
      expect(neutralCards.length).toBeGreaterThanOrEqual(12);
    });

    it('each class has 12 common, 12 uncommon, 6 rare', () => {
      for (const classId of ['titan', 'necromancer', 'mercenary'] as const) {
        const classCards = allCards.filter((c) => c.classId === classId);
        const commons = classCards.filter((c) => c.rarity === 'Normal');
        const uncommons = classCards.filter((c) => c.rarity === 'Magic');
        const rares = classCards.filter((c) => c.rarity === 'Rare');
        expect(commons.length).toBeGreaterThanOrEqual(12);
        expect(uncommons.length).toBeGreaterThanOrEqual(12);
        expect(rares.length).toBeGreaterThanOrEqual(6);
      }
    });
  });

  describe('Schema validation', () => {
    it('all cards pass Zod schema', () => {
      for (const card of allCards) {
        const result = CardDefinitionSchema.safeParse(card);
        expect(result.success, `Card ${card.id} failed: ${result.error?.message}`).toBe(true);
      }
    });

    it('all supports pass Zod schema', () => {
      for (const support of allSupports) {
        const result = SupportDefinitionSchema.safeParse(support);
        expect(result.success, `Support ${support.id} failed`).toBe(true);
      }
    });

    it('all spirits pass Zod schema', () => {
      for (const spirit of spiritSkills) {
        const result = SpiritDefinitionSchema.safeParse(spirit);
        expect(result.success, `Spirit ${spirit.id} failed`).toBe(true);
      }
    });

    it('all passive nodes pass Zod schema', () => {
      for (const node of passiveNodes) {
        const result = PassiveNodeDefinitionSchema.safeParse(node);
        expect(result.success, `Passive ${node.id} failed`).toBe(true);
      }
    });

    it('all ascendancy nodes pass Zod schema', () => {
      for (const node of ascendancyNodes) {
        const result = AscendancyNodeDefinitionSchema.safeParse(node);
        expect(result.success, `AscNode ${node.id} failed`).toBe(true);
      }
    });

    it('all ascendancies pass Zod schema', () => {
      for (const asc of ascendancies) {
        const result = AscendancyDefinitionSchema.safeParse(asc);
        expect(result.success, `Ascendancy ${asc.id} failed`).toBe(true);
      }
    });

    it('all waystone mods pass Zod schema', () => {
      for (const mod of waystoneMods) {
        const result = WaystoneModDefinitionSchema.safeParse(mod);
        expect(result.success, `WaystoneMod ${mod.id} failed`).toBe(true);
      }
    });

    it('all enemies pass Zod schema', () => {
      for (const enemy of enemies) {
        const result = EnemyDefinitionSchema.safeParse(enemy);
        expect(result.success, `Enemy ${enemy.id} failed`).toBe(true);
      }
    });

    it('all rare mods pass Zod schema', () => {
      for (const mod of rareMods) {
        const result = RareModDefinitionSchema.safeParse(mod);
        expect(result.success, `RareMod ${mod.id} failed`).toBe(true);
      }
    });

    it('all item bases pass Zod schema', () => {
      for (const item of itemBases) {
        const result = ItemBaseDefinitionSchema.safeParse(item);
        expect(result.success, `ItemBase ${item.id} failed`).toBe(true);
      }
    });

    it('all unique items pass Zod schema', () => {
      for (const item of uniqueItems) {
        const result = UniqueItemDefinitionSchema.safeParse(item);
        expect(result.success, `Unique ${item.id} failed`).toBe(true);
      }
    });

    it('all affixes pass Zod schema', () => {
      for (const affix of affixes) {
        const result = AffixDefinitionSchema.safeParse(affix);
        expect(result.success, `Affix ${affix.id} failed`).toBe(true);
      }
    });

    it('all ancients pass Zod schema', () => {
      for (const ancient of ancients) {
        const result = AncientDefinitionSchema.safeParse(ancient);
        expect(result.success, `Ancient ${ancient.id} failed`).toBe(true);
      }
    });

    it('all events pass Zod schema', () => {
      for (const event of events) {
        const result = EventDefinitionSchema.safeParse(event);
        expect(result.success, `Event ${event.id} failed`).toBe(true);
      }
    });

    it('all archive upgrades pass Zod schema', () => {
      for (const upgrade of archiveUpgrades) {
        const result = ArchiveUpgradeDefinitionSchema.safeParse(upgrade);
        expect(result.success, `Archive ${upgrade.id} failed`).toBe(true);
      }
    });

    it('all classes pass Zod schema', () => {
      for (const cls of classes) {
        const result = ClassDefinitionSchema.safeParse(cls);
        expect(result.success, `Class ${cls.id} failed`).toBe(true);
      }
    });
  });

  describe('Content counts', () => {
    it('has 20 support gems', () => {
      expect(allSupports).toHaveLength(20);
    });

    it('has 12 spirit cards (4 per class)', () => {
      expect(spiritSkills).toHaveLength(12);
      expect(spiritSkills.filter((s) => s.classId === 'titan')).toHaveLength(4);
      expect(spiritSkills.filter((s) => s.classId === 'necromancer')).toHaveLength(4);
      expect(spiritSkills.filter((s) => s.classId === 'mercenary')).toHaveLength(4);
    });

    it('has 84 passive nodes', () => {
      expect(passiveNodes).toHaveLength(84);
    });

    it('has 6 ascendancies with 24 nodes', () => {
      expect(ascendancies).toHaveLength(6);
      expect(ascendancyNodes).toHaveLength(24);
    });

    it('has 18 waystone modifiers (9 prefix, 9 suffix)', () => {
      expect(waystoneMods).toHaveLength(18);
      expect(waystoneMods.filter((m) => m.slot === 'prefix')).toHaveLength(9);
      expect(waystoneMods.filter((m) => m.slot === 'suffix')).toHaveLength(9);
    });

    it('has 18 standard enemies (6 per act)', () => {
      const standards = enemies.filter((e) => e.tier === 'standard');
      expect(standards).toHaveLength(18);
    });

    it('has 9 elites', () => {
      expect(enemies.filter((e) => e.tier === 'elite')).toHaveLength(9);
    });

    it('has 6 bosses (2 per act)', () => {
      expect(enemies.filter((e) => e.tier === 'boss')).toHaveLength(6);
    });

    it('has 8 rare mods', () => {
      expect(rareMods).toHaveLength(8);
    });

    it('has 16 item bases', () => {
      expect(itemBases).toHaveLength(16);
    });

    it('has 15 unique items', () => {
      expect(uniqueItems).toHaveLength(15);
    });

    it('has 6 ancients with 18 blessings', () => {
      expect(ancients).toHaveLength(6);
      const totalBlessings = ancients.reduce((sum, a) => sum + a.blessings.length, 0);
      expect(totalBlessings).toBe(18);
    });

    it('has 15 events (5 per act)', () => {
      expect(events).toHaveLength(15);
      expect(events.filter((e) => e.act === 1)).toHaveLength(5);
      expect(events.filter((e) => e.act === 2)).toHaveLength(5);
      expect(events.filter((e) => e.act === 3)).toHaveLength(5);
    });
  });

  describe('Referential integrity', () => {
    it('all card IDs are unique', () => {
      const ids = allCards.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('all support IDs are unique', () => {
      const ids = allSupports.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('all passive node IDs are unique', () => {
      const ids = passiveNodes.map((n) => n.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('all enemy IDs are unique', () => {
      const ids = enemies.map((e) => e.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('class starting deck cards exist', () => {
      const cardIds = new Set(allCards.map((c) => c.id));
      for (const cls of classes) {
        for (const cardId of cls.startingDeckIds) {
          expect(cardIds.has(cardId), `Class ${cls.id} references unknown card ${cardId}`).toBe(true);
        }
      }
    });

    it('ascendancy node references are valid', () => {
      const nodeIds = new Set(ascendancyNodes.map((n) => n.id));
      for (const asc of ascendancies) {
        for (const nodeId of asc.nodeIds) {
          expect(nodeIds.has(nodeId), `Ascendancy ${asc.id} references unknown node ${nodeId}`).toBe(true);
        }
      }
    });

    it('unique item base references are valid', () => {
      const baseIds = new Set(itemBases.map((b) => b.id));
      for (const unique of uniqueItems) {
        expect(baseIds.has(unique.baseId), `Unique ${unique.id} references unknown base ${unique.baseId}`).toBe(true);
      }
    });

    it('quest card transform references are valid', () => {
      const cardIds = new Set(allCards.map((c) => c.id));
      for (const card of allCards) {
        if (card.transformsInto) {
          expect(cardIds.has(card.transformsInto), `Quest ${card.id} transforms into unknown ${card.transformsInto}`).toBe(true);
        }
      }
    });
  });
});
