import React, { useState, useEffect } from 'react';

const CAFE_FACTS = [
  { emoji: '☕', text: 'The world drinks over 2 billion cups of coffee every day!' },
  { emoji: '🥐', text: 'The croissant was inspired by the Austrian kipferl — not invented in France!' },
  { emoji: '🍩', text: 'National Donut Day is celebrated on the first Friday of June.' },
  { emoji: '🧁', text: 'The word \'cupcake\' first appeared in 1828 in Eliza Leslie\'s cookbook.' },
  { emoji: '🍪', text: 'The chocolate chip cookie was invented by accident in 1938.' },
  { emoji: '🍵', text: 'Matcha lattes use 10x more antioxidants than regular green tea.' },
  { emoji: '🍫', text: 'It takes about 400 cocoa beans to make one pound of chocolate.' },
  { emoji: '🍰', text: 'The earliest known cake recipes date back to ancient Egypt.' },
  { emoji: '🥖', text: 'The Eiffel Tower\'s shape is the same as a baguette\'s — long and tall!' },
];

export function CoffeeLoader({ text = 'Brewing results...' }) {
  const [factIdx, setFactIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setFactIdx(prev => (prev + 1) % CAFE_FACTS.length);
        setVisible(true);
      }, 400);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const fact = CAFE_FACTS[factIdx];

  return (
    <div className="coffee-loader">
      <div className="coffee-cup">
        <div className="coffee-steam">
          <div className="coffee-steam-dot" />
          <div className="coffee-steam-dot" />
          <div className="coffee-steam-dot" />
        </div>
        <div className="coffee-cup-body" />
        <div className="coffee-cup-handle" />
      </div>
      <span className="coffee-loader-text">{text}</span>
      <div className="cafe-facts">
        <div
          className="cafe-fact-emoji"
          style={{
            animation: visible ? 'rubberBand 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)' : 'fadeOut 0.3s ease forwards',
            transition: 'opacity 0.3s ease',
            opacity: visible ? 1 : 0,
          }}
        >
          {fact.emoji}
        </div>
        <div
          className="cafe-fact-text"
          style={{
            animation: visible ? 'fadeIn 0.5s ease' : 'fadeOut 0.3s ease forwards',
            opacity: visible ? 1 : 0,
          }}
        >
          {fact.text}
        </div>
      </div>
    </div>
  );
}

export function SkeletonCard({ compact }) {
  if (compact) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 14px', marginBottom: 2, height: 56 }}>
        <div className="skeleton" style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0 }} />
        <div className="skeleton" style={{ height: 14, flex: 1 }} />
        <div className="skeleton" style={{ width: 60, height: 12 }} />
      </div>
    );
  }

  return (
    <div className="cafe-card" style={{ opacity: 1, transform: 'none', pointerEvents: 'none' }}>
      <div className="skeleton" style={{ width: 80, height: 80, borderRadius: 10, flexShrink: 0 }} />
      <div className="cafe-card-body">
        <div className="skeleton" style={{ height: 16, width: '70%', marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 12, width: '50%', marginBottom: 8 }} />
        <div className="skeleton" style={{ height: 12, width: '35%' }} />
      </div>
    </div>
  );
}

export default function LoadingSpinner({ size = 'md', text = 'Brewing results...' }) {
  return <CoffeeLoader text={text} />;
}
