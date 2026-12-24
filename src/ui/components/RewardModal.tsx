import { useState } from 'react';
import { useGameStore } from '../store';
import { getCardDef } from '../../content/cards/allCards';
import { getSupportDef } from '../../content/supports';

export function RewardModal() {
  const { run, dispatch } = useGameStore();
  const [claimedGold, setClaimedGold] = useState(false);
  const [claimedCard, setClaimedCard] = useState(false);
  const [claimedSupport, setClaimedSupport] = useState(false);

  if (!run?.pendingReward) return null;
  const reward = run.pendingReward;

  return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.9)' }}>
      <div className="panel" style={{ maxWidth: 700, padding: 32 }}>
        <h2 className="font-display" style={{ color: 'var(--color-gold)', textAlign: 'center' }}>Victory!</h2>

        {/* Gold */}
        <div style={{ margin: '16px 0', textAlign: 'center' }}>
          <button
            className="btn"
            disabled={claimedGold}
            onClick={() => { dispatch({ type: 'CLAIM_REWARD', kind: 'gold' }); setClaimedGold(true); }}
          >
            {claimedGold ? `✓ Collected ${reward.gold} Gold` : `Collect ${reward.gold} Gold`}
          </button>
        </div>

        {/* Card choices */}
        {reward.cardChoices.length > 0 && (
          <div style={{ margin: '16px 0' }}>
            <h4>Choose a Card:</h4>
            <div style={{ display: 'flex', gap: 12 }}>
              {reward.cardChoices.map((cardId) => {
                const def = getCardDef(cardId);
                return (
                  <div
                    key={cardId}
                    onClick={() => { if (!claimedCard) { dispatch({ type: 'CLAIM_REWARD', kind: 'card', id: cardId }); setClaimedCard(true); } }}
                    className="panel"
                    style={{
                      flex: 1, padding: 12, cursor: claimedCard ? 'default' : 'pointer',
                      opacity: claimedCard ? 0.5 : 1,
                      borderColor: def.rarity === 'Rare' ? 'var(--color-gold)' : def.rarity === 'Magic' ? 'var(--color-blue)' : 'var(--color-border)',
                    }}
                  >
                    <strong style={{ fontSize: 12 }}>{def.name}</strong>
                    <div style={{ fontSize: 10, opacity: 0.7 }}>{def.description}</div>
                    <div style={{ fontSize: 10, color: 'var(--color-gold)' }}>{def.energyCost} Energy</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Support choices */}
        {reward.supportChoices.length > 0 && (
          <div style={{ margin: '16px 0' }}>
            <h4>Choose a Support Gem:</h4>
            <div style={{ display: 'flex', gap: 12 }}>
              {reward.supportChoices.map((supportId) => {
                const def = getSupportDef(supportId);
                const color = def.color === 'red' ? 'var(--color-red)' : def.color === 'green' ? 'var(--color-green)' : 'var(--color-blue)';
                return (
                  <div
                    key={supportId}
                    onClick={() => { if (!claimedSupport) { dispatch({ type: 'CLAIM_REWARD', kind: 'support', id: supportId }); setClaimedSupport(true); } }}
                    className="panel"
                    style={{ flex: 1, padding: 12, cursor: claimedSupport ? 'default' : 'pointer', opacity: claimedSupport ? 0.5 : 1, borderColor: color }}
                  >
                    <strong style={{ fontSize: 12, color }}>{def.name}</strong>
                    <div style={{ fontSize: 10, opacity: 0.7 }}>{def.description}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Currency */}
        {reward.currencyDrop && !claimedGold && (
          <div style={{ textAlign: 'center', margin: '8px 0' }}>
            <button className="btn" onClick={() => dispatch({ type: 'CLAIM_REWARD', kind: 'currency' })}>
              Collect {reward.currencyDrop} Orb
            </button>
          </div>
        )}

        <button
          className="btn btn-primary"
          style={{ width: '100%', marginTop: 24, padding: 12 }}
          onClick={() => dispatch({ type: 'FINISH_REWARD' })}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
