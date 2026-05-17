import React from 'react';
import { useApp } from '../context/AppContext';

export default function RecommendationPanel() {
  const { activeMode, setActiveMode } = useApp();

  const modes = [
    { id: 'Study', icon: '📚' },
    { id: 'Work', icon: '💻' },
    { id: 'Chill', icon: '🍷' },
  ];

  return (
    <div style={{ marginBottom: 16 }}>
      <div className="tab-group flex">
        {modes.map(mode => (
          <button
            key={mode.id}
            className={`tab ${activeMode === mode.id ? 'active' : ''}`}
            onClick={() => setActiveMode(mode.id)}
          >
            <span style={{ marginRight: 6 }}>{mode.icon}</span>
            {mode.id}
          </button>
        ))}
      </div>
      <div style={{ padding: '8px 4px 0', fontSize: '0.78rem', color: 'var(--brown-light)', textAlign: 'center' }}>
        {activeMode === 'Study' && 'Prioritizing quiet spaces with high ratings.'}
        {activeMode === 'Work' && 'Prioritizing Wi-Fi, power outlets, and seating.'}
        {activeMode === 'Chill' && 'Prioritizing aesthetic vibes and popularity.'}
      </div>
    </div>
  );
}
