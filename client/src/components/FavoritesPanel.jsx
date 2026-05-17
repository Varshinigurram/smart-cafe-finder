import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';
import CafeCard from './CafeCard';
import { SkeletonCard } from './LoadingSpinner';

export default function FavoritesPanel() {
  const { activePanel, setActivePanel, favorites, loadFavorites } = useApp();

  const isOpen = activePanel === 'favorites';

  useEffect(() => {
    if (isOpen) loadFavorites();
  }, [isOpen, loadFavorites]);

  return (
    <div className={`drawer ${isOpen ? 'open' : ''}`}>
      <div className="drawer-header">
        <h2 className="flex items-center gap-8">
          <span style={{ color: '#e05c5c' }}>♥</span> Your Favorites
        </h2>
        <button className="btn-icon" onClick={() => setActivePanel(null)}>
          ✕
        </button>
      </div>

      <div className="drawer-body">
        {favorites.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '40px 16px',
              color: 'var(--brown-light)',
            }}
          >
            <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>💔</div>
            <p>No favorites yet!</p>
            <p style={{ fontSize: '0.85rem', marginTop: 8 }}>
              Click the heart icon on any cafe to save it here for later.
            </p>
          </div>
        ) : (
          <div>
            <p className="text-sm" style={{ color: 'var(--brown-light)', marginBottom: 16 }}>
              You have {favorites.length} saved{' '}
              {favorites.length === 1 ? 'cafe' : 'cafes'}.
            </p>
            {favorites.map((cafe) => (
              <CafeCard key={cafe.placeId} cafe={cafe} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
