'use client';

import { useState, useEffect } from 'react';

const EMOJIS = ['📌', '📍', '🦩'];
const SWITCH_DURATION = 500; // ms per emoji

export default function SearchingAnimation() {
  const [currentEmojiIndex, setCurrentEmojiIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentEmojiIndex((prev) => (prev + 1) % EMOJIS.length);
        setIsAnimating(false);
      }, SWITCH_DURATION / 2);
    }, SWITCH_DURATION);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center relative">
      <div className="text-6xl relative z-0">🗺️</div>
      <div className="text-7xl absolute z-10 flex items-center justify-center" style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
        <span
          key={currentEmojiIndex}
          className="emoji-fall inline-block"
        >
          {EMOJIS[currentEmojiIndex]}
        </span>
      </div>
    </div>
  );
}
