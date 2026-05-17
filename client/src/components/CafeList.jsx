import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import CafeCard from './CafeCard';
import { SkeletonCard } from './LoadingSpinner';

export default function CafeList() {
  const { filteredCafes, loading, error, searchQuery, activeMode } = useApp();

  // Sort cafes by active mode score (Study, Work, Chill) 
  // if no search query; otherwise just use raw order from API
  const sortedCafes = useMemo(() => {
    if (searchQuery || !filteredCafes.length) return filteredCafes;
    const modeKey = activeMode.toLowerCase();
    return [...filteredCafes].sort((a, b) => (b.scores?.[modeKey] || 0) - (a.scores?.[modeKey] || 0));
  }, [filteredCafes, activeMode, searchQuery]);

  if (loading) {
    return (
      <div style={{ padding: '0 8px' }}>
        {[1, 2, 3, 4].map(n => <SkeletonCard key={n} />)}
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--red)' }}>
        <p>Failed to load cafes: {error}</p>
      </div>
    );
  }

  if (!sortedCafes.length) {
    return (
      <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--brown-light)' }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>☕</div>
        <p>No cafes found matching your criteria.</p>
        <p style={{ fontSize: '0.85rem', marginTop: 8 }}>Try adjusting your filters or searching a different area.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '0 8px' }}>
      <div className="flex items-center justify-between" style={{ padding: '0 8px 12px' }}>
        <span className="text-sm font-serif" style={{ color: 'var(--amber)' }}>
          {sortedCafes.length} {sortedCafes.length === 1 ? 'place' : 'places'} found
        </span>
        {!searchQuery && (
          <span className="text-xs text-muted">Sorted by {activeMode} score</span>
        )}
      </div>
      {sortedCafes.map(cafe => (
        <CafeCard key={cafe.placeId} cafe={cafe} />
      ))}
    </div>
  );
}
