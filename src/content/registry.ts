import { TITAN_CARDS } from './cards/titan';
import { NECROMANCER_CARDS } from './cards/necromancer';
import { MERCENARY_CARDS } from './cards/mercenary';
import { NEUTRAL_CARDS, TRANSFORMED_CARDS, QUEST_TRANSFORMS } from './cards/neutral';
import { SUPPORT_GEMS, BASE_SUPPORT_GEMS, ARCHIVE_SUPPORT_GEMS } from './supports';
import { SPIRIT_SKILLS, CLASS_SPIRIT_SKILLS } from './spiritSkills';
import { PASSIVE_NODES, PASSIVE_NODE_BY_ID, ORIGIN_IDS } from './passiveNodes';
import { ASCENDANCIES, ASCENDANCY_BY_ID } from './ascendancies';
import { WAYSTONE_MODS } from './waystoneMods';
import { ALL_ENEMIES, ENEMY_BY_ID, ELITE_ENEMIES, BOSS_ENEMIES, RARE_MODS, RARE_MOD_BY_ID, STANDARD_ENEMIES } from './enemies';
import { ALL_ITEMS, ITEM_BY_ID, AFFIX_POOL, BASE_ITEMS, UNIQUE_ITEMS } from './items';
import { ANCIENTS, AFFLICTIONS } from './ancients';
import { EVENTS } from './events';
import { ARCHIVE_UPGRADES } from './archive';
import type { CardDef, SupportDef, SpiritDef, PassiveNode, Ascendancy, EnemyDef, ItemDef, Ancient, EventDef, ArchiveUpgrade, AfflictionDef, WaystoneMod } from './schema';
import type { ClassId, Modifier, Tag } from '../engine/types';

export const ALL_CARDS: CardDef[] = [...TITAN_CARDS, ...NECROMANCER_CARDS, ...MERCENARY_CARDS, ...NEUTRAL_CARDS, ...TRANSFORMED_CARDS];
export const CARD_BY_ID: Record<string, CardDef> = Object.fromEntries(ALL_CARDS.map((c) => [c.id, c]));
export const CLASS_CARDS: Record<ClassId, CardDef[]> = {
  titan: TITAN_CARDS,
  necromancer: NECROMANCER_CARDS,
  mercenary: MERCENARY_CARDS,
};
export const SUPPORT_BY_ID: Record<string, SupportDef> = Object.fromEntries(SUPPORT_GEMS.map((s) => [s.id, s]));
export { QUEST_TRANSFORMS, BASE_SUPPORT_GEMS, ARCHIVE_SUPPORT_GEMS, CLASS_SPIRIT_SKILLS };

export const SPIRIT_BY_ID: Record<string, SpiritDef> = Object.fromEntries(SPIRIT_SKILLS.map((s) => [s.id, s]));

export { PASSIVE_NODES, PASSIVE_NODE_BY_ID, ORIGIN_IDS };
export type { PassiveNode };
export { ASCENDANCIES, ASCENDANCY_BY_ID };
export type { Ascendancy };
export { WAYSTONE_MODS };
export type { WaystoneMod };
export { ALL_ENEMIES, ENEMY_BY_ID, ELITE_ENEMIES, BOSS_ENEMIES, RARE_MODS, RARE_MOD_BY_ID, STANDARD_ENEMIES };
export type { EnemyDef };
export { ALL_ITEMS, ITEM_BY_ID, AFFIX_POOL, BASE_ITEMS, UNIQUE_ITEMS };
export type { ItemDef };
export { ANCIENTS, AFFLICTIONS, EVENTS, ARCHIVE_UPGRADES };
export type { Ancient, EventDef, ArchiveUpgrade, AfflictionDef };

export const STARTER_DECKS: Record<ClassId, string[]> = {
  titan: ['t_strike', 't_strike', 't_strike', 't_strike', 't_sweep', 't_bulwark', 't_bulwark', 't_heavy_blow', 't_riposte', 't_mend'],
  necromancer: ['n_bone_spike', 'n_bone_spike', 'n_bone_spike', 'n_bone_spike', 'n_soul_lance', 'n_essence_ward', 'n_essence_ward', 'n_dark_pact', 'n_grave_chill', 'n_unholy_mend'],
  mercenary: ['m_quick_shot', 'm_quick_shot', 'm_quick_shot', 'm_quick_shot', 'm_power_shot', 'm_flash_powder', 'm_flash_powder', 'm_reload', 'm_cryo_round', 'm_field_mend'],
};

export const BASE_CRIT = 5;

export function tagsOf(card: CardDef): Tag[] {
  return card.tags;
}
