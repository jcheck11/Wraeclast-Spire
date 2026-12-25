/**
 * Headless Monte Carlo balance simulator for Wraeclast Spire.
 * Runs 1,000 full runs spread across all 3 classes at:
 *   - Tier 0 (base), Tier 3 with 4 Ascendancy points, Tier 8 with 6 Ascendancy points.
 * Acceptance gates:
 *   - 0 uncaught exceptions, 0 softlocks, 0 unhandled infinite loops.
 *   - Tier 0: Act 1 clear rate 60-85%, Act 3 clear rate 20-45%.
 *   - Tier 3 (Ascendancy active): Act 3 clear rate 15-35%.
 */
import { stepRun, newRun, instantiateCard } from '../src/engine/run';
import { initialMeta, applyMetaDelta } from '../src/engine/meta';
import type { GameAction, MetaProfile, RunState, ClassId } from '../src/engine/types';
import { isCardPlayable } from '../src/engine/damage';
import { CARD_BY_ID, PASSIVE_NODES, PASSIVE_NODE_BY_ID } from '../src/content/registry';
import { isNodeAllocatable } from '../src/engine/passiveTree';

const TOTAL_RUNS = 1000;
const SOFTLOCK_TURN_CAP = 400;

const CLASSES: ClassId[] = ['titan', 'necromancer', 'mercenary'];
const ASCENDANCY_BY_CLASS: Record<ClassId, string> = {
  titan: 'earthshaker',
  necromancer: 'lich',
  mercenary: 'tactician',
};

interface SimResult {
  runs: number;
  act1Clears: number;
  act3Clears: number;
  victories: number;
  deaths: number;
  softlocks: number;
  exceptions: number;
}

function emptyResult(): SimResult {
  return { runs: 0, act1Clears: 0, act3Clears: 0, victories: 0, deaths: 0, softlocks: 0, exceptions: 0 };
}

function heuristicTurn(state: RunState, meta: MetaProfile, rngSeedCounter: { n: number }): GameAction | null {
  const combat = state.combat;
  if (!combat) return null;
  if (combat.enemies.length === 0) return { type: 'END_TURN' };
  // Play any playable card: prefer damage cards, then guard, then utility.
  const playable = combat.hand.filter((c) => isCardPlayable(state, c));
  const scored = playable
    .map((c) => {
      const def = CARD_BY_ID[c.defId];
      let score = (def?.damage ?? 0) * 2 + (def?.guard ?? 0) * 1.5 + (def?.draw ?? 0) * 3 + (def?.heal ?? 0) * 2;
      score -= c.cost * 1.0;
      return { card: c, score };
    })
    .sort((a, b) => b.score - a.score);
  void rngSeedCounter;
  // Defensive abilities before ending the turn
  const lifeFlask = state.equipment.life_flask;
  const utilityFlask = state.equipment.utility_flask;
  const hpPct = state.hp / state.maxHp;
  if (lifeFlask && (lifeFlask.charges ?? 0) >= (lifeFlask.chargesPerUse ?? 10) && hpPct < 0.55) {
    return { type: 'USE_FLASK', slot: 'life_flask' };
  }
  if (utilityFlask && (utilityFlask.charges ?? 0) >= (utilityFlask.chargesPerUse ?? 10) && hpPct < 0.8) {
    return { type: 'USE_FLASK', slot: 'utility_flask' };
  }
  if (scored.length > 0 && scored[0].score > -1) {
    const pick = scored[0].card;
    const target = combat.enemies[0]?.id;
    return { type: 'PLAY_CARD', instanceId: pick.instanceId, targetEnemyId: target };
  }
  if (!combat.dodgeUsedThisTurn && combat.energy >= 1) {
    return { type: 'DODGE_ROLL' };
  }
  return { type: 'END_TURN' };
}

