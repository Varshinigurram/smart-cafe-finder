import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getPriceLabel } from '../utils/helpers';

export default function FilterPanel() {
  const { filters, updateFilters } = useApp();
  const [showPriceDropdown, setShowPriceDropdown] = useState(false);
  const priceRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    if (!showPriceDropdown) return;
    const handler = (e) => {
      if (priceRef.current && !priceRef.current.contains(e.target)) {
        setShowPriceDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showPriceDropdown]);

  const toggleOpenNow = () => {
    updateFilters({ openNow: !filters.openNow });
  };

  const handlePriceSelect = (val) => {
    if (val === 'any') {
      updateFilters({ priceLevel: [1, 2, 3, 4] });
    } else {
      const numVal = parseInt(val);
      const levels = [];
      for (let i = 1; i <= numVal; i++) levels.push(i);
      updateFilters({ priceLevel: levels });
    }
    setShowPriceDropdown(false);
  };

  const priceOptions = [
    { value: 'any', label: 'Any Price' },
    { value: '1', label: getPriceLabel(1).emoji + ' ' + getPriceLabel(1).label },
    { value: '2', label: getPriceLabel(2).emoji + ' ' + getPriceLabel(2).label },
    { value: '3', label: getPriceLabel(3).emoji + ' ' + getPriceLabel(3).label },
    { value: '4', label: getPriceLabel(4).emoji + ' ' + getPriceLabel(4).label },
  ];

  const currentPriceValue = filters.priceLevel.length === 4 ? 'any' : String(Math.max(...filters.priceLevel));
  const currentPriceLabel = priceOptions.find(p => p.value === currentPriceValue)?.label || 'Price';

  const ratingLabel = filters.minRating > 0 ? `★ ${filters.minRating.toFixed(1)}+` : 'Rating';
  const distanceLabel = filters.maxDistance < 15 ? `${filters.maxDistance} km` : 'Distance';
  const openNowActive = filters.openNow;

  return (
    <div className="filter-chips-row" style={{ display: 'flex', gap: 6 }}>
      {/* Rating Chip */}
      <div className="filter-chip-group" style={{ position: 'relative' }}>
        <select
          value={filters.minRating}
          onChange={(e) => updateFilters({ minRating: parseFloat(e.target.value) })}
          style={{
            appearance: 'none',
            background: filters.minRating > 0 ? 'var(--amber-glow)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${filters.minRating > 0 ? 'var(--amber)' : 'var(--glass-border)'}`,
            color: filters.minRating > 0 ? 'var(--amber)' : 'var(--brown-light)',
            padding: '5px 24px 5px 12px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.72rem',
            fontWeight: 600,
            cursor: 'pointer',
            outline: 'none',
            fontFamily: 'DM Sans, sans-serif',
            transition: 'all 0.2s ease',
            position: 'relative',
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='4'%3E%3Cpath d='M0 0l4 4 4-4' fill='%23a67c52'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 8px center',
          }}
        >
          <option value="0">★ Rating</option>
          <option value="3.0">★ 3.0+</option>
          <option value="3.5">★ 3.5+</option>
          <option value="4.0">★ 4.0+</option>
          <option value="4.5">★ 4.5+</option>
        </select>
      </div>

      {/* Distance Chip */}
      <div className="filter-chip-group" style={{ position: 'relative' }}>
        <select
          value={filters.maxDistance}
          onChange={(e) => updateFilters({ maxDistance: parseFloat(e.target.value) })}
          style={{
            appearance: 'none',
            background: filters.maxDistance < 15 ? 'var(--amber-glow)' : 'rgba(255,255,255,0.04)',
            border: `1px solid ${filters.maxDistance < 15 ? 'var(--amber)' : 'var(--glass-border)'}`,
            color: filters.maxDistance < 15 ? 'var(--amber)' : 'var(--brown-light)',
            padding: '5px 24px 5px 12px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.72rem',
            fontWeight: 600,
            cursor: 'pointer',
            outline: 'none',
            fontFamily: 'DM Sans, sans-serif',
            transition: 'all 0.2s ease',
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='4'%3E%3Cpath d='M0 0l4 4 4-4' fill='%23a67c52'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 8px center',
          }}
        >
          <option value="15">📍 Distance</option>
          <option value="1">📍 1 km</option>
          <option value="2">📍 2 km</option>
          <option value="3">📍 3 km</option>
          <option value="5">📍 5 km</option>
          <option value="10">📍 10 km</option>
        </select>
      </div>

      {/* Open Now Chip */}
      <button
        className={`filter-chip ${openNowActive ? 'active' : ''}`}
        onClick={toggleOpenNow}
      >
        🕐 Open Now
        {openNowActive && <span style={{ marginLeft: 4 }}>✓</span>}
      </button>

      {/* Price Chip */}
      <div style={{ position: 'relative' }} ref={priceRef}>
        <button
          className={`filter-chip ${filters.priceLevel.length < 4 ? 'active' : ''}`}
          onClick={() => setShowPriceDropdown(!showPriceDropdown)}
        >
          💰 {currentPriceLabel}
        </button>
        {showPriceDropdown && (
          <div style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            marginTop: 4,
            background: 'var(--espresso)',
            border: '1px solid var(--glass-border-strong)',
            borderRadius: 'var(--radius-md)',
            padding: 8,
            zIndex: 50,
            minWidth: 160,
            boxShadow: 'var(--shadow-lg)',
          }}>
            <div className="price-pill-row">
              {priceOptions.map((opt) => (
                <button
                  key={opt.value}
                  className={`price-pill ${currentPriceValue === opt.value ? 'active' : ''}`}
                  onClick={() => handlePriceSelect(opt.value)}
                  style={{ width: '100%', textAlign: 'left', fontSize: '0.72rem' }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Clear all filters */}
      {openNowActive || filters.minRating > 0 || filters.maxDistance < 15 || filters.priceLevel.length < 4 ? (
        <button
          className="filter-chip"
          onClick={() => updateFilters({ minRating: 0, maxDistance: 15, openNow: false, priceLevel: [1, 2, 3, 4] })}
          style={{ color: 'var(--red)', borderColor: 'rgba(224, 92, 92, 0.3)' }}
        >
          ✕ Clear
        </button>
      ) : null}
    </div>
  );
}
