import { describe, it, expect } from 'vitest';
import { calculateDamage, previewCardResolution } from '../damage';
import { Rng } from '../rng';
import { getCardDef } from '../../content/cards/allCards';
import { getSupportDef } from '../../content/supports';
import type { CombatState, RunState, EnemyState, CardInstance } from '../types';

function makeMockEnemy(overrides: Partial<EnemyState> = {}): EnemyState {
  return {
    instanceId: 'e1',
    defId: 'en_mire_rat',
    name: 'Test Enemy',
    hp: 100,
    maxHp: 100,
    guard: 0,
    energyShield: 0,
    maxEnergyShield: 0,
    armor: 0,
    resistances: { Physical: 0, Fire: 0, Cold: 0, Lightning: 0, Chaos: 0 },
    ailmentThreshold: 50,
    stunBuildup: 0,
    freezeBuildup: 0,
    electrocuteBuildup: 0,
    igniteTurns: 0,
    igniteDmg: 0,
    bleedTurns: 0,
    bleedDmg: 0,
    poisonTurns: 0,
    poisonDmg: 0,
    doom: 0,
    heavyStunned: false,
    frozen: false,
    electrocuted: false,
    stunImmunity: 0,
    freezeImmunity: 0,
    electrocuteImmunity: 0,
    vulnerable: 0,
    weak: 0,
    rareModIds: [],
    intent: null,
    isElite: false,
    isBoss: false,
    phase: 1,
    ...overrides,
  };
}

function makeMockCombat(overrides: Partial<CombatState> = {}): CombatState {
  return {
    enemies: [],
    drawPile: [],
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 3,
    maxEnergy: 3,
    guard: 0,
    energyShield: 0,
    maxEnergyShield: 0,
    ammo: 0,
    maxAmmo: 0,
    evasionCharges: 0,
    activeWeaponSet: 1,
    turn: 1,
    cardsPlayedThisTurn: 0,
    dodgeUsedThisTurn: false,
    weaponSwapUsedThisTurn: false,
    tookUnblockedDamageLastTurn: false,
    companion: null,
    actionQueue: [],
    queueDepth: 0,
    playerIgniteTurns: 0,
    playerIgniteDmg: 0,
    playerBleedTurns: 0,
    playerBleedDmg: 0,
    playerPoisonTurns: 0,
    playerPoisonDmg: 0,
    playerVulnerable: 0,
    playerWeak: 0,
    elementalGuard: 0,
    aftershocks: [],
    castOnFreezeTriggered: false,
    firstSpellUsed: false,
    firstAttackUsed: false,
    slyWindowActive: true,
    legionBuff: null,
    ...overrides,
  };
}

function makeMockRun(overrides: Partial<RunState> = {}): RunState {
  return {
    schemaVersion: 1,
    phase: 'combat',
    rng: { seed: 'test', map: 0, loot: 0, combat: 0, event: 0 },
    classId: 'titan',
    ascendancyId: null,
    allocatedAscendancyNodes: [],
    waystone: { tier: 0, modifierIds: [], corrupted: false, bonusRewardMult: 1 },
    act: 1,
    biomeVariant: 'A',
    floor: 1,
    endlessWave: 0,
    gold: 0,
    hp: 80,
    maxHp: 80,
    baseEs: 0,
    maxSpirit: 100,
    deck: [],
    supportInventory: [],
    spiritCards: [],
    equipment: {},
    currencies: { transmute: 0, augment: 0, regal: 0, chaos: 0, jeweller: 0, vaal: 0 },
    relicIds: [],
    passiveTree: { unspentPoints: 0, allocatedShared: [], allocatedSet1: [], allocatedSet2: [], freeRespecsRemaining: 0 },
    map: { nodes: [], currentNodeId: null, act: 1, biomeVariant: 'A' },
    combat: null,
    pendingReward: null,
    activeEvent: null,
    merchantState: null,
    stats: { elitesSlain: 0, bossesSlain: 0, cardsPlayed: 0, totalDamageDealt: 0 },
    ...overrides,
  };
}

function makeCardInstance(defId: string, overrides: Partial<CardInstance> = {}): CardInstance {
  const def = getCardDef(defId);
  return {
    instanceId: 'c1',
    defId,
    rarity: def.rarity,
    maxSockets: def.defaultSockets,
    socketedSupportIds: [],
    affixes: [],
    corrupted: false,
    cooldown: 0,
    exhaustCount: 0,
    affliction: null,
    ...overrides,
  };
}

