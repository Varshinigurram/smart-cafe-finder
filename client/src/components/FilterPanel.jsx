import React from 'react';
import { useApp } from '../context/AppContext';

export default function FilterPanel() {
  const { filters, updateFilters } = useApp();

  const handleRatingChange = (e) => {
    updateFilters({ minRating: parseFloat(e.target.value) });
  };

  const handleDistanceChange = (e) => {
    updateFilters({ maxDistance: parseFloat(e.target.value) });
  };

  const toggleOpenNow = () => {
    updateFilters({ openNow: !filters.openNow });
  };

  const togglePrice = (level) => {
    let newPrices = [...filters.priceLevel];
    if (newPrices.includes(level)) {
      newPrices = newPrices.filter(l => l !== level);
    } else {
      newPrices.push(level);
    }
    if (newPrices.length === 0) newPrices = [1, 2, 3, 4]; // Reset to all if empty
    updateFilters({ priceLevel: newPrices });
  };

  return (
    <div style={{ background: 'var(--glass-bg-dark)', borderRadius: 'var(--radius-lg)', padding: 20, border: '1px solid var(--glass-border)' }}>
      <div className="section-label">Filters</div>
      
      {/* Rating */}
      <div style={{ marginBottom: 20 }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 8, fontSize: '0.85rem' }}>
          <span>Min Rating</span>
          <span className="text-amber">★ {filters.minRating > 0 ? filters.minRating.toFixed(1) : 'Any'}</span>
        </div>
        <input 
          type="range" 
          min="0" max="4.5" step="0.5" 
          value={filters.minRating} 
          onChange={handleRatingChange}
          className="range-input"
        />
      </div>

      {/* Distance */}
      <div style={{ marginBottom: 20 }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 8, fontSize: '0.85rem' }}>
          <span>Max Distance</span>
          <span className="text-amber">{filters.maxDistance} km</span>
        </div>
        <input 
          type="range" 
          min="0.5" max="15" step="0.5" 
          value={filters.maxDistance} 
          onChange={handleDistanceChange}
          className="range-input"
        />
      </div>

      {/* Open Now Toggle */}
      <div style={{ marginBottom: 20 }}>
        <label className="checkbox-group">
          <input 
            type="checkbox" 
            checked={filters.openNow} 
            onChange={toggleOpenNow}
          />
          <span style={{ fontSize: '0.9rem' }}>Open Now</span>
        </label>
      </div>

      {/* Price Level */}
      <div>
        <div style={{ marginBottom: 8, fontSize: '0.85rem' }}>Price Level</div>
        <div className="flex gap-8">
          {[1, 2, 3, 4].map(level => {
            const isActive = filters.priceLevel.includes(level);
            return (
              <button
                key={level}
                onClick={() => togglePrice(level)}
                style={{
                  flex: 1, padding: '6px 0',
                  background: isActive ? 'var(--amber-glow)' : 'transparent',
                  border: `1px solid ${isActive ? 'var(--amber)' : 'var(--glass-border)'}`,
                  color: isActive ? 'var(--amber)' : 'var(--brown-light)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer', transition: 'all 0.2s ease',
                  fontSize: '0.9rem'
                }}
              >
                {'$'.repeat(level)}
              </button>
            );
          })}
        </div>
      </div>
      
    </div>
  );
}