function playBotRun(seed: string, classId: ClassId, tier: number, ascendancyPoints: number): {
  outcome: 'victory' | 'death' | 'softlock';
  act1Cleared: boolean;
  act3Cleared: boolean;
  exception: boolean;
} {
  const meta: MetaProfile = { ...initialMeta(), classAscendancyPoints: { titan: ascendancyPoints, necromancer: ascendancyPoints, mercenary: ascendancyPoints } };
  let state = newRun({
    classId,
    seed,
    waystoneTier: tier,
    meta,
    ascendancyId: tier > 0 ? ASCENDANCY_BY_CLASS[classId] : null,
  });
  let actsCleared = 0;
  let turns = 0;
  try {
    // Ancient blessing
    state = stepRun(state, { type: 'PICK_ANCIENT_RELIC', relicId: 'bl_stoneheart' }, meta).state;
    while (state.phase !== 'game_over' && state.phase !== 'victory' && turns < SOFTLOCK_TURN_CAP) {
      turns++;
      switch (state.phase) {
        case 'map': {
          const reachable = state.map.reachableNodeIds;
          if (reachable.length === 0) return { outcome: 'softlock', act1Cleared: actsCleared >= 1, act3Cleared: actsCleared >= 3, exception: false };
          // Greedy passive allocation: spend all points on the first allocatable node
          if (state.passiveTree.unspentPoints > 0) {
            const candidate = PASSIVE_NODES.find((n) => isNodeAllocatable(state, n.id, 'shared').ok);
            if (candidate) {
              state = stepRun(state, { type: 'ALLOCATE_PASSIVE', nodeId: candidate.id, mode: 'shared' }, meta).state;
              break;
            }
          }
          const combatNode = state.map.nodes.find((n) => n.id === reachable.find((r) => state.map.nodes.find((x) => x.id === r)?.kind === 'combat'));
          const chosen = combatNode?.id ?? reachable[0];
          state = stepRun(state, { type: 'MOVE_TO_NODE', nodeId: chosen }, meta).state;
          break;
        }
        case 'combat': {
          let guard = 0;
          let defensiveThisTurn = 0;
          while (state.phase === 'combat' && guard < 120) {
            guard++;
            const action = heuristicTurn(state, meta, { n: turns });
            if (!action) break;
            if (action.type === 'USE_FLASK') {
              defensiveThisTurn++;
              if (defensiveThisTurn > 4) break;
            }
            if (action.type === 'END_TURN') {
              const combat = state.combat!;
              if (!combat.dodgeUsedThisTurn && combat.energy >= 1) {
                state = stepRun(state, { type: 'DODGE_ROLL' }, meta).state;
              }
              state = stepRun(state, { type: 'END_TURN' }, meta).state;
              break;
            }
            state = stepRun(state, action, meta).state;
          }
          if (guard >= 120) return { outcome: 'softlock', act1Cleared: actsCleared >= 1, act3Cleared: actsCleared >= 3, exception: false };
          break;
        }
        case 'reward': {
          const reward = state.pendingReward;
          if (reward) {
            state = stepRun(state, { type: 'CLAIM_REWARD', kind: 'gold' }, meta).state;
            if (state.phase === 'reward' && state.pendingReward) {
              const choices = state.pendingReward.cardChoices;
              const best = [...choices].sort((a, b) => (CARD_BY_ID[b.defId]?.damage ?? 0) - (CARD_BY_ID[a.defId]?.damage ?? 0))[0];
              if (best) {
                state = stepRun(state, { type: 'CLAIM_REWARD', kind: 'card', id: best.defId }, meta).state;
              } else {
                state = stepRun(state, { type: 'CLAIM_REWARD', kind: 'skip' }, meta).state;
              }
            }
          }
          if (state.phase === 'reward') state = stepRun(state, { type: 'FINISH_REWARD' }, meta).state;
          if (state.phase === 'ancient_intro') actsCleared++;
          break;
        }
        case 'event': {
          state = stepRun(state, { type: 'EVENT_CHOICE', optionIndex: 0 }, meta).state;
          break;
        }
        case 'campfire': {
          state = stepRun(state, { type: 'CAMPFIRE_ACTION', choice: 'rest' }, meta).state;
          break;
        }
        case 'merchant': {
          if (state.merchantState && state.gold >= 60) {
            const idx = state.merchantState.items.findIndex((it) => it.kind === 'card');
            if (idx >= 0 && state.gold >= state.merchantState.items[idx].price) {
              state = stepRun(state, { type: 'MERCHANT_BUY', itemIndex: idx }, meta).state;
            }
          }
          state = stepRun(state, { type: 'LEAVE_MERCHANT' }, meta).state;
          break;
        }
        case 'treasure': {
          state = stepRun(state, { type: 'CLAIM_REWARD', kind: 'gold' }, meta).state;
          if (state.phase === 'reward') state = stepRun(state, { type: 'FINISH_REWARD' }, meta).state;
          break;
        }
        case 'ancient_intro': {
          state = stepRun(state, { type: 'PICK_ANCIENT_RELIC', relicId: 'bl_stoneheart' }, meta).state;
          break;
        }
        default:
          return { outcome: 'softlock', act1Cleared: actsCleared >= 1, act3Cleared: actsCleared >= 3, exception: false };
      }
    }
    if (turns >= SOFTLOCK_TURN_CAP) {
      return { outcome: 'softlock', act1Cleared: actsCleared >= 1, act3Cleared: actsCleared >= 3, exception: false };
    }
    return {
      outcome: state.phase === 'victory' ? 'victory' : 'death',
      act1Cleared: actsCleared >= 1 || state.act >= 2,
      act3Cleared: state.phase === 'victory',
      exception: false,
    };
  } catch {
    return { outcome: 'softlock', act1Cleared: actsCleared >= 1, act3Cleared: actsCleared >= 3, exception: true };
  }
}

