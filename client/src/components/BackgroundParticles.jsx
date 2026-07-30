import React from 'react';

const PARTICLES = [
  { emoji: '☕', label: 'coffee' },
  { emoji: '🥐', label: 'croissant' },
  { emoji: '🍩', label: 'donut' },
  { emoji: '🧁', label: 'cupcake' },
  { emoji: '🍪', label: 'cookie' },
  { emoji: '🍵', label: 'tea' },
  { emoji: '🥖', label: 'baguette' },
  { emoji: '🍫', label: 'chocolate' },
  { emoji: '🍰', label: 'cake' },
  { emoji: '🌿', label: 'herb' },
];

const NUM_PARTICLES = 22;

export default function BackgroundParticles() {
  return (
    <div className="particles-container">
      {Array.from({ length: NUM_PARTICLES }, (_, i) => {
        const particle = PARTICLES[i % PARTICLES.length];
        const left = Math.random() * 100;
        const delay = Math.random() * 25;
        const duration = 18 + Math.random() * 22;
        const size = 14 + Math.random() * 16;

        return (
          <div
            key={i}
            className="particle"
            style={{
              left: `${left}%`,
              animationDelay: `${delay}s`,
              animationDuration: `${duration}s`,
              fontSize: `${size}px`,
            }}
            aria-hidden="true"
          >
            {particle.emoji}
          </div>
        );
      })}
    </div>
  );
}
