import React from 'react';

export default function LoadingSpinner({ size = 'md', text = 'Brewing results...' }) {
  const sizes = { sm: 32, md: 56, lg: 80 };
  const s = sizes[size] || 56;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: 24 }}>
      <svg width={s} height={s} viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg"
        style={{ animation: 'spin 1.2s linear infinite' }}>
        <circle cx="28" cy="28" r="22" stroke="var(--brown-mid)" strokeWidth="4" />
        <circle cx="28" cy="28" r="22" stroke="var(--amber)" strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="69.12 69.12"
          strokeDashoffset="52"
        />
        <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle"
          fontSize="18" fill="var(--amber)">☕</text>
      </svg>
      {text && (
        <span style={{ color: 'var(--brown-light)', fontSize: '0.85rem', fontStyle: 'italic' }}>
          {text}
        </span>
      )}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div style={{ padding: 16, borderRadius: 14, border: '1px solid var(--glass-border)', marginBottom: 12 }}>
      <div className="skeleton" style={{ height: 120, borderRadius: 10, marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 18, width: '70%', marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 14, width: '50%', marginBottom: 8 }} />
      <div style={{ display: 'flex', gap: 8 }}>
        <div className="skeleton" style={{ height: 22, width: 60, borderRadius: 9999 }} />
        <div className="skeleton" style={{ height: 22, width: 50, borderRadius: 9999 }} />
      </div>
    </div>
  );
}