function simulate(label: string, tier: number, ascendancyPoints: number, runCount: number): SimResult {
  const result = emptyResult();
  for (let i = 0; i < runCount; i++) {
    const classId = CLASSES[i % CLASSES.length];
    const outcome = playBotRun(`sim-${label}-${i}`, classId, tier, ascendancyPoints);
    result.runs++;
    if (outcome.exception) result.exceptions++;
    if (outcome.outcome === 'softlock' && !outcome.exception) result.softlocks++;
    if (outcome.act1Cleared) result.act1Clears++;
    if (outcome.act3Cleared) result.act3Clears++;
    if (outcome.outcome === 'victory') result.victories++;
    if (outcome.outcome === 'death') result.deaths++;
  }
  return result;
}

function report(label: string, r: SimResult) {
  const pct = (n: number) => ((n / Math.max(1, r.runs)) * 100).toFixed(1);
  console.log(`\n=== ${label} (${r.runs} runs) ===`);
  console.log(`  Act 1 clear rate : ${pct(r.act1Clears)}%`);
  console.log(`  Act 3 clear rate: ${pct(r.act3Clears)}%`);
  console.log(`  Victories        : ${pct(r.victories)}%`);
  console.log(`  Deaths           : ${pct(r.deaths)}%`);
  console.log(`  Softlocks        : ${r.softlocks}`);
  console.log(`  Exceptions       : ${r.exceptions}`);
}

function main() {
  void instantiateCard;
  void applyMetaDelta;
  const t0 = simulate('tier0', 0, 0, Math.floor(TOTAL_RUNS * 0.5));
  report('Tier 0 (base)', t0);
  const t3 = simulate('tier3', 3, 4, Math.floor(TOTAL_RUNS * 0.3));
  report('Tier 3 (+4 Ascendancy points)', t3);
  const t8 = simulate('tier8', 8, 6, Math.floor(TOTAL_RUNS * 0.2));
  report('Tier 8 (+6 Ascendancy points)', t8);

  const all = {
    runs: t0.runs + t3.runs + t8.runs,
    exceptions: t0.exceptions + t3.exceptions + t8.exceptions,
    softlocks: t0.softlocks + t3.softlocks + t8.softlocks,
  };
  console.log(`\n=== Totals: ${all.runs} runs, ${all.exceptions} exceptions, ${all.softlocks} softlocks ===`);

  const gates: { name: string; pass: boolean }[] = [
    { name: '0 uncaught exceptions', pass: all.exceptions === 0 },
    { name: '0 softlocks / infinite loops', pass: all.softlocks === 0 },
    { name: 'Tier 0 Act 1 clear rate 60-85%', pass: t0.act1Clears / t0.runs >= 0.6 && t0.act1Clears / t0.runs <= 0.85 },
    { name: 'Tier 0 Act 3 clear rate 20-45%', pass: t0.act3Clears / t0.runs >= 0.2 && t0.act3Clears / t0.runs <= 0.45 },
    { name: 'Tier 3 Act 3 clear rate 15-35%', pass: t3.act3Clears / t3.runs >= 0.15 && t3.act3Clears / t3.runs <= 0.35 },
  ];
  console.log('\n=== Acceptance gates ===');
  let allPass = true;
  for (const g of gates) {
    console.log(`  ${g.pass ? 'PASS' : 'FAIL'}  ${g.name}`);
    if (!g.pass) allPass = false;
  }
  console.log(allPass ? '\nALL BALANCE GATES PASSED' : '\nBALANCE GATES FAILED — tuning required');
  if (!allPass) (globalThis as { process?: { exitCode: number } }).process!.exitCode = 1;
}

main();
