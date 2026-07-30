import React from 'react';
import { useApp } from '../context/AppContext';

export default function RecommendationPanel() {
  const { activeMode, setActiveMode } = useApp();

  const modes = [
    { id: 'Study', icon: '📚', desc: 'Quiet spaces with high ratings & minimal noise' },
    { id: 'Work', icon: '💻', desc: 'Wi-Fi, power outlets, and comfortable seating' },
    { id: 'Chill', icon: '🍷', desc: 'Aesthetic vibes, ambiance, and popularity' },
  ];

  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <div className="section-label" style={{ marginBottom: 0 }}>Find the Best Spots</div>
        {activeMode && (
          <span style={{
            fontSize: '0.6rem', color: 'var(--amber)',
            background: 'var(--amber-glow)', padding: '1px 8px',
            borderRadius: 'var(--radius-full)', fontWeight: 600
          }}>
            {activeMode} mode
          </span>
        )}
      </div>
      <div className="tab-group flex">
        {modes.map(mode => (
          <button
            key={mode.id}
            className={`tab ${activeMode === mode.id ? 'active' : ''}`}
            onClick={() => setActiveMode(activeMode === mode.id ? null : mode.id)}
            style={{ position: 'relative' }}
          >
            <span style={{ marginRight: 4, fontSize: '0.9rem' }}>{mode.icon}</span>
            {mode.id}
            {/* tooltip shown on hover */}
            <div className="tab-tooltip" style={{
              position: 'absolute', bottom: -22, left: '50%', transform: 'translateX(-50%)',
              background: 'var(--espresso)', color: 'var(--cream-dark)',
              fontSize: '0.58rem', padding: '3px 8px', borderRadius: 6,
              whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: 50,
              border: '1px solid var(--glass-border)',
              opacity: 0, transition: 'opacity 0.2s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
            }}>
              {mode.desc}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
