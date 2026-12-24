import { useEffect } from 'react';
import { useGameStore } from '../store';
import { getCardDef } from '../../content/cards/allCards';
import { audioSynth } from '../../audio/synth';

export function CombatArena() {
  const { run, dispatch } = useGameStore();

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (!run?.combat) return;
      if (e.key === 'e' || e.key === 'E') dispatch({ type: 'END_TURN' });
      if (e.key === 'r' || e.key === 'R') dispatch({ type: 'DODGE_ROLL' });
      if (e.key === 'Tab') { e.preventDefault(); dispatch({ type: 'SWAP_WEAPON_SET' }); }
      if (e.key === 'q' || e.key === 'Q') dispatch({ type: 'USE_FLASK', slot: 'life_flask' });
      if (e.key === 'w' || e.key === 'W') dispatch({ type: 'USE_FLASK', slot: 'utility_flask' });
      const num = parseInt(e.key);
      if (num >= 1 && num <= 9 && run.combat.hand[num - 1]) {
        dispatch({ type: 'PLAY_CARD', instanceId: run.combat.hand[num - 1].instanceId });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [run, dispatch]);

  if (!run?.combat) return null;
  const combat = run.combat;

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top HUD */}
      <div className="panel" style={{ padding: '8px 16px', display: 'flex', gap: 16, alignItems: 'center', borderRadius: 0 }}>
        <span className="font-display" style={{ color: 'var(--color-gold)' }}>{run.classId}</span>
        <span style={{ color: 'var(--color-red)' }}>HP: {run.hp}/{run.maxHp}</span>
        {combat.maxEnergyShield > 0 && <span style={{ color: 'var(--color-blue)' }}>ES: {combat.energyShield}/{combat.maxEnergyShield}</span>}
        <span style={{ color: 'var(--color-gold)' }}>Guard: {combat.guard}</span>
        <span>Energy: {combat.energy}/{combat.maxEnergy}</span>
        {combat.maxAmmo > 0 && <span>Ammo: {combat.ammo}/{combat.maxAmmo}</span>}
        <span>Turn: {combat.turn}</span>
        <span style={{ marginLeft: 'auto' }}>Weapon Set: {combat.activeWeaponSet === 1 ? 'I' : 'II'}</span>
      </div>

      {/* Enemy Zone */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 32, padding: 24 }}>
        {combat.enemies.map((enemy) => (
          <div key={enemy.instanceId} className="panel" style={{ padding: 16, minWidth: 140, textAlign: 'center', borderColor: enemy.isBoss ? 'var(--color-purple)' : enemy.isElite ? 'var(--color-gold)' : 'var(--color-border)' }}>
            <div className="font-display" style={{ fontSize: 14 }}>{enemy.name}</div>
            {enemy.intent && (
              <div style={{ fontSize: 11, color: 'var(--color-red)', margin: '4px 0' }}>
                {enemy.intent.description}: {enemy.intent.damage}{enemy.intent.hits > 1 ? `x${enemy.intent.hits}` : ''}
              </div>
            )}
            <div style={{ fontSize: 12 }}>HP: {enemy.hp}/{enemy.maxHp}</div>
            {enemy.guard > 0 && <div style={{ fontSize: 11, color: 'var(--color-gold)' }}>Guard: {enemy.guard}</div>}
            {enemy.energyShield > 0 && <div style={{ fontSize: 11, color: 'var(--color-blue)' }}>ES: {enemy.energyShield}</div>}
            {/* Ailment meters */}
            <div style={{ marginTop: 8, fontSize: 10 }}>
              {enemy.stunBuildup > 0 && <div style={{ color: '#e67e22' }}>Stun: {enemy.stunBuildup}%</div>}
              {enemy.freezeBuildup > 0 && <div style={{ color: '#4589d6' }}>Freeze: {enemy.freezeBuildup}%</div>}
              {enemy.electrocuteBuildup > 0 && <div style={{ color: '#f1c40f' }}>Electro: {enemy.electrocuteBuildup}%</div>}
            </div>
            {/* Status icons */}
            <div style={{ fontSize: 14, marginTop: 4 }}>
              {enemy.heavyStunned && '💫'}
              {enemy.frozen && '❄'}
              {enemy.electrocuted && '⚡'}
              {enemy.igniteTurns > 0 && '🔥'}
              {enemy.bleedTurns > 0 && '🩸'}
              {enemy.poisonTurns > 0 && '☠'}
              {enemy.doom > 0 && `💀${enemy.doom}`}
              {enemy.vulnerable > 0 && '🔓'}
              {enemy.weak > 0 && '↓'}
            </div>
          </div>
        ))}
      </div>

      {/* Player stats */}
      <div style={{ padding: '0 24px', display: 'flex', gap: 16, fontSize: 12 }}>
        {combat.evasionCharges > 0 && <span style={{ color: 'var(--color-green)' }}>Evasion: {combat.evasionCharges}</span>}
        {combat.companion && <span style={{ color: 'var(--color-purple)' }}>Companion: {combat.companion.name} ({combat.companion.hp}/{combat.companion.maxHp})</span>}
      </div>

      {/* Hand */}
      <div style={{ padding: 16, display: 'flex', justifyContent: 'center', gap: 8, minHeight: 180 }}>
        {combat.hand.map((card, idx) => {
          const def = getCardDef(card.defId);
          const canAfford = combat.energy >= def.energyCost;
          return (
            <div
              key={card.instanceId}
              onClick={() => {
                if (canAfford && !def.isQuest) {
                  audioSynth.playSfx('card_draw');
                  dispatch({ type: 'PLAY_CARD', instanceId: card.instanceId, targetEnemyId: combat.enemies[0]?.instanceId });
                }
              }}
              style={{
                width: 100,
                height: 140,
                border: `2px solid ${def.rarity === 'Rare' ? 'var(--color-gold)' : def.rarity === 'Magic' ? 'var(--color-blue)' : 'var(--color-border)'}`,
                borderRadius: 8,
                background: canAfford ? '#1a1a25' : '#0a0a0f',
                opacity: canAfford ? 1 : 0.5,
                cursor: canAfford && !def.isQuest ? 'pointer' : 'not-allowed',
                padding: 8,
                fontSize: 10,
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
              }}
            >
              <div style={{ position: 'absolute', top: 4, left: 4, fontSize: 10, opacity: 0.5 }}>{idx + 1}</div>
              <div style={{ fontWeight: 'bold', fontSize: 11, marginBottom: 4 }}>{def.name}</div>
              <div style={{ color: 'var(--color-gold)', fontSize: 14 }}>{def.energyCost}⚡</div>
              {def.ammoCost && <div style={{ color: 'var(--color-green)' }}>{def.ammoCost} ammo</div>}
              <div style={{ flex: 1, fontSize: 9, opacity: 0.8, marginTop: 4 }}>{def.description}</div>
              {def.baseDamage > 0 && <div style={{ color: 'var(--color-red)', fontWeight: 'bold' }}>{def.baseDamage} dmg</div>}
              {card.socketedSupportIds.length > 0 && (
                <div style={{ fontSize: 8, color: 'var(--color-blue)' }}>
                  {card.socketedSupportIds.length}/{card.maxSockets} sockets
                </div>
              )}
              {card.cooldown > 0 && <div style={{ color: 'var(--color-red)' }}>CD: {card.cooldown}</div>}
            </div>
          );
        })}
      </div>

      {/* Action buttons */}
      <div style={{ padding: 12, display: 'flex', justifyContent: 'center', gap: 12 }}>
        <button className="btn" onClick={() => dispatch({ type: 'END_TURN' })}>End Turn (E)</button>
        <button className="btn" onClick={() => dispatch({ type: 'DODGE_ROLL' })} disabled={combat.dodgeUsedThisTurn || combat.energy < 1}>Dodge (R)</button>
        <button className="btn" onClick={() => dispatch({ type: 'SWAP_WEAPON_SET' })} disabled={combat.weaponSwapUsedThisTurn}>Swap (Tab)</button>
        <button className="btn" onClick={() => dispatch({ type: 'USE_FLASK', slot: 'life_flask' })}>Life Flask (Q)</button>
        <button className="btn" onClick={() => dispatch({ type: 'USE_FLASK', slot: 'utility_flask' })}>Utility (W)</button>
      </div>

      {/* Piles info */}
      <div style={{ padding: '0 16px 8px', fontSize: 11, opacity: 0.5, display: 'flex', gap: 16, justifyContent: 'center' }}>
        <span>Draw: {combat.drawPile.length}</span>
        <span>Discard: {combat.discardPile.length}</span>
        <span>Exhaust: {combat.exhaustPile.length}</span>
      </div>
    </div>
  );
}
