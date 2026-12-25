// Headless balance simulator - runs heuristic AI across many seeded runs
import { createNewRun, stepRun } from '../src/engine/run';
import { createDefaultMetaProfile } from '../src/engine/meta';
import { getAvailableNodes } from '../src/engine/mapGen';
import { getCardDef } from '../src/content/cards/allCards';
import type { RunState, GameAction, ClassId, MetaProfile } from '../src/engine/types';

interface SimResult {
  classId: ClassId;
  tier: number;
  victory: boolean;
  actReached: number;
  floorReached: number;
  turns: number;
}

function heuristicAI(state: RunState, meta: MetaProfile): { state: RunState; done: boolean; victory: boolean } {
  let current = state;
  let iterations = 0;
  const MAX_ITERATIONS = 10000;

  while (iterations++ < MAX_ITERATIONS) {
    if (current.phase === 'game_over') return { state: current, done: true, victory: false };
    if (current.phase === 'victory') return { state: current, done: true, victory: true };

    let action: GameAction | null = null;

    switch (current.phase) {
      case 'ancient_intro': {
        action = { type: 'PICK_ANCIENT_RELIC', relicId: 'bless_mire_hp' };
        break;
      }
      case 'map': {
        const available = getAvailableNodes(current.map);
        if (available.length === 0) return { state: current, done: true, victory: false };
        const campfire = available.find((n) => n.type === 'campfire');
        const combat = available.find((n) => n.type === 'combat' || n.type === 'elite' || n.type === 'boss');
        const treasure = available.find((n) => n.type === 'treasure');
        const chosen = current.hp < current.maxHp * 0.4 && campfire ? campfire : combat ?? treasure ?? available[0];
        action = { type: 'MOVE_TO_NODE', nodeId: chosen.id };
        break;
      }
      case 'combat': {
        if (!current.combat) break;
        const combat = current.combat;
        const target = combat.enemies[0]?.instanceId;
        let played = false;
        
        // Priority 0: Reload if ammo is low
        if (combat.maxAmmo > 0 && combat.ammo <= 1) {
          const reloadCard = combat.hand.find((card) => {
            const def = getCardDef(card.defId);
            return def.gainAmmo > 0 && def.energyCost <= combat.energy;
          });
          if (reloadCard) {
            action = { type: 'PLAY_CARD', instanceId: reloadCard.instanceId };
            played = true;
          }
        }
        
        // Priority 1: Play highest-damage affordable attack card
        const attackCards = combat.hand
          .map((card) => ({ card, def: getCardDef(card.defId) }))
          .filter(({ card, def }) => !def.isQuest && card.cooldown === 0 && def.energyCost <= combat.energy && (def.ammoCost ?? 0) <= combat.ammo && def.baseDamage > 0)
          .sort((a, b) => b.def.baseDamage * b.def.hits - a.def.baseDamage * a.def.hits);
        
        if (attackCards.length > 0) {
          action = { type: 'PLAY_CARD', instanceId: attackCards[0].card.instanceId, targetEnemyId: target };
          played = true;
        }
        
        // Priority 2: Play guard cards if no attacks
        if (!played) {
          const guardCard = combat.hand.find((card) => {
            const def = getCardDef(card.defId);
            return !def.isQuest && card.cooldown === 0 && def.energyCost <= combat.energy && (def.ammoCost ?? 0) <= combat.ammo && def.guardGain > 0;
          });
          if (guardCard) {
            action = { type: 'PLAY_CARD', instanceId: guardCard.instanceId };
            played = true;
          }
        }
        
        // Priority 3: Play any affordable card
        if (!played) {
          const anyCard = combat.hand.find((card) => {
            const def = getCardDef(card.defId);
            return !def.isQuest && card.cooldown === 0 && def.energyCost <= combat.energy && (def.ammoCost ?? 0) <= combat.ammo;
          });
          if (anyCard) {
            action = { type: 'PLAY_CARD', instanceId: anyCard.instanceId, targetEnemyId: target };
            played = true;
          }
        }
        
        // Use life flask if low HP
        if (!played && current.hp < current.maxHp * 0.4) {
          const lifeFlask = current.equipment.life_flask;
          if (lifeFlask && (lifeFlask.charges ?? 0) > 0) {
            action = { type: 'USE_FLASK', slot: 'life_flask' };
            played = true;
          }
        }
        
        if (!played) {
          action = { type: 'END_TURN' };
        }
        break;
      }
      case 'reward':
      case 'treasure': {
        action = { type: 'FINISH_REWARD' };
        break;
      }
      case 'event': {
        action = { type: 'EVENT_CHOICE', optionIndex: 0 };
        break;
      }
      case 'campfire': {
        action = { type: 'CAMPFIRE_ACTION', choice: current.hp < current.maxHp * 0.6 ? 'rest' : 'craft_done' };
        break;
      }
      case 'merchant': {
        action = { type: 'LEAVE_MERCHANT' };
        break;
      }
      case 'endless_choice': {
        action = { type: 'CONCLUDE_RUN' };
        break;
      }
      default:
        return { state: current, done: true, victory: false };
    }

    if (action) {
      const result = stepRun(current, action, meta);
      current = result.state;
    }
  }

  return { state: current, done: true, victory: false };
}

