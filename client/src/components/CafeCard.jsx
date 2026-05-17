import React, { useCallback } from 'react';
import { useApp } from '../context/AppContext';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=400&q=80';

function CafeCard({ cafe }) {
  const { setSelectedCafe, favoritePlaceIds, toggleFavorite, activeMode } = useApp();

  const isFav = favoritePlaceIds.has(cafe.placeId);
  const photoUrl = cafe.photo || FALLBACK_IMG;
  const modeKey = activeMode?.toLowerCase();
  const modeScore = cafe.scores?.[modeKey];
  const modeEmoji = { study: '📚', work: '💻', chill: '🍷' }[modeKey] || '';

  const handleCardClick = useCallback(() => {
    setSelectedCafe(cafe);
  }, [cafe, setSelectedCafe]);

  const handleFavClick = useCallback(
    (e) => {
      e.stopPropagation();
      toggleFavorite(cafe);
    },
    [cafe, toggleFavorite]
  );

  // Format distance
  const distanceLabel =
    cafe.distance !== null && cafe.distance !== undefined
      ? cafe.distance < 1
        ? `${Math.round(cafe.distance * 1000)}m`
        : `${cafe.distance.toFixed(1)}km`
      : null;

  return (
    <div
      className="card flex-col animate-fade-in"
      style={{ overflow: 'hidden', cursor: 'pointer', marginBottom: 14 }}
      onClick={handleCardClick}
    >
      {/* Photo */}
      <div style={{ position: 'relative', height: 140, width: '100%', flexShrink: 0 }}>
        <img
          src={photoUrl}
          alt={cafe.name}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
          onError={(e) => {
            e.target.src = FALLBACK_IMG;
          }}
        />

        {/* Favorite button */}
        <button
          className="btn-icon"
          onClick={handleFavClick}
          title={isFav ? 'Remove from favorites' : 'Save to favorites'}
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            background: 'rgba(0,0,0,0.55)',
            backdropFilter: 'blur(4px)',
            color: isFav ? '#e05c5c' : 'white',
            fontSize: '1rem',
          }}
        >
          {isFav ? '♥' : '♡'}
        </button>

        {/* Distance badge */}
        {distanceLabel && (
          <div
            className="badge badge-amber"
            style={{ position: 'absolute', bottom: 8, left: 8 }}
          >
            📍 {distanceLabel}
          </div>
        )}

        {/* Use-case score badge (only when a mode is active) */}
        {modeScore !== undefined && (
          <div
            style={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              background: 'rgba(26, 10, 0, 0.85)',
              border: '1px solid var(--amber)',
              borderRadius: 'var(--radius-full)',
              padding: '2px 8px',
              fontSize: '0.68rem',
              fontWeight: 700,
              color: 'var(--amber)',
              backdropFilter: 'blur(4px)',
            }}
          >
            {modeEmoji} {modeScore}
          </div>
        )}
      </div>

      {/* Card body */}
      <div className="p-16" style={{ flex: 1 }}>
        <h3
          className="truncate"
          style={{ marginBottom: 6, fontSize: '0.95rem', color: 'var(--espresso)' }}
        >
          {cafe.name}
        </h3>

        {/* Rating + price */}
        <div
          className="flex items-center justify-between"
          style={{ marginBottom: 8 }}
        >
          <div className="flex items-center gap-8">
            <span className="stars" style={{ fontSize: '0.8rem' }}>
              {'★'.repeat(Math.round(cafe.rating || 0))}
              <span style={{ color: 'var(--brown-light)' }}>
                {'★'.repeat(5 - Math.round(cafe.rating || 0))}
              </span>
            </span>
            <span className="text-xs" style={{ color: 'var(--brown-mid)' }}>
              ({cafe.userRatingsTotal || 0})
            </span>
          </div>
          <div className="price-dots">
            {[1, 2, 3, 4].map((l) => (
              <div
                key={l}
                className={`price-dot ${l <= (cafe.priceLevel || 1) ? 'active' : 'inactive'}`}
              />
            ))}
          </div>
        </div>

        {/* Status + address */}
        <div className="flex items-center gap-8 text-xs">
          {cafe.openNow === true ? (
            <span className="badge badge-green">Open</span>
          ) : cafe.openNow === false ? (
            <span className="badge badge-red">Closed</span>
          ) : null}
          <span
            className="truncate flex-1"
            style={{ color: 'var(--brown-mid)', fontSize: '0.75rem' }}
          >
            {cafe.vicinity}
          </span>
        </div>
      </div>
    </div>
  );
}

// React.memo prevents re-renders when parent re-renders but this cafe hasn't changed
export default React.memo(CafeCard);
