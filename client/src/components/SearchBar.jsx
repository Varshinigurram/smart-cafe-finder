import React, { useState, useRef, useEffect, useCallback } from 'react';

export default function SearchBar({ onSearch, onClear }) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const debounceRef = useRef(null);
  const inputRef = useRef(null);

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

  return (
    <div style={{ position: 'relative', flex: 1 }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        background: 'rgba(255,255,255,0.07)',
        border: `1px solid ${focused ? 'var(--amber)' : 'var(--glass-border)'}`,
        borderRadius: 'var(--radius-full)',
        padding: '8px 14px',
        transition: 'border-color var(--transition-fast)',
        boxShadow: focused ? '0 0 0 3px var(--amber-glow)' : 'none',
      }}>
        <span style={{ fontSize: '1rem', opacity: 0.6, flexShrink: 0 }}>🔍</span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search cafes… (Ctrl+K)"
          style={{
            flex: 1, background: 'transparent', border: 'none', outline: 'none',
            color: 'var(--cream)', fontFamily: 'Inter, sans-serif',
            fontSize: '0.88rem',
          }}
        />
        {query && (
          <button onClick={handleClear} className="btn-icon" style={{ fontSize: '0.75rem', color: 'var(--brown-light)' }}>✕</button>
        )}
        {!query && (
          <kbd style={{
            fontSize: '0.68rem', color: 'var(--brown-light)',
            border: '1px solid var(--glass-border)', borderRadius: 4,
            padding: '2px 5px', flexShrink: 0
          }}>⌃K</kbd>
        )}
      </div>
    </div>
  );
}
