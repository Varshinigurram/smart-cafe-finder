import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import ReviewModal from './ReviewModal';
import LoadingSpinner from './LoadingSpinner';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80';

const USE_CASE_LABELS = {
  study: { label: '📚 Study', color: 'var(--amber)' },
  work: { label: '💻 Work', color: 'var(--blue)' },
  chill: { label: '🍷 Chill', color: 'var(--purple)' },
  general: { label: '☕ General', color: 'var(--brown-light)' },
};

export default function CafeDetailModal() {
  const { selectedCafe, setSelectedCafe, activeMode, location, favoritePlaceIds, toggleFavorite } =
    useApp();

  const [details, setDetails] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(null);
  const [loading, setLoading] = useState(true);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    if (!selectedCafe) return;

    let isMounted = true;
    setLoading(true);
    setDetails(null);
    setReviews([]);
    setPhotoIdx(0);

    const fetchAll = async () => {
      try {
        const [detailRes, reviewsRes] = await Promise.all([
          axios.get(`/api/cafes/details/${selectedCafe.placeId}`, {
            params: { lat: location?.lat || 0, lng: location?.lng || 0 },
            withCredentials: true,
          }),
          axios.get(`/api/reviews/${selectedCafe.placeId}`),
        ]);

        if (isMounted) {
          setDetails(detailRes.data.result);
          setReviews(reviewsRes.data.reviews || []);
          setAvgRating(reviewsRes.data.avgRating);
          setLoading(false);
        }
      } catch (err) {
        console.error('Detail fetch error:', err);
        if (isMounted) {
          setDetails(selectedCafe);
          setLoading(false);
        }
      }
    };

    fetchAll();
    return () => {
      isMounted = false;
    };
  }, [selectedCafe, location]);

  const handleClose = useCallback(() => setSelectedCafe(null), [setSelectedCafe]);

  if (!selectedCafe) return null;

  const isFav = favoritePlaceIds.has(selectedCafe.placeId);
  const cafe = details || selectedCafe;
  const modeKey = activeMode?.toLowerCase() || 'study';
  const photos = cafe.photos?.length > 0 ? cafe.photos : [FALLBACK_IMG];
  const heroPhoto = photos[photoIdx] || FALLBACK_IMG;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 720, padding: 0 }}
      >
        {/* Hero image / photo carousel */}
        <div style={{ position: 'relative', height: 260, width: '100%', flexShrink: 0 }}>
          <img
            src={heroPhoto}
            alt={cafe.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderTopLeftRadius: 'var(--radius-xl)',
              borderTopRightRadius: 'var(--radius-xl)',
              display: 'block',
            }}
            onError={(e) => {
              e.target.src = FALLBACK_IMG;
            }}
          />

          {/* Gradient overlay */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 120,
              background: 'linear-gradient(rgba(0,0,0,0.65), transparent)',
              borderTopLeftRadius: 'var(--radius-xl)',
              borderTopRightRadius: 'var(--radius-xl)',
            }}
          />

          {/* Close button */}
          <button
            className="btn-icon"
            onClick={handleClose}
            style={{
              position: 'absolute',
              top: 14,
              right: 14,
              background: 'rgba(0,0,0,0.45)',
              color: 'white',
            }}
          >
            ✕
          </button>

          {/* Photo navigation dots */}
          {photos.length > 1 && (
            <div
              style={{
                position: 'absolute',
                bottom: 12,
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: 6,
              }}
            >
              {photos.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPhotoIdx(i);
                  }}
                  style={{
                    width: i === photoIdx ? 20 : 8,
                    height: 8,
                    borderRadius: 4,
                    background: i === photoIdx ? 'var(--amber)' : 'rgba(255,255,255,0.5)',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    padding: 0,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-24">
          {/* Header row */}
          <div
            className="flex justify-between items-start"
            style={{ marginBottom: 16, gap: 16 }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1
                className="font-serif"
                style={{
                  color: 'var(--amber)',
                  marginBottom: 6,
                  fontSize: 'clamp(1.2rem, 3vw, 1.6rem)',
                }}
              >
                {cafe.name}
              </h1>
              <div className="flex items-center gap-12" style={{ marginBottom: 6, flexWrap: 'wrap' }}>
                <span className="stars" style={{ fontSize: '0.9rem' }}>
                  {'★'.repeat(Math.round(cafe.rating || 0))}
                  <span style={{ color: 'var(--brown-light)' }}>
                    {'★'.repeat(5 - Math.round(cafe.rating || 0))}
                  </span>
                </span>
                <span className="text-xs" style={{ color: 'var(--brown-light)' }}>
                  ({cafe.userRatingsTotal || 0} Google reviews)
                </span>
                {avgRating && (
                  <span className="badge badge-amber">
                    ★ {avgRating} App avg
                  </span>
                )}
                {cafe.distance != null && (
                  <span className="badge badge-amber">
                    📍{' '}
                    {cafe.distance < 1
                      ? `${Math.round(cafe.distance * 1000)}m`
                      : `${cafe.distance.toFixed(1)}km`}
                  </span>
                )}
              </div>
              <p style={{ color: 'var(--brown-light)', fontSize: '0.85rem' }}>
                {cafe.address || cafe.vicinity}
              </p>
            </div>

            {/* Save + top-pick */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
              <button
                className={`btn ${isFav ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => toggleFavorite(cafe)}
              >
                {isFav ? '♥ Saved' : '♡ Save'}
              </button>
              {cafe.scores?.[modeKey] >= 75 && (
                <div
                  className="badge badge-green"
                  style={{ border: '1px solid var(--green)', textAlign: 'center' }}
                >
                  ✨ Top {activeMode} pick
                </div>
              )}
            </div>
          </div>

          <div className="divider" />

          {loading ? (
            <LoadingSpinner text="Fetching details & reviews..." />
          ) : (
            <div
              className="flex gap-24"
              style={{ flexWrap: 'wrap', marginTop: 20 }}
            >
              {/* Left column: details */}
              <div style={{ flex: '1 1 260px' }}>
                <div className="section-label">Details</div>
                <div
                  className="flex-col gap-12"
                  style={{ fontSize: '0.875rem', marginBottom: 20 }}
                >
                  {cafe.openNow !== undefined && (
                    <div className="flex items-center gap-8">
                      <span>🕒</span>
                      <span
                        style={{
                          color: cafe.openNow ? 'var(--green)' : 'var(--red)',
                          fontWeight: 600,
                        }}
                      >
                        {cafe.openNow ? 'Open Now' : 'Closed'}
                      </span>
                    </div>
                  )}
                  {cafe.phone && (
                    <div className="flex items-center gap-8">
                      <span>📞</span>
                      <a
                        href={`tel:${cafe.phone}`}
                        style={{ color: 'var(--cream)', textDecoration: 'none' }}
                      >
                        {cafe.phone}
                      </a>
                    </div>
                  )}
                  {cafe.website && (
                    <div className="flex items-center gap-8">
                      <span>🌐</span>
                      <a
                        href={cafe.website}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'var(--amber)', textDecoration: 'none' }}
                      >
                        Visit Website ↗
                      </a>
                    </div>
                  )}
                </div>

                {/* Opening hours */}
                {cafe.weekdayText?.length > 0 && (
                  <div style={{ marginBottom: 20 }}>
                    <div className="section-label">Hours</div>
                    <div
                      className="flex-col gap-4"
                      style={{ fontSize: '0.8rem', color: 'var(--brown-light)' }}
                    >
                      {cafe.weekdayText.map((day, i) => (
                        <div key={i}>{day}</div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Mode scores */}
                {cafe.scores && (
                  <div>
                    <div className="section-label">Smart Scores</div>
                    <div className="flex gap-16" style={{ marginTop: 8 }}>
                      {[
                        { key: 'study', label: 'Study', icon: '📚', color: 'var(--amber)' },
                        { key: 'work', label: 'Work', icon: '💻', color: 'var(--blue)' },
                        { key: 'chill', label: 'Chill', icon: '🍷', color: 'var(--purple)' },
                      ].map(({ key, label, icon, color }) => (
                        <div
                          key={key}
                          className="flex-col items-center"
                          style={{ textAlign: 'center' }}
                        >
                          <div
                            style={{
                              fontSize: '1rem',
                              fontWeight: 700,
                              color,
                              marginBottom: 2,
                            }}
                          >
                            {cafe.scores[key]}
                          </div>
                          <div
                            style={{
                              fontSize: '0.65rem',
                              color: 'var(--brown-light)',
                              textTransform: 'uppercase',
                              letterSpacing: '0.05em',
                            }}
                          >
                            {icon} {label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right column: reviews */}
              <div style={{ flex: '1 1 260px' }}>
                <div
                  className="flex items-center justify-between"
                  style={{ marginBottom: 12 }}
                >
                  <div className="section-label" style={{ marginBottom: 0 }}>
                    Community Reviews{reviews.length > 0 ? ` (${reviews.length})` : ''}
                  </div>
                  <button
                    className="btn btn-ghost"
                    style={{ padding: '5px 12px', fontSize: '0.75rem' }}
                    onClick={() => setShowReviewModal(true)}
                  >
                    + Add Review
                  </button>
                </div>

                <div
                  className="flex-col gap-12"
                  style={{ maxHeight: 320, overflowY: 'auto' }}
                >
                  {reviews.length === 0 ? (
                    <div
                      style={{
                        textAlign: 'center',
                        padding: '24px 16px',
                        color: 'var(--brown-light)',
                        fontSize: '0.875rem',
                        border: '1px dashed var(--glass-border)',
                        borderRadius: 8,
                        fontStyle: 'italic',
                      }}
                    >
                      No reviews yet. Be the first! ☕
                    </div>
                  ) : (
                    reviews.map((r) => {
                      const ucInfo = USE_CASE_LABELS[r.useCase] || USE_CASE_LABELS.general;
                      return (
                        <div
                          key={r._id}
                          className="card card-dark p-16"
                        >
                          <div
                            className="flex justify-between items-center"
                            style={{ marginBottom: 6 }}
                          >
                            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                              {r.userName || r.authorName || 'Anonymous'}
                            </span>
                            <div className="flex items-center gap-8">
                              <span
                                style={{
                                  fontSize: '0.65rem',
                                  color: ucInfo.color,
                                  fontWeight: 600,
                                  background: `${ucInfo.color}18`,
                                  padding: '2px 6px',
                                  borderRadius: 4,
                                }}
                              >
                                {ucInfo.label}
                              </span>
                              <span className="stars" style={{ fontSize: '0.75rem' }}>
                                {'★'.repeat(r.rating)}
                              </span>
                            </div>
                          </div>
                          <p
                            style={{
                              fontSize: '0.82rem',
                              color: 'var(--cream-dark)',
                              lineHeight: 1.5,
                            }}
                          >
                            {r.comment}
                          </p>
                          <div
                            style={{
                              fontSize: '0.7rem',
                              color: 'var(--brown-light)',
                              marginTop: 6,
                              opacity: 0.7,
                            }}
                          >
                            {new Date(r.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Review modal */}
      {showReviewModal && (
        <ReviewModal
          cafe={cafe}
          onClose={() => setShowReviewModal(false)}
          onReviewAdded={(newReview) => {
            setReviews((prev) => [newReview, ...prev]);
            // Recalculate avg
            setAvgRating((prev) => {
              const allRatings = [newReview.rating, ...reviews.map((r) => r.rating)];
              return parseFloat(
                (allRatings.reduce((s, r) => s + r, 0) / allRatings.length).toFixed(1)
              );
            });
          }}
        />
      )}
    </div>
  );
}
