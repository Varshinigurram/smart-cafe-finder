import React, { useMemo, useCallback, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getPriceLabel, highlightText } from '../utils/helpers';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=400&q=80';

function DeckCard({ cafe, onHover, index }) {
  const {
    setSelectedCafe, favoritePlaceIds, toggleFavorite,
    activeMode, highlightedMarkerId, searchQuery,
  } = useApp();

  const isFav = favoritePlaceIds.has(cafe.placeId);
  const isHighlighted = highlightedMarkerId === cafe.placeId;
  const photoUrl = cafe.photo || FALLBACK_IMG;
  const modeKey = activeMode?.toLowerCase();
  const modeScore = cafe.scores?.[modeKey];
  const modeEmoji = { study: '📚', work: '💻', chill: '🍷' }[modeKey] || '';
  const priceInfo = getPriceLabel(cafe.priceLevel);
  const nameParts = highlightText(cafe.name, searchQuery);

  const distanceLabel = cafe.distance !== null && cafe.distance !== undefined
    ? cafe.distance < 1
      ? `${Math.round(cafe.distance * 1000)}m`
      : `${cafe.distance.toFixed(1)}km`
    : null;

  const handleClick = useCallback(() => {
    setSelectedCafe(cafe);
  }, [cafe, setSelectedCafe]);

  const handleFavClick = useCallback((e) => {
    e.stopPropagation();
    toggleFavorite(cafe);
  }, [cafe, toggleFavorite]);

  return (
    <div
      className={`deck-card ${isHighlighted ? 'highlighted' : ''}`}
      onClick={handleClick}
      onMouseEnter={() => onHover?.(cafe.placeId)}
      onMouseLeave={() => onHover?.(null)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') handleClick(); }}
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      <img
        src={photoUrl}
        alt={cafe.name}
        loading="lazy"
        className="deck-card-photo"
        onError={(e) => { e.target.src = FALLBACK_IMG; }}
      />
      <div className="deck-card-body">
        <span className="deck-card-name">
          {nameParts.map((part, i) =>
            part.isMatch
              ? <strong key={i} style={{ color: 'var(--amber)' }}>{part.text}</strong>
              : <span key={i}>{part.text}</span>
          )}
        </span>
        <div className="deck-card-meta">
          <span className="stars" style={{ fontSize: '0.68rem' }}>
            {'★'.repeat(Math.round(cafe.rating || 0))}
            <span style={{ color: 'var(--brown-mid)' }}>
              {'★'.repeat(5 - Math.round(cafe.rating || 0))}
            </span>
          </span>
          <span style={{ opacity: 0.7 }}>{cafe.rating?.toFixed(1)}</span>
          {distanceLabel && <span style={{ opacity: 0.7 }}>· 📍{distanceLabel}</span>}
        </div>
        <div className="deck-card-meta">
          <span className="deck-card-price" style={{ color: priceInfo.colorToken }}>
            {priceInfo.emoji} {priceInfo.label}
          </span>
          {cafe.openNow === true && (
            <span className="deck-card-open" style={{ color: 'var(--green)' }}>● Open</span>
          )}
          {cafe.openNow === false && (
            <span className="deck-card-open" style={{ color: 'var(--red)' }}>● Closed</span>
          )}
          {modeScore !== undefined && (
            <span className="deck-card-score">{modeEmoji} {modeScore}</span>
          )}
        </div>
      </div>
      <button
        className={`deck-card-heart ${isFav ? 'favorited' : ''}`}
        onClick={handleFavClick}
        title={isFav ? 'Remove from favorites' : 'Save to favorites'}
      >
        {isFav ? '♥' : '♡'}
      </button>
    </div>
  );
}

export default function FloatingDeck({ onCardHover, deckRef }) {
  const {
    filteredCafes, loading, searchQuery, activeMode,
  } = useApp();

  const scrollRef = useRef(null);

  const sortedCafes = useMemo(() => {
    if (searchQuery || !filteredCafes.length) return filteredCafes;
    if (activeMode) {
      const modeKey = activeMode.toLowerCase();
      return [...filteredCafes].sort((a, b) => (b.scores?.[modeKey] || 0) - (a.scores?.[modeKey] || 0));
    }
    return filteredCafes;
  }, [filteredCafes, activeMode, searchQuery]);

  const scrollLeft = useCallback(() => {
    scrollRef.current?.scrollBy({ left: -300, behavior: 'smooth' });
  }, []);

  const scrollRight = useCallback(() => {
    scrollRef.current?.scrollBy({ left: 300, behavior: 'smooth' });
  }, []);

  // Scroll highlighted card into view
  useEffect(() => {
    const highlighted = scrollRef.current?.querySelector('.deck-card.highlighted');
    if (highlighted) {
      highlighted.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, []);

  if (loading && filteredCafes.length === 0) return null;
  if (sortedCafes.length === 0) return null;

  const label = searchQuery
    ? `${sortedCafes.length} found for "${searchQuery}"`
    : activeMode
      ? `Best for ${activeMode}`
      : `${sortedCafes.length} places nearby`;

  return (
    <>
      <div className="floating-deck-header">
        <div className="floating-deck-header-left">
          <span className="count">{sortedCafes.length}</span>
          <span className="context">{label}</span>
        </div>
        <div className="floating-deck-controls">
          <button className="deck-scroll-btn" onClick={scrollLeft} title="Scroll left">‹</button>
          <button className="deck-scroll-btn" onClick={scrollRight} title="Scroll right">›</button>
        </div>
      </div>
      <div className="deck-scroll-container" ref={scrollRef}>
        {sortedCafes.map((cafe, i) => (
          <DeckCard
            key={cafe.placeId}
            cafe={cafe}
            index={i}
            onHover={onCardHover}
          />
        ))}
      </div>
    </>
  );
}
