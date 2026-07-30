import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import CafeCard from './CafeCard';

export default function FavoritesPanel() {
  const {
    showingFavorites, setShowingFavorites,
    favorites, loadFavorites, setHighlightedMarkerId,
  } = useApp();

  useEffect(() => {
    if (showingFavorites) loadFavorites();
  }, [showingFavorites, loadFavorites]);

  const handleClose = () => setShowingFavorites(false);

  const handleHover = (placeId) => setHighlightedMarkerId(placeId);

  if (!showingFavorites) return null;

  return (
    <div className="drawer open" style={{ zIndex: 150 }}>
      <div className="drawer-header" style={{ marginTop: 0, padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            className="btn btn-ghost"
            onClick={handleClose}
            style={{ padding: '6px 12px', fontSize: '0.82rem', color: 'var(--caramel)' }}
          >
            ← Back
          </button>
          <span style={{ fontSize: '1.1rem', color: '#e05c5c' }}>♥</span>
          <span className="font-serif" style={{ fontSize: '1rem', color: 'var(--amber)', fontWeight: 600 }}>
            Saved Cafes
          </span>
          {favorites.length > 0 && (
            <span className="badge badge-pink" style={{ fontSize: '0.6rem' }}>
              {favorites.length}
            </span>
          )}
        </div>
      </div>
      <div className="drawer-body" style={{ padding: '12px 16px' }}>
        {favorites.length === 0 ? (
          <div style={{
            padding: '48px 20px', textAlign: 'center',
            background: 'rgba(255,255,255,0.02)',
            borderRadius: 'var(--radius-lg)', border: '1px solid var(--glass-border)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }} className="animate-float">💔</div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 8, color: 'var(--amber)' }}>No saved cafes yet</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--brown-light)', lineHeight: 1.5 }}>
              Click <span style={{ color: '#e05c5c' }}>♡</span> on any cafe to save it here
            </p>
          </div>
        ) : (
          <div>
            {favorites.map((cafe) => (
              <CafeCard
                key={cafe.placeId}
                cafe={cafe}
                compact={true}
                onHover={handleHover}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
