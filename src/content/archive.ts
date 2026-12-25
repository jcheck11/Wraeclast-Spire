import { ArchiveUpgradeSchema, type ArchiveUpgrade } from './schema';

export const ARCHIVE_UPGRADES: ArchiveUpgrade[] = [
  ArchiveUpgradeSchema.parse({ id: 'arch_biome_1b', name: 'Unlock: Sunken Ossuary', kind: 'biome', cost: 60, text: 'Adds Act 1B (Sunken Ossuary) to run generation.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_biome_2b', name: 'Unlock: Drowned Foundry', kind: 'biome', cost: 60, text: 'Adds Act 2B (Drowned Foundry) to run generation.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_biome_3b', name: 'Unlock: Shattered Spire', kind: 'biome', cost: 60, text: 'Adds Act 3B (Shattered Spire) to run generation.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_gems_t1', name: 'Expanded Gem Pool I', kind: 'gem_pool', cost: 50, tier: 1, text: 'Adds 2 advanced Support Gems and build-around Uniques.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_gems_t2', name: 'Expanded Gem Pool II', kind: 'gem_pool', cost: 50, tier: 2, text: 'Adds 2 more advanced Support Gems and Uniques.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_gems_t3', name: 'Expanded Gem Pool III', kind: 'gem_pool', cost: 50, tier: 3, text: 'Adds 2 final advanced Support Gems and Uniques.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_uniques_t1', name: 'Expanded Unique Pool I', kind: 'unique_pool', cost: 50, tier: 1, text: 'Adds 5 build-around Uniques into drop tables.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_uniques_t2', name: 'Expanded Unique Pool II', kind: 'unique_pool', cost: 50, tier: 2, text: 'Adds 5 more build-around Uniques.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_uniques_t3', name: 'Expanded Unique Pool III', kind: 'unique_pool', cost: 50, tier: 3, text: 'Adds 5 final build-around Uniques.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_satchel_1', name: 'Currency Satchel I', kind: 'currency_satchel', cost: 40, tier: 1, text: 'Start runs with 1x Transmutation Orb.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_satchel_2', name: 'Currency Satchel II', kind: 'currency_satchel', cost: 80, tier: 2, text: 'Also start with 1x Jeweller\'s Orb.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_satchel_3', name: 'Currency Satchel III', kind: 'currency_satchel', cost: 120, tier: 3, text: 'Also start with 1x Vaal Orb.' }),
  ArchiveUpgradeSchema.parse({ id: 'arch_respec', name: 'Passive Respec Wells', kind: 'respec_wells', cost: 75, text: 'Grants 2 free Passive Tree respecs per Act outside Campfires.' }),
];
