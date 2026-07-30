import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';

export default function SearchBar({ onSearch, onClear }) {
  const { searchLocation, setSearchLocation } = useApp();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [locFocused, setLocFocused] = useState(false);

  const debounceRef = useRef(null);
  const inputRef = useRef(null);
  const locInputRef = useRef(null);
  const autocompleteRef = useRef(null);

  // Initialize Places Autocomplete once Google Maps API is loaded
  useEffect(() => {
    let intervalId;

    const initAutocomplete = () => {
      if (!window.google || !window.google.maps || !window.google.maps.places) return;
      if (autocompleteRef.current || !locInputRef.current) return;

      try {
        autocompleteRef.current = new window.google.maps.places.Autocomplete(locInputRef.current, {
          types: ['geocode', 'establishment'],
          componentRestrictions: { country: 'in' },
        });

        autocompleteRef.current.addListener('place_changed', () => {
          const place = autocompleteRef.current.getPlace();
          if (!place.geometry) return;

          const lat = place.geometry.location.lat();
          const lng = place.geometry.location.lng();
          const name = place.name || place.formatted_address || 'Searched area';
          setSearchLocation({ lat, lng, name });

          // The App.jsx useEffect will pick up the new searchLocation and re-fetch
        });
      } catch (err) {
        console.warn('Autocomplete init error:', err);
      }

      clearInterval(intervalId);
    };

    // Retry checking if window.google is ready
    intervalId = setInterval(() => {
      if (window.google?.maps?.places) {
        initAutocomplete();
        clearInterval(intervalId);
      }
    }, 500);

    return () => clearInterval(intervalId);
  }, [setSearchLocation]);

  // Keyboard shortcut Ctrl+K
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleChange = useCallback((e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(debounceRef.current);
    if (val.trim().length >= 2) {
      debounceRef.current = setTimeout(() => onSearch(val.trim()), 400);
    } else if (val.trim().length === 0) {
      onClear?.();
    }
  }, [onSearch, onClear]);

  const handleClear = () => {
    setQuery('');
    onClear?.();
    inputRef.current?.focus();
  };

  const clearLocation = () => {
    setSearchLocation(null);
    if (locInputRef.current) locInputRef.current.value = '';
    onClear?.();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 8, alignItems: 'center', maxWidth: 600 }}>
      <div style={{ display: 'flex', gap: 10, width: '100%', alignItems: 'center' }}>

        {/* Location Search Bar */}
        <div
          className="search-input-wrapper"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: `1px solid ${locFocused ? 'var(--amber)' : 'var(--glass-border)'}`,
            borderRadius: 'var(--radius-full)',
            padding: '7px 14px',
            transition: 'all var(--transition-fast), width 0.3s ease',
            boxShadow: locFocused ? '0 0 0 3px var(--amber-glow)' : 'none',
            flex: 1.5,
            background: locFocused ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)',
          }}
        >
          <span style={{ fontSize: '0.85rem', opacity: 0.7, flexShrink: 0 }}>📍</span>
          <input
            ref={locInputRef}
            type="text"
            onFocus={() => setLocFocused(true)}
            onBlur={() => setLocFocused(false)}
            placeholder="Search any area..."
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: 'var(--cream)', fontFamily: '"DM Sans", sans-serif',
              fontSize: '0.82rem', minWidth: 0,
            }}
          />
        </div>

        {/* Cafe Search Bar */}
        <div
          className="search-input-wrapper"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: `1px solid ${focused ? 'var(--amber)' : 'var(--glass-border)'}`,
            borderRadius: 'var(--radius-full)',
            padding: '7px 14px',
            transition: 'all var(--transition-fast), width 0.3s ease',
            boxShadow: focused ? '0 0 0 3px var(--amber-glow)' : 'none',
            flex: 2,
            background: focused ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)',
          }}
        >
          <span style={{ fontSize: '0.85rem', opacity: 0.7, flexShrink: 0 }}>🔍</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={handleChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder="Search cafes..."
            style={{
              flex: 1, background: 'transparent', border: 'none', outline: 'none',
              color: 'var(--cream)', fontFamily: '"DM Sans", sans-serif',
              fontSize: '0.82rem', minWidth: 0,
            }}
          />
          {query ? (
            <button
              onClick={handleClear}
              className="btn-icon"
              style={{ fontSize: '0.65rem', color: 'var(--brown-light)', width: 22, height: 22, flexShrink: 0 }}
            >
              ✕
            </button>
          ) : (
            <kbd style={{
              fontSize: '0.6rem', color: 'var(--brown-light)',
              border: '1px solid var(--glass-border)', borderRadius: 4,
              padding: '1px 5px', flexShrink: 0, fontFamily: 'inherit',
              opacity: 0.6,
            }}>⌃K</kbd>
          )}
        </div>

      </div>

      {/* Search Location Pill */}
      {searchLocation && (
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'rgba(232, 168, 56, 0.1)', border: '1px solid var(--amber)',
          color: 'var(--amber)', fontSize: '0.7rem', padding: '2px 10px',
          borderRadius: '12px', fontWeight: 600,
          animation: 'scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}>
          📍 Showing cafes near {searchLocation.name}
          <button
            onClick={clearLocation}
            style={{
              background: 'none', border: 'none', color: 'inherit', cursor: 'pointer',
              fontSize: '0.8rem', padding: '0 4px', marginLeft: 2, opacity: 0.7,
              transition: 'opacity 0.15s ease'
            }}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
