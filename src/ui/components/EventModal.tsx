import { useGameStore } from '../store';
import { getAncientsByAct, getEventDef } from '../../content/ancients';

export function EventModal({ mode }: { mode: 'ancient' | 'event' | 'campfire' | 'merchant' }) {
  const { run, dispatch } = useGameStore();
  if (!run) return null;

  if (mode === 'ancient') {
    const ancient = getAncientsByAct(run.act, run.biomeVariant)[0];
    if (!ancient) return null;
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.9)' }}>
        <div className="panel" style={{ maxWidth: 800, padding: 32 }}>
          <h2 className="font-display" style={{ color: 'var(--color-gold)', textAlign: 'center' }}>{ancient.name}</h2>
          <p style={{ textAlign: 'center', opacity: 0.8, fontStyle: 'italic' }}>{ancient.description}</p>
          <div style={{ display: 'flex', gap: 16, marginTop: 24 }}>
            {ancient.blessings.map((blessing) => (
              <div
                key={blessing.id}
                onClick={() => dispatch({ type: 'PICK_ANCIENT_RELIC', relicId: blessing.id })}
                className="panel"
                style={{ flex: 1, padding: 16, cursor: 'pointer', borderColor: 'var(--color-border)', transition: 'all 0.15s' }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--color-gold)'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--color-border)'}
              >
                <h4 className="font-display" style={{ color: 'var(--color-gold)', marginTop: 0 }}>{blessing.name}</h4>
                <p style={{ fontSize: 12, opacity: 0.7 }}>{blessing.description}</p>
                <div style={{ fontSize: 12, color: 'var(--color-green)', marginTop: 8 }}>+ {blessing.upside}</div>
                <div style={{ fontSize: 12, color: 'var(--color-red)' }}>- {blessing.downside}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'event' && run.activeEvent) {
    const eventDef = getEventDef(run.activeEvent.eventId);
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.9)' }}>
        <div className="panel" style={{ maxWidth: 600, padding: 32 }}>
          <h2 className="font-display" style={{ color: 'var(--color-gold)' }}>{run.activeEvent.title}</h2>
          <p style={{ opacity: 0.8 }}>{run.activeEvent.description}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 24 }}>
            {eventDef.options.map((opt, idx) => (
              <button key={idx} className="btn" style={{ textAlign: 'left', padding: 16 }} onClick={() => dispatch({ type: 'EVENT_CHOICE', optionIndex: idx })}>
                <strong>{opt.label}</strong>
                <div style={{ fontSize: 12, opacity: 0.7 }}>{opt.description}</div>
                <div style={{ fontSize: 11, color: 'var(--color-green)' }}>+ {opt.upside}</div>
                {opt.downside && opt.downside !== 'Nothing' && <div style={{ fontSize: 11, color: 'var(--color-red)' }}>- {opt.downside}</div>}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'campfire') {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.9)' }}>
        <div className="panel" style={{ maxWidth: 500, padding: 32, textAlign: 'center' }}>
          <h2 className="font-display" style={{ color: '#e67e22' }}>🔥 Campfire</h2>
          <p style={{ opacity: 0.8 }}>A moment of respite. Choose one:</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 24 }}>
            <button className="btn" style={{ padding: 16 }} onClick={() => dispatch({ type: 'CAMPFIRE_ACTION', choice: 'rest' })}>
              <strong>Rest</strong>
              <div style={{ fontSize: 12, opacity: 0.7 }}>Heal 30% Max HP and refill flasks</div>
            </button>
            <button className="btn" style={{ padding: 16 }} onClick={() => dispatch({ type: 'CAMPFIRE_ACTION', choice: 'craft_done' })}>
              <strong>Craft & Socket</strong>
              <div style={{ fontSize: 12, opacity: 0.7 }}>Manage your deck and gear</div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'merchant') {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.9)' }}>
        <div className="panel" style={{ maxWidth: 500, padding: 32, textAlign: 'center' }}>
          <h2 className="font-display" style={{ color: 'var(--color-green)' }}>$ Merchant</h2>
          <p style={{ opacity: 0.8 }}>Gold: {run.gold}</p>
          <p style={{ fontSize: 12, opacity: 0.6 }}>Merchant inventory coming soon...</p>
          <button className="btn btn-primary" style={{ marginTop: 16, padding: 12, width: '100%' }} onClick={() => dispatch({ type: 'LEAVE_MERCHANT' })}>
            Leave
          </button>
        </div>
      </div>
    );
  }

  return null;
}
