import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { getPriceLabel, getSuitabilityExplanation } from '../utils/helpers';
import LoadingSpinner from './LoadingSpinner';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80';

const USE_CASES = [
  { id: 'study', label: '📚 Study', desc: 'Quiet spot to focus' },
  { id: 'work', label: '💻 Work', desc: 'Wi-Fi & seating' },
  { id: 'chill', label: '🍷 Chill', desc: 'Vibes & atmosphere' },
  { id: 'general', label: '☕ General', desc: 'Just visiting' },
];

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function parseHours(weekdayText) {
  return (weekdayText || []).map(text => {
    const match = text.match(/^(\w+)\s*[:\-–]\s*(.+)$/);
    if (match) {
      return { day: match[1].trim(), hours: match[2].trim() };
    }
    return { day: text, hours: '' };
  });
}

function getRelativeDate(dateStr) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now - date;
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
  return `${Math.floor(diffDays / 365)}y ago`;
}

const MODE_COLORS = {
  study: { bar: 'var(--amber)', bg: 'rgba(232,168,56,0.15)', icon: '📚' },
  work: { bar: 'var(--blue)', bg: 'rgba(91,155,213,0.15)', icon: '💻' },
  chill: { bar: 'var(--purple)', bg: 'rgba(155,109,255,0.15)', icon: '🍷' },
};

function SuitabilityBar({ label, score, color }) {
  const pct = Math.min(Math.max(score || 0), 100);
  return (
    <div style={{ marginBottom: 14 }}>
      <div className="flex items-center justify-between" style={{ marginBottom: 4 }}>
        <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--cream)' }}>
          {color.icon} {label}
        </span>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: color.bar }}>
          {pct}/100
        </span>
      </div>
      <div style={{
        height: 8,
        background: 'rgba(255,255,255,0.06)',
        borderRadius: 4,
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: `linear-gradient(90deg, ${color.bar}, ${color.bar}cc)`,
          borderRadius: 4,
          transition: 'width 0.6s ease',
        }} />
      </div>
    </div>
  );
}

function ScoreBars({ scores, activeMode }) {
  const modes = [
    { key: 'study', label: 'Study', ...MODE_COLORS.study },
    { key: 'work', label: 'Work', ...MODE_COLORS.work },
    { key: 'chill', label: 'Chill', ...MODE_COLORS.chill },
  ];

  return (
    <div>
      {modes.map(m => (
        <SuitabilityBar
          key={m.key}
          label={m.label}
          score={scores?.[m.key]}
          color={m}
        />
      ))}
    </div>
  );
}

