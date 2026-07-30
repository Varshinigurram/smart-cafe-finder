import React, { useCallback, useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { getPriceLabel, highlightText } from '../utils/helpers';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=400&q=80';

function CafeCard({ cafe, compact, onHover, style }) {
  const { setSelectedCafe, favoritePlaceIds, toggleFavorite, activeMode, highlightedMarkerId, searchQuery } = useApp();
  const [animClass, setAnimClass] = useState('');
  const [sparkles, setSparkles] = useState([]);
  const cardRef = useRef(null);

  const nameParts = highlightText(cafe.name, searchQuery);

  const isFav = favoritePlaceIds.has(cafe.placeId);
  const isHighlighted = highlightedMarkerId === cafe.placeId;
  const photoUrl = cafe.photo || FALLBACK_IMG;
  const modeKey = activeMode?.toLowerCase();
  const modeScore = cafe.scores?.[modeKey];
  const modeEmoji = { study: '📚', work: '💻', chill: '🍷' }[modeKey] || '';
  const priceInfo = getPriceLabel(cafe.priceLevel);

  const distanceLabel =
    cafe.distance !== null && cafe.distance !== undefined
      ? cafe.distance < 1
        ? `${Math.round(cafe.distance * 1000)}m`
        : `${cafe.distance.toFixed(1)}km`
      : null;

  const handleCardClick = useCallback(() => {
    setSelectedCafe(cafe);
  }, [cafe, setSelectedCafe]);

  const handleFavClick = useCallback(
    (e) => {
      e.stopPropagation();
      // Trigger pop animation
      setAnimClass(isFav ? 'heartDeflate' : 'heartPop');
      setTimeout(() => setAnimClass(''), 400);
      toggleFavorite(cafe);
    },
    [cafe, toggleFavorite, isFav]
  );

  const handleMouseEnter = useCallback(() => {
    onHover?.(cafe.placeId);
    // Generate sparkles
    const newSparkles = [];
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const dist = 20 + Math.random() * 15;
      newSparkles.push({
        id: Date.now() + i,
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist,
      });
    }
    setSparkles(newSparkles);
  }, [cafe.placeId, onHover]);

  const handleMouseLeave = useCallback(() => {
    onHover?.(null);
    setSparkles([]);
  }, [onHover]);

  // ── Compact List View (56px row) ──
  if (compact) {
    return (
      <div
        className={`cafe-row ${isHighlighted ? 'highlighted' : ''}`}
        onClick={handleCardClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={style}
      >
        <img
          src={photoUrl}
          alt={cafe.name}
          loading="lazy"
          className="cafe-row-thumb"
          onError={(e) => { e.target.src = FALLBACK_IMG; }}
        />
        <span className="cafe-row-name">
          {nameParts.map((part, i) =>
            part.isMatch ? <strong key={i} style={{ color: 'var(--amber)' }}>{part.text}</strong> : <span key={i}>{part.text}</span>
          )}
        </span>
        <div className="cafe-row-meta">
          <span className="stars" style={{ fontSize: '0.65rem' }}>
            {'★'.repeat(Math.round(cafe.rating || 0))}
          </span>
          <span style={{ opacity: 0.7 }}>{cafe.rating?.toFixed(1)}</span>
          {distanceLabel && (
            <span style={{ opacity: 0.7 }}>· {distanceLabel}</span>
          )}
          {cafe.openNow === true && (
            <span className="badge badge-green" style={{ fontSize: '0.5rem', padding: '1px 4px' }}>●</span>
          )}
          {cafe.openNow === false && (
            <span className="badge badge-red" style={{ fontSize: '0.5rem', padding: '1px 4px' }}>●</span>
          )}
          {modeScore !== undefined && (
            <span style={{
              fontSize: '0.6rem', fontWeight: 700, color: 'var(--amber)',
              background: 'var(--amber-glow)', padding: '1px 5px', borderRadius: 4,
            }}>
              {modeEmoji}{modeScore}
            </span>
          )}
        </div>
      <button
        className={`cafe-card-heart ${isFav ? 'favorited' : ''} ${animClass}`}
        onClick={handleFavClick}
        title={isFav ? 'Remove from favorites' : 'Save to favorites'}
        style={{ position: 'static', width: 24, height: 24, fontSize: '0.85rem' }}
      >
        {isFav ? '♥' : '♡'}
      </button>
    </div>
  );
  }

  // ── Horizontal Card View (100px max) ──
  return (
    <div
      ref={cardRef}
      className={`cafe-card ${isHighlighted ? 'highlighted' : ''}`}
      onClick={handleCardClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={style}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') handleCardClick(); }}
    >
      {/* Sparkle particles */}
      {sparkles.length > 0 && (
        <div className="sparkle-container">
          {sparkles.map(s => (
            <div
              key={s.id}
              className="sparkle-dot"
              style={{ '--tx': `${s.tx}px`, '--ty': `${s.ty}px`, top: '50%', left: '50%' }}
            />
          ))}
        </div>
      )}
      <img
        src={photoUrl}
        alt={cafe.name}
        loading="lazy"
        className="cafe-card-photo"
        onError={(e) => { e.target.src = FALLBACK_IMG; }}
      />

      <div className="cafe-card-body">
        <div className="flex items-center gap-8">
          <span className="cafe-card-name">
            {nameParts.map((part, i) =>
              part.isMatch ? <strong key={i} style={{ color: 'var(--amber)' }}>{part.text}</strong> : <span key={i}>{part.text}</span>
            )}
          </span>
          {cafe.openNow === true && (
            <span className="badge badge-green" style={{ flexShrink: 0, fontSize: '0.55rem', padding: '1px 5px' }}>● Open</span>
          )}
          {cafe.openNow === false && (
            <span className="badge badge-red" style={{ flexShrink: 0, fontSize: '0.55rem', padding: '1px 5px' }}>● Closed</span>
          )}
        </div>

        <div className="cafe-card-meta">
          <span className="stars">
            {'★'.repeat(Math.round(cafe.rating || 0))}
            <span style={{ color: 'var(--brown-mid)' }}>
              {'★'.repeat(5 - Math.round(cafe.rating || 0))}
            </span>
          </span>
          <span>({cafe.userRatingsTotal || 0})</span>
          {distanceLabel && <span>· 📍 {distanceLabel}</span>}
        </div>

        <div className="cafe-card-footer">
          <span style={{ color: priceInfo.colorToken, fontWeight: 600 }}>
            {priceInfo.emoji} {priceInfo.label}
          </span>
          {activeMode && modeScore !== undefined && (
            <div className="cafe-card-score-badges">
              <span className="cafe-card-score-badge">{modeEmoji} {modeScore}</span>
            </div>
          )}
        </div>
      </div>

      <button
        className={`cafe-card-heart ${isFav ? 'favorited' : ''} ${animClass}`}
        onClick={handleFavClick}
        title={isFav ? 'Remove from favorites' : 'Save to favorites'}
      >
        {isFav ? '♥' : '♡'}
      </button>
    </div>
  );
}

export default React.memo(CafeCard);