function runSingleSim(classId: ClassId, tier: number, seed: string, meta: MetaProfile): SimResult {
  const run = createNewRun(classId, seed, tier, meta);
  const result = heuristicAI(run, meta);
  return {
    classId,
    tier,
    victory: result.victory,
    actReached: result.state.act,
    floorReached: (result.state.act - 1) * 15 + result.state.floor,
    turns: result.state.stats.cardsPlayed,
  };
}

function main() {
  console.log('=== Wraeclast Spire Balance Simulator ===\n');

  const RUNS_PER_CONFIG = 100;
  const configs: { classId: ClassId; tier: number; label: string }[] = [
    { classId: 'titan', tier: 0, label: 'Titan T0' },
    { classId: 'necromancer', tier: 0, label: 'Necromancer T0' },
    { classId: 'mercenary', tier: 0, label: 'Mercenary T0' },
    { classId: 'titan', tier: 3, label: 'Titan T3' },
    { classId: 'necromancer', tier: 3, label: 'Necro T3' },
    { classId: 'mercenary', tier: 3, label: 'Merc T3' },
  ];

  const allResults: SimResult[] = [];
  let totalExceptions = 0;

  for (const config of configs) {
    const meta = createDefaultMetaProfile();
    meta.highestTierCleared = config.tier;
    if (config.tier >= 3) {
      meta.classAscendancyPoints[config.classId] = 4;
    }

    const results: SimResult[] = [];
    for (let i = 0; i < RUNS_PER_CONFIG; i++) {
      try {
        const result = runSingleSim(config.classId, config.tier, `sim-${config.classId}-t${config.tier}-${i}`, meta);
        results.push(result);
        allResults.push(result);
      } catch (err) {
        totalExceptions++;
      }
    }

    const act1Clears = results.filter((r) => r.actReached >= 2).length;
    const act3Clears = results.filter((r) => r.victory).length;
    const avgFloor = results.reduce((sum, r) => sum + r.floorReached, 0) / results.length;

    console.log(`${config.label}:`);
    console.log(`  Runs: ${results.length}`);
    console.log(`  Act 1 clear rate: ${((act1Clears / results.length) * 100).toFixed(1)}%`);
    console.log(`  Act 3 clear rate: ${((act3Clears / results.length) * 100).toFixed(1)}%`);
    console.log(`  Avg floor reached: ${avgFloor.toFixed(1)}`);
    console.log('');
  }

  console.log('=== Summary ===');
  console.log(`Total runs: ${allResults.length}`);
  console.log(`Total exceptions: ${totalExceptions}`);

  const t0Results = allResults.filter((r) => r.tier === 0);
  const t0Act1 = t0Results.filter((r) => r.actReached >= 2).length / t0Results.length;
  const t0Act3 = t0Results.filter((r) => r.victory).length / t0Results.length;
  const t3Results = allResults.filter((r) => r.tier === 3);
  const t3Act3 = t3Results.filter((r) => r.victory).length / t3Results.length;

  console.log('\n=== Acceptance Criteria ===');
  console.log(`Tier 0 Act 1 clear: ${(t0Act1 * 100).toFixed(1)}% (target: 60-85%) ${t0Act1 >= 0.6 && t0Act1 <= 0.85 ? 'PASS' : 'FAIL'}`);
  console.log(`Tier 0 Act 3 clear: ${(t0Act3 * 100).toFixed(1)}% (target: 20-45%) ${t0Act3 >= 0.2 && t0Act3 <= 0.45 ? 'PASS' : 'FAIL'}`);
  console.log(`Tier 3 Act 3 clear: ${(t3Act3 * 100).toFixed(1)}% (target: 15-35%) ${t3Act3 >= 0.15 && t3Act3 <= 0.35 ? 'PASS' : 'FAIL'}`);
  console.log(`Exceptions: ${totalExceptions} (target: 0) ${totalExceptions === 0 ? 'PASS' : 'FAIL'}`);
}

main();