describe('Damage Pipeline', () => {
  it('calculates base damage correctly', () => {
    const cardDef = getCardDef('titan_heavy_slam');
    const cardInstance = makeCardInstance('titan_heavy_slam');
    const combat = makeMockCombat();
    const run = makeMockRun();
    const target = makeMockEnemy();
    const rng = new Rng(12345);

    const result = calculateDamage({
      cardDef,
      cardInstance,
      socketedSupports: [],
      attackerModifiers: [],
      target,
      isPlayerTarget: false,
      combat,
      run,
      rng,
      disableCrit: true,
    });

    expect(result.finalDamage).toBeGreaterThan(0);
    expect(result.damageType).toBe('Physical');
  });

  it('applies flat damage modifiers before increased/more', () => {
    const cardDef = getCardDef('titan_heavy_slam'); // 8 base damage
    const cardInstance = makeCardInstance('titan_heavy_slam');
    const combat = makeMockCombat();
    const run = makeMockRun();
    const target = makeMockEnemy({ armor: 0 });
    const rng = new Rng(12345);

    const baseResult = calculateDamage({
      cardDef, cardInstance, socketedSupports: [], attackerModifiers: [],
      target, isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    const withFlat = calculateDamage({
      cardDef, cardInstance, socketedSupports: [],
      attackerModifiers: [{ id: 'test', source: 'test', stat: 'damage', op: 'flat', value: 5 }],
      target, isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    expect(withFlat.finalDamage).toBeGreaterThan(baseResult.finalDamage);
  });

  it('applies More multipliers multiplicatively', () => {
    const cardDef = getCardDef('titan_heavy_slam');
    const cardInstance = makeCardInstance('titan_heavy_slam');
    const combat = makeMockCombat();
    const run = makeMockRun();
    const target = makeMockEnemy({ armor: 0 });
    const rng = new Rng(12345);

    const base = calculateDamage({
      cardDef, cardInstance, socketedSupports: [], attackerModifiers: [],
      target, isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    const withMore = calculateDamage({
      cardDef, cardInstance, socketedSupports: [],
      attackerModifiers: [
        { id: 'm1', source: 'test', stat: 'damage', op: 'more', value: 50 },
        { id: 'm2', source: 'test', stat: 'damage', op: 'more', value: 50 },
      ],
      target, isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    // 1.5 * 1.5 = 2.25x
    expect(withMore.finalDamage).toBeGreaterThan(base.finalDamage * 2);
  });

  it('armor reduces physical damage', () => {
    const cardDef = getCardDef('titan_heavy_slam');
    const cardInstance = makeCardInstance('titan_heavy_slam');
    const combat = makeMockCombat();
    const run = makeMockRun();
    const rng = new Rng(12345);

    const noArmor = calculateDamage({
      cardDef, cardInstance, socketedSupports: [], attackerModifiers: [],
      target: makeMockEnemy({ armor: 0 }), isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    const withArmor = calculateDamage({
      cardDef, cardInstance, socketedSupports: [], attackerModifiers: [],
      target: makeMockEnemy({ armor: 50 }), isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    expect(withArmor.finalDamage).toBeLessThan(noArmor.finalDamage);
  });

  it('resistances reduce elemental damage', () => {
    const cardDef = getCardDef('necro_chaos_bolt');
    const cardInstance = makeCardInstance('necro_chaos_bolt');
    const combat = makeMockCombat();
    const run = makeMockRun({ classId: 'necromancer' });
    const rng = new Rng(12345);

    const noRes = calculateDamage({
      cardDef, cardInstance, socketedSupports: [], attackerModifiers: [],
      target: makeMockEnemy({ resistances: { Physical: 0, Fire: 0, Cold: 0, Lightning: 0, Chaos: 0 } }),
      isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    const withRes = calculateDamage({
      cardDef, cardInstance, socketedSupports: [], attackerModifiers: [],
      target: makeMockEnemy({ resistances: { Physical: 0, Fire: 0, Cold: 0, Lightning: 0, Chaos: 50 } }),
      isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    expect(withRes.finalDamage).toBeLessThan(noRes.finalDamage);
  });

  it('Vulnerable increases damage taken by 50%', () => {
    const cardDef = getCardDef('titan_heavy_slam');
    const cardInstance = makeCardInstance('titan_heavy_slam');
    const combat = makeMockCombat();
    const run = makeMockRun();
    const rng = new Rng(12345);

    const normal = calculateDamage({
      cardDef, cardInstance, socketedSupports: [], attackerModifiers: [],
      target: makeMockEnemy({ vulnerable: 0 }), isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    const vulnerable = calculateDamage({
      cardDef, cardInstance, socketedSupports: [], attackerModifiers: [],
      target: makeMockEnemy({ vulnerable: 2 }), isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    expect(vulnerable.finalDamage).toBeGreaterThan(normal.finalDamage);
  });

  it('previewCardResolution returns consistent results', () => {
    const cardDef = getCardDef('titan_heavy_slam');
    const cardInstance = makeCardInstance('titan_heavy_slam');
    const combat = makeMockCombat();
    const run = makeMockRun();
    const target = makeMockEnemy();

    const preview = previewCardResolution(cardDef, cardInstance, [], [], target, combat, run);

    expect(preview.minDamage).toBeGreaterThan(0);
    expect(preview.maxDamage).toBeGreaterThanOrEqual(preview.minDamage);
    expect(preview.critChance).toBeGreaterThanOrEqual(0);
    expect(preview.critChance).toBeLessThanOrEqual(100);
  });

  it('support gem modifiers apply correctly', () => {
    const cardDef = getCardDef('titan_heavy_slam');
    const cardInstance = makeCardInstance('titan_heavy_slam', { socketedSupportIds: ['sup_brutality'] });
    const brutality = getSupportDef('sup_brutality');
    const combat = makeMockCombat();
    const run = makeMockRun();
    const target = makeMockEnemy({ armor: 0 });
    const rng = new Rng(12345);

    const base = calculateDamage({
      cardDef, cardInstance: makeCardInstance('titan_heavy_slam'), socketedSupports: [], attackerModifiers: [],
      target, isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    const withSupport = calculateDamage({
      cardDef, cardInstance, socketedSupports: [brutality], attackerModifiers: [],
      target, isPlayerTarget: false, combat, run, rng, disableCrit: true,
    });

    expect(withSupport.finalDamage).toBeGreaterThan(base.finalDamage);
  });
});
