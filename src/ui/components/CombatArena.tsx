import { useEffect, useRef, useState } from 'react';
import { useGame } from '../store';
import { CardView } from './CardView';
import { VfxEngine } from '../vfx/vfxEngine';
import { synth, type SfxName } from '../../audio/synth';
import { buildEntityRig, animDescriptor, electrocutePolyline } from '../art/entitySprites';
import { isCardPlayable } from '../../engine/damage';
import type { DamageType, VisualEvent } from '../../engine/types';
import { WAYSTONE_MODS } from '../../content/waystoneMods';

const DAMAGE_SFX: Record<DamageType, SfxName> = {
  Physical: 'hit_physical',
  Fire: 'hit_fire',
  Cold: 'hit_cold',
  Lightning: 'hit_lightning',
  Chaos: 'hit_chaos',
};

export function CombatArena() {
  const { run, dispatch, events, speed } = useGame();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const vfxRef = useRef(new VfxEngine());
  const [tick, setTick] = useState(0);
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);
  const processedEvents = useRef<VisualEvent[]>([]);

  const combat = run?.combat ?? null;

  // VFX + SFX from engine events
  useEffect(() => {
    if (!combat) return;
    const vfx = vfxRef.current;
    for (const ev of events) {
      if (processedEvents.current.includes(ev)) continue;
      processedEvents.current.push(ev);
      if (ev.type === 'DAMAGE_DEALT') {
        vfx.hitByType(ev.targetId === 'player' ? 140 : 940, ev.targetId === 'player' ? 420 : 300, ev.damageType);
        vfx.floatText(ev.targetId === 'player' ? 140 : 940, ev.targetId === 'player' ? 380 : 260, String(ev.amount), ev.crit);
        synth.play(DAMAGE_SFX[ev.damageType]);
      } else if (ev.type === 'ENEMY_DIED') {
        vfx.doomVortex(940, 300);
      } else if (ev.type === 'CARD_PLAYED') {
        synth.play('card_draw');
      } else if (ev.type === 'CORRUPTION_RESULT') {
        synth.play('vaal_corrupt');
      }
    }
  }, [events, combat]);

  // Animation loop
  useEffect(() => {
    if (!combat) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      vfxRef.current.step(dt);
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, 1280, 720);
        vfxRef.current.draw(ctx);
      }
      setTick((t) => t + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [combat]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!combat) return;
      if (e.key === 'e' || e.key === 'E') dispatch({ type: 'END_TURN' });
      else if (e.key === 'r' || e.key === 'R') dispatch({ type: 'DODGE_ROLL' });
      else if (e.key === 'Tab') { e.preventDefault(); dispatch({ type: 'SWAP_WEAPON_SET' }); }
      else if (e.key === 'q' || e.key === 'Q') dispatch({ type: 'USE_FLASK', slot: 'life_flask' });
      else if (e.key === 'w' || e.key === 'W') dispatch({ type: 'USE_FLASK', slot: 'utility_flask' });
      else if (/^[1-9]$/.test(e.key)) {
        const idx = Number(e.key) - 1;
        const card = combat.hand[idx];
        if (card) dispatch({ type: 'PLAY_CARD', instanceId: card.instanceId, targetEnemyId: selectedTarget ?? combat.enemies[0]?.id });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [combat, dispatch, selectedTarget]);

  if (!run || !combat) return null;
  const target = combat.enemies.find((e) => e.id === selectedTarget) ?? combat.enemies[0] ?? null;
  void tick;

  return (
    <div className="relative flex-1 overflow-hidden">
      <canvas ref={canvasRef} width={1280} height={720} className="absolute inset-0 w-full h-full pointer-events-none" />
      <div className="relative h-full flex flex-col">
        {/* Enemy zone */}
        <div className="flex justify-end gap-6 p-6 pr-16">
          {combat.enemies.map((enemy) => {
            const rig = buildEntityRig(enemy.spriteRig, enemy.defId);
            const anim = animDescriptor(enemy.locked === 'freeze' ? 'frozen' : enemy.locked === 'stun' ? 'stunned' : enemy.locked === 'electrocute' ? 'electrocuted' : 'idle', Date.now() % 2400, enemy.hp);
            const selected = selectedTarget === enemy.id || (selectedTarget === null && combat.enemies[0]?.id === enemy.id);
            return (
              <button
                key={enemy.id}
                onClick={() => setSelectedTarget(enemy.id)}
                className={`relative w-32 h-40 flex flex-col items-center justify-end rounded-lg border-2 ${selected ? 'border-amber-400' : 'border-transparent'}`}
                style={{ transform: anim.transform, transition: 'transform 60ms' }}
              >
                {enemy.locked === 'electrocute' && (
                  <svg className="absolute inset-0 pointer-events-none" viewBox={`0 0 128 160`}>
                    <path d={electrocutePolyline(enemy.hp, 128, 160)} stroke="#aee0ff" strokeWidth={2} fill="none" opacity={0.9} />
                  </svg>
                )}
                <svg width={68} height={90} viewBox="0 0 68 96" className="drop-shadow-lg">
                  {rig.parts.map((part, i) => (
                    <path key={i} d={part.path} fill={part.fill} stroke={part.stroke} strokeWidth={1.5} />
                  ))}
                </svg>
                <div className="text-xs font-cinzel">{enemy.name}{enemy.isElite ? ' ★' : ''}{enemy.isBoss ? ' ☠' : ''}</div>
                <div className="w-28 h-2 bg-stone-800 rounded overflow-hidden">
                  <div className="h-full bg-red-700" style={{ width: `${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%` }} />
                </div>
                {(enemy.energyShield ?? 0) > 0 && (
                  <div className="w-28 h-1 bg-stone-800 rounded overflow-hidden">
                    <div className="h-full bg-cyan-400" style={{ width: `${(enemy.energyShield / Math.max(1, enemy.maxEnergyShield)) * 100}%` }} />
                  </div>
                )}
                <div className="flex gap-1 w-28 mt-0.5">
                  <div className="flex-1 h-1 bg-stone-800"><div className="h-full bg-amber-500" style={{ width: `${Math.min(100, enemy.stunBuildup)}%` }} /></div>
                  <div className="flex-1 h-1 bg-stone-800"><div className="h-full bg-cyan-400" style={{ width: `${Math.min(100, enemy.freezeBuildup)}%` }} /></div>
                  <div className="flex-1 h-1 bg-stone-800"><div className="h-full bg-blue-400" style={{ width: `${Math.min(100, enemy.electrocuteBuildup)}%` }} /></div>
                </div>
                <div className="flex gap-1 mt-0.5 text-[9px]">
                  {enemy.intents.map((intent, i) => (
                    <span key={i} className="px-1 rounded bg-stone-800 border border-stone-600" title={intent.kind}>
                      {intent.kind === 'attack' ? `⚔${intent.damage}` : intent.kind === 'multi_attack' ? `⚔x${intent.times}` : intent.kind === 'slam_aoe' ? `💥${intent.damage}` : intent.kind === 'guard' ? '🛡' : intent.kind === 'buff' ? '↑' : intent.kind === 'debuff' ? '↓' : '⛓'}
                    </span>
                  ))}
                </div>
                {enemy.rareModIds.length > 0 && (
                  <div className="text-[8px] text-amber-300">{enemy.rareModIds.length} rare mods</div>
                )}
              </button>
            );
          })}
        </div>

        {/* Player zone */}
        <div className="flex-1 flex items-end px-10 pb-2">
          <div className="w-40 space-y-1">
            <svg width={80} height={110} viewBox="0 0 68 96" className="drop-shadow-lg">
              {buildEntityRig(run.classId, run.classId).parts.map((part, i) => (
                <path key={i} d={part.path} fill={part.fill} stroke={part.stroke} strokeWidth={1.5} />
              ))}
            </svg>
            <div className="text-sm font-cinzel capitalize">{run.classId}{run.ascendancyId ? ` • ${run.ascendancyId}` : ''}</div>
            <div className="w-36 h-3 bg-stone-800 rounded overflow-hidden border border-stone-600">
              <div className="h-full bg-red-700" style={{ width: `${(run.hp / run.maxHp) * 100}%` }} />
            </div>
            <div className="w-36 h-1.5 bg-stone-800 rounded overflow-hidden">
              <div className="h-full bg-cyan-400" style={{ width: `${(combat.energyShield / Math.max(1, run.baseEs)) * 100}%` }} />
            </div>
            <div className="text-xs font-mono">HP {run.hp}/{run.maxHp} • Guard {combat.guard} • ES {combat.energyShield}</div>
            <div className="text-xs font-mono text-sky-300">Energy {combat.energy}/{combat.maxEnergy}{run.classId === 'mercenary' ? ` • Ammo ${combat.ammo}/${combat.maxAmmo}` : ''}</div>
            {combat.companion && (
              <div className="text-[10px] text-purple-300">Companion: {combat.companion.hp}/{combat.companion.maxHp} HP ({combat.companion.damage} dmg)</div>
            )}
          </div>
        </div>

        {/* Hand arc */}
        <div className="h-60 flex items-end justify-center gap-2 pb-2 overflow-x-auto">
          {combat.hand.map((card, i) => (
            <div key={card.instanceId} style={{ transform: `rotate(${(i - (combat.hand.length - 1) / 2) * 3}deg)` }}>
              <CardView
                card={card}
                run={run}
                target={target}
                playable={isCardPlayable(run, card)}
                onClick={() => dispatch({ type: 'PLAY_CARD', instanceId: card.instanceId, targetEnemyId: target?.id })}
              />
            </div>
          ))}
        </div>

        {/* Action bar */}
        <div className="flex items-center justify-center gap-3 pb-3 text-sm">
          <button className="px-3 py-1.5 rounded bg-stone-800 border border-stone-600" onClick={() => dispatch({ type: 'USE_FLASK', slot: 'life_flask' })}>
            Life Flask ({run.equipment.life_flask?.charges ?? 0} ch) [Q]
          </button>
          <button className="px-3 py-1.5 rounded bg-stone-800 border border-stone-600" onClick={() => dispatch({ type: 'USE_FLASK', slot: 'utility_flask' })}>
            Utility Flask ({run.equipment.utility_flask?.charges ?? 0} ch) [W]
          </button>
          <button className="px-3 py-1.5 rounded bg-stone-800 border border-stone-600" onClick={() => dispatch({ type: 'DODGE_ROLL' })} disabled={combat.dodgeUsedThisTurn}>
            Dodge Roll [R]
          </button>
          <button className="px-3 py-1.5 rounded bg-stone-800 border border-stone-600" onClick={() => dispatch({ type: 'SWAP_WEAPON_SET' })} disabled={combat.weaponSwapUsedThisTurn}>
            Weapon Set {combat.activeWeaponSet} [Tab]
          </button>
          <button className="px-4 py-1.5 rounded bg-amber-600 text-stone-950 font-bold" onClick={() => dispatch({ type: 'END_TURN' })}>
            End Turn [E]
          </button>
          <span className="text-[10px] text-stone-500">Speed: {speed === 0 ? 'Instant' : `${speed}x`}</span>
        </div>
      </div>

      {/* Waystone mod badges */}
      <div className="absolute top-2 left-2 flex flex-wrap gap-1 max-w-xs">
        {run.waystone.modifierIds.map((id) => {
          const mod = WAYSTONE_MODS.find((m) => m.id === id);
          return <span key={id} className="text-[9px] px-1 py-0.5 rounded bg-purple-900/60 border border-purple-600" title={mod?.effect}>{mod?.name ?? id}</span>;
        })}
      </div>
    </div>
  );
}