function HoursTable({ weekdayText }) {
  const todayIdx = new Date().getDay();
  const parsed = parseHours(weekdayText);

  return (
    <div style={{ fontSize: '0.8rem' }}>
      {parsed.map((row, i) => {
        const isToday = DAY_NAMES[todayIdx] === row.day;
        return (
          <div
            key={i}
            className="flex items-center justify-between"
            style={{
              padding: '6px 10px',
              borderRadius: 6,
              background: isToday ? 'rgba(232,168,56,0.12)' : 'transparent',
              border: isToday ? '1px solid var(--amber)' : '1px solid transparent',
              marginBottom: 2,
            }}
          >
            <span style={{
              fontWeight: isToday ? 700 : 400,
              color: isToday ? 'var(--amber)' : 'var(--cream)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}>
              {isToday && <span style={{ fontSize: '0.65rem' }}>→</span>}
              {row.day}
            </span>
            <span style={{
              color: isToday ? 'var(--cream)' : 'var(--brown-light)',
              fontWeight: isToday ? 600 : 400,
            }}>
              {row.hours || 'Closed'}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function ReviewForm({ cafe, onReviewAdded }) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [userName, setUserName] = useState('');
  const [useCase, setUseCase] = useState('general');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!rating) {
      setError('Please select a star rating.');
      return;
    }
    if (!comment.trim()) {
      setError('Please write a short review comment.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const { data } = await axios.post('/api/reviews', {
        placeId: cafe.placeId,
        cafeName: cafe.name,
        userName: userName.trim() || 'Anonymous User',
        authorName: userName.trim() || 'Anonymous User',
        rating,
        comment: comment.trim(),
        useCase,
      });
      onReviewAdded?.(data.review);
      setRating(0);
      setComment('');
      setUserName('');
      setUseCase('general');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {error && (
        <div style={{
          background: 'rgba(224, 92, 92, 0.1)',
          border: '1px solid rgba(224, 92, 92, 0.3)',
          borderRadius: 8,
          padding: '10px 14px',
          fontSize: '0.85rem',
          color: '#e05c5c',
        }}>
          {error}
        </div>
      )}

      {/* Star Rating */}
      <div>
        <div className="section-label" style={{ marginBottom: 8 }}>Your Rating *</div>
        <div style={{ display: 'flex', gap: 4, fontSize: '1.8rem', cursor: 'pointer' }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              style={{
                color: star <= (hovered || rating) ? 'var(--amber)' : 'var(--glass-border)',
                transition: 'color 0.15s ease, transform 0.1s ease',
                transform: star <= (hovered || rating) ? 'scale(1.1)' : 'scale(1)',
                display: 'inline-block',
              }}
            >
              ★
            </span>
          ))}
        </div>
      </div>

      {/* Use Case */}
      <div>
        <div className="section-label" style={{ marginBottom: 8 }}>Visit Purpose</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {USE_CASES.map(uc => (
            <button
              key={uc.id}
              type="button"
              onClick={() => setUseCase(uc.id)}
              style={{
                padding: '8px 12px',
                borderRadius: 'var(--radius-md)',
                background: useCase === uc.id ? 'var(--amber-glow)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${useCase === uc.id ? 'var(--amber)' : 'var(--glass-border)'}`,
                color: useCase === uc.id ? 'var(--amber)' : 'var(--brown-light)',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 0.2s ease',
                fontSize: '0.82rem',
              }}
            >
              <div style={{ fontWeight: 600 }}>{uc.label}</div>
              <div style={{ fontSize: '0.7rem', opacity: 0.7, marginTop: 2 }}>{uc.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Name */}
      <div>
        <div className="section-label" style={{ marginBottom: 6 }}>Your Name (optional)</div>
        <input
          className="input"
          placeholder="How should we display your name?"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          maxLength={50}
        />
      </div>

      {/* Comment */}
      <div>
        <div className="section-label" style={{ marginBottom: 6 }}>Your Review *</div>
        <textarea
          className="input"
          placeholder="What did you think of the vibe, coffee, or seating?"
          rows="3"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={500}
          required
          style={{ resize: 'vertical' }}
        />
        <div style={{ fontSize: '0.72rem', color: 'var(--brown-light)', marginTop: 4, textAlign: 'right' }}>
          {comment.length}/500
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        className="btn btn-primary"
        disabled={submitting || !rating || !comment.trim()}
        style={{ alignSelf: 'flex-end' }}
      >
        {submitting ? 'Posting...' : 'Post Review'}
      </button>
    </form>
  );
}

export default function CafeDetailModal() {
  const { selectedCafe, setSelectedCafe, activeMode, location, favoritePlaceIds, toggleFavorite } = useApp();

  const [details, setDetails] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(null);
  const [loading, setLoading] = useState(true);
  const [photoIdx, setPhotoIdx] = useState(0);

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
    return () => { isMounted = false; };
  }, [selectedCafe, location]);

  const handleClose = useCallback(() => setSelectedCafe(null), [setSelectedCafe]);

  const handleReviewAdded = useCallback((newReview) => {
    setReviews((prev) => [newReview, ...prev]);
    setAvgRating((prev) => {
      const allRatings = [newReview.rating, ...reviews.map((r) => r.rating)];
      return parseFloat((allRatings.reduce((s, r) => s + r, 0) / allRatings.length).toFixed(1));
    });
  }, [reviews]);

  if (!selectedCafe) return null;

  const isFav = favoritePlaceIds.has(selectedCafe.placeId);
  const cafe = details || selectedCafe;
  const modeKey = activeMode?.toLowerCase();
  const scores = cafe.scores;
  const photos = cafe.photos?.length > 0 ? cafe.photos : [FALLBACK_IMG];
  const heroPhoto = photos[photoIdx] || FALLBACK_IMG;
  const priceInfo = getPriceLabel(cafe.priceLevel);
  const domain = cafe.website ? new URL(cafe.website).hostname.replace(/^www\./, '') : null;

  // Determine closing/opening time
  // Google weekday_text: [0]=Monday, [1]=Tuesday, ... [6]=Sunday
  // JS getDay(): 0=Sunday, 1=Monday, ... 6=Saturday
  const todayIdx = new Date().getDay();
  const weekdayText = cafe.weekdayText || [];
  const parsedHours = parseHours(weekdayText);
  const googleIdx = (todayIdx + 6) % 7; // Convert JS day index to Google weekday_text index
  const todayParsed = parsedHours[googleIdx];
  const tomorrowParsed = parsedHours[(googleIdx + 1) % 7];

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 720, padding: 0 }}>
        
        {/* ══════════ ① Photo Gallery ══════════ */}
        <div style={{ position: 'relative', height: 260, width: '100%', flexShrink: 0 }}>
          <img
            src={heroPhoto}
            alt={cafe.name}
            style={{
              width: '100%', height: '100%', objectFit: 'cover',
              borderTopLeftRadius: 'var(--radius-xl)', borderTopRightRadius: 'var(--radius-xl)',
              display: 'block',
            }}
            onError={(e) => { e.target.src = FALLBACK_IMG; }}
          />

          {/* Gradient overlay */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 120,
            background: 'linear-gradient(rgba(0,0,0,0.65), transparent)',
            borderTopLeftRadius: 'var(--radius-xl)', borderTopRightRadius: 'var(--radius-xl)',
          }} />

          {/* Close button */}
          <button className="btn-icon" onClick={handleClose} style={{
            position: 'absolute', top: 14, right: 14,
            background: 'rgba(0,0,0,0.45)', color: 'white',
          }}>
            ✕
          </button>

          {/* Photo navigation dots */}
          {photos.length > 1 && (
            <div style={{
              position: 'absolute', bottom: 12, left: '50%',
              transform: 'translateX(-50%)', display: 'flex', gap: 6,
            }}>
              {photos.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setPhotoIdx(i); }}
                  style={{
                    width: i === photoIdx ? 20 : 8, height: 8,
                    borderRadius: 4,
                    background: i === photoIdx ? 'var(--amber)' : 'rgba(255,255,255,0.5)',
                    border: 'none', cursor: 'pointer', transition: 'all 0.2s ease', padding: 0,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* ══════════ Content ══════════ */}
        <div className="p-24" style={{ maxHeight: 'calc(90vh - 260px)', overflowY: 'auto' }}>

          {/* ══════════ ② Identity Block ══════════ */}
          <div className="flex justify-between items-start" style={{ marginBottom: 16, gap: 16 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 className="font-serif" style={{ color: 'var(--amber)', marginBottom: 8, fontSize: 'clamp(1.2rem, 3vw, 1.6rem)' }}>
                {cafe.name}
              </h1>

              {/* Rating + Price + Status Row */}
              <div className="flex items-center gap-12" style={{ marginBottom: 6, flexWrap: 'wrap' }}>
                <span className="stars" style={{ fontSize: '0.9rem' }}>
                  {'★'.repeat(Math.round(cafe.rating || 0))}
                  <span style={{ color: 'var(--brown-light)' }}>{'★'.repeat(5 - Math.round(cafe.rating || 0))}</span>
                  <span style={{ color: 'var(--brown-light)', marginLeft: 4, fontSize: '0.78rem', fontWeight: 600 }}>
                    {cafe.rating?.toFixed(1)}
                  </span>
                </span>
                <span className="text-xs" style={{ color: 'var(--brown-light)' }}>
                  ({cafe.userRatingsTotal || 0} reviews)
                </span>

                {/* Price Label — emoji + label */}
                <span className="badge" style={{
                  background: 'rgba(232,168,56,0.1)',
                  border: '1px solid var(--amber)',
                  color: 'var(--amber)',
                  fontSize: '0.68rem',
                  padding: '2px 8px',
                  letterSpacing: '0.02em',
                }}>
                  {priceInfo.emoji} {priceInfo.label}
                </span>

                {/* Open/Closed Badge */}
                {cafe.openNow === true && (
                  <span className="badge badge-green">
                    Open · Closes {todayParsed?.hours || 'today'}
                  </span>
                )}
                {cafe.openNow === false && (
                  <span className="badge badge-red">
                    Closed · Opens {tomorrowParsed?.day || 'tomorrow'} {tomorrowParsed?.hours || ''}
                  </span>
                )}
              </div>

              {/* Distance */}
              {cafe.distance != null && (
                <div style={{ fontSize: '0.78rem', color: 'var(--brown-light)', marginBottom: 6 }}>
                  📍 {cafe.distance < 1 ? `${Math.round(cafe.distance * 1000)}m` : `${cafe.distance.toFixed(1)}km`} away
                </div>
              )}

              {/* Address */}
              <p style={{ color: 'var(--brown-light)', fontSize: '0.82rem', lineHeight: 1.4 }}>
                {cafe.address || cafe.vicinity}
              </p>
            </div>

            {/* Save button */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
              <button className={`btn ${isFav ? 'btn-primary' : 'btn-ghost'}`} onClick={() => toggleFavorite(cafe)}>
                {isFav ? '♥ Saved' : '♡ Save'}
              </button>
              {modeKey && scores?.[modeKey] >= 75 && (
                <div className="badge badge-green" style={{ border: '1px solid var(--green)', textAlign: 'center' }}>
                  ✨ Top {activeMode} pick
                </div>
              )}
            </div>
          </div>

          <div className="divider" />

          {loading ? (
            <LoadingSpinner text="Fetching details & reviews..." />
          ) : (
            <>
              {/* ══════════ ③ Suitability Panel ══════════ */}
              {scores && (
                <div className="section-hidden section-visible" style={{ marginTop: 20, marginBottom: 24 }}>
                  <div className="section-label" style={{ marginBottom: 12 }}>How Well Does This Cafe Fit?</div>
                  <ScoreBars scores={scores} activeMode={activeMode} />
                  
                  {/* Plain-English explanations */}
                  <div style={{
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: 'var(--radius-md)',
                    padding: '14px 16px',
                    marginTop: 4,
                    fontSize: '0.82rem',
                    lineHeight: 1.6,
                    color: 'var(--cream-dark)',
                  }}>
                    {modeKey ? (
                      <div className="flex items-start gap-8">
                        <span>{MODE_COLORS[modeKey]?.icon || '☕'}</span>
                        <span>{getSuitabilityExplanation(cafe, modeKey)}</span>
                      </div>
                    ) : (
                      ['study', 'work', 'chill'].map(m => (
                        <div key={m} className="flex items-start gap-8" style={{ marginBottom: 6 }}>
                          <span>{MODE_COLORS[m]?.icon || '☕'}</span>
                          <span>{getSuitabilityExplanation(cafe, m)}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              <div className="divider" />

              <div className="flex gap-24" style={{ flexWrap: 'wrap', marginTop: 20 }}>

                {/* ═══ Left Column ═══ */}
                <div style={{ flex: '1 1 260px' }}>

                  {/* ══════════ ④ Contact & Links ══════════ */}
                  <div style={{ marginBottom: 24 }}>
                    <div className="section-label">Contact & Info</div>
                    <div className="flex-col gap-12" style={{ fontSize: '0.85rem' }}>
                      <div className="flex items-center gap-8">
                        <span>📍</span>
                        <span style={{ color: 'var(--cream-dark)' }}>{cafe.address || cafe.vicinity}</span>
                      </div>
                      {cafe.phone && (
                        <div className="flex items-center gap-8">
                          <span>📞</span>
                          <a href={`tel:${cafe.phone}`} style={{ color: 'var(--amber)', textDecoration: 'none' }}>
                            {cafe.phone}
                          </a>
                        </div>
                      )}
                      {cafe.website && domain && (
                        <div className="flex items-center gap-8">
                          <span>🌐</span>
                          <a href={cafe.website} target="_blank" rel="noreferrer" style={{ color: 'var(--amber)', textDecoration: 'none' }}>
                            {domain} ↗
                          </a>
                        </div>
                      )}
                      {/* Get Directions — opens Google Maps with route from user's location */}
                      {location?.lat && location?.lng && cafe.lat && cafe.lng && (
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&origin=${location.lat},${location.lng}&destination=${cafe.lat},${cafe.lng}&destination_place_id=${cafe.placeId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-primary"
                          style={{ padding: '8px 14px', fontSize: '0.78rem', marginTop: 4 }}
                        >
                          🧭 Get Directions
                        </a>
                      )}
                      <a
                        href={`https://www.google.com/maps/place/?q=place_id:${cafe.placeId}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-ghost"
                        style={{ padding: '8px 14px', fontSize: '0.78rem', marginTop: 4 }}
                      >
                        🗺 Open in Google Maps
                      </a>
                    </div>
                  </div>

                  {/* ══════════ ⑤ Opening Hours ══════════ */}
                  {weekdayText.length > 0 && (
                    <div style={{ marginBottom: 24 }}>
                      <div className="section-label" style={{ marginBottom: 10 }}>Opening Hours</div>
                      <HoursTable weekdayText={weekdayText} />
                    </div>
                  )}

                  {/* ══════════ Price Detail ══════════ */}
                  <div style={{ marginBottom: 24 }}>
                    <div className="section-label">Price Range</div>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      padding: '8px 14px',
                      background: 'rgba(232,168,56,0.08)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.85rem',
                      color: 'var(--cream-dark)',
                    }}>
                      <span style={{ color: priceInfo.colorToken, fontWeight: 600 }}>{priceInfo.emoji} {priceInfo.label}</span>
                      <span style={{ color: 'var(--brown-light)', fontSize: '0.72rem' }}>· {priceInfo.range} per person (est.)</span>
                    </div>
                  </div>

                </div>

                {/* ═══ Right Column: Reviews ═══ */}
                <div style={{ flex: '1 1 260px' }}>

                  {/* ══════════ ⑥ Community Reviews ══════════ */}
                  <div className="flex items-center justify-between" style={{ marginBottom: 12 }}>
                    <div className="section-label" style={{ marginBottom: 0 }}>
                      Community Reviews{reviews.length > 0 ? ` (${reviews.length})` : ''}
                    </div>
                    {avgRating && (
                      <span className="badge badge-amber">★ {avgRating} avg</span>
                    )}
                  </div>

                  <div className="flex-col gap-12" style={{ maxHeight: 360, overflowY: 'auto', marginBottom: 24 }}>
                    {reviews.length === 0 ? (
                      <div style={{
                        textAlign: 'center', padding: '24px 16px',
                        color: 'var(--brown-light)', fontSize: '0.875rem',
                        border: '1px dashed var(--glass-border)', borderRadius: 8, fontStyle: 'italic',
                      }}>
                        Be the first to review this cafe. ☕
                      </div>
                    ) : (
                      reviews.map((r) => {
                        const ucInfo = USE_CASES.find(uc => uc.id === r.useCase) || USE_CASES[3];
                        return (
                          <div key={r._id} className="card card-dark p-16" style={{ marginBottom: 0 }}>
                            <div className="flex justify-between items-center" style={{ marginBottom: 6 }}>
                              <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                                {r.userName || r.authorName || 'Anonymous'}
                              </span>
                              <div className="flex items-center gap-6">
                                <span style={{
                                  fontSize: '0.62rem', color: 'var(--amber)', fontWeight: 600,
                                  background: 'var(--amber-glow)', padding: '2px 6px', borderRadius: 4,
                                }}>
                                  {ucInfo.label}
                                </span>
                                <span className="stars" style={{ fontSize: '0.7rem' }}>
                                  {'★'.repeat(r.rating)}
                                </span>
                              </div>
                            </div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--cream-dark)', lineHeight: 1.5 }}>
                              {r.comment}
                            </p>
                            <div style={{ fontSize: '0.65rem', color: 'var(--brown-light)', marginTop: 6, opacity: 0.7 }}>
                              {getRelativeDate(r.createdAt)}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* ══════════ ⑦ Inline Review Form ══════════ */}
                  <div className="divider" />
                  <div style={{ marginTop: 16 }}>
                    <h3 className="font-serif" style={{ color: 'var(--amber)', marginBottom: 16, fontSize: '1.05rem' }}>
                      Leave a Review
                    </h3>
                    <ReviewForm cafe={cafe} onReviewAdded={handleReviewAdded} />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
