import React, { useState } from 'react';
import axios from 'axios';

const USE_CASES = [
  { id: 'study', label: '📚 Study', desc: 'Quiet spot to focus' },
  { id: 'work', label: '💻 Work', desc: 'Wi-Fi & seating' },
  { id: 'chill', label: '🍷 Chill', desc: 'Vibes & atmosphere' },
  { id: 'general', label: '☕ General', desc: 'Just visiting' },
];

export default function ReviewModal({ cafe, onClose, onReviewAdded }) {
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
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit review. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="font-serif" style={{ color: 'var(--amber)' }}>
              Leave a Review
            </h2>
            <p className="text-sm" style={{ color: 'var(--brown-light)', marginTop: 4 }}>
              for {cafe.name}
            </p>
          </div>
          <button className="btn-icon" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div
              style={{
                background: 'rgba(224, 92, 92, 0.1)',
                border: '1px solid rgba(224, 92, 92, 0.3)',
                borderRadius: 8,
                padding: '10px 14px',
                fontSize: '0.85rem',
                color: '#e05c5c',
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          <form
            id="review-form"
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
          >
            {/* Star rating */}
            <div>
              <div className="section-label" style={{ marginBottom: 10 }}>
                Your Rating *
              </div>
              <div style={{ display: 'flex', gap: 6, fontSize: '2.2rem', cursor: 'pointer' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    style={{
                      color:
                        star <= (hovered || rating)
                          ? 'var(--amber)'
                          : 'var(--glass-border)',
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

            {/* Use case */}
            <div>
              <div className="section-label" style={{ marginBottom: 10 }}>
                Visit Purpose
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 8,
                }}
              >
                {USE_CASES.map((uc) => (
                  <button
                    key={uc.id}
                    type="button"
                    onClick={() => setUseCase(uc.id)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-md)',
                      background:
                        useCase === uc.id
                          ? 'var(--amber-glow)'
                          : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${
                        useCase === uc.id ? 'var(--amber)' : 'var(--glass-border)'
                      }`,
                      color: useCase === uc.id ? 'var(--amber)' : 'var(--brown-light)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s ease',
                      fontSize: '0.82rem',
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>{uc.label}</div>
                    <div style={{ fontSize: '0.7rem', opacity: 0.7, marginTop: 2 }}>
                      {uc.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <div className="section-label" style={{ marginBottom: 8 }}>
                Your Name (optional)
              </div>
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
              <div className="section-label" style={{ marginBottom: 8 }}>
                Your Review *
              </div>
              <textarea
                className="input"
                placeholder="What did you think of the vibe, coffee, or seating?"
                rows="4"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={500}
                required
                style={{ resize: 'vertical' }}
              />
              <div
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--brown-light)',
                  marginTop: 4,
                  textAlign: 'right',
                }}
              >
                {comment.length}/500
              </div>
            </div>
          </form>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button
            form="review-form"
            type="submit"
            className="btn btn-primary"
            disabled={submitting || !rating || !comment.trim()}
          >
            {submitting ? 'Posting...' : 'Post Review'}
          </button>
        </div>
      </div>
    </div>
  );
}
