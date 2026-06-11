'use client';

import React from 'react';
import { InputBar } from './InputBar';
import { ChalkTray } from './ChalkTray';
import { PlaybackControls, TimelineSlider } from './PlaybackControls';
import { useChalkStore } from '@/lib/store';

const PAGE_THEMES = {
  green: {
    narrationBg:    'rgba(6,14,8,0.88)',
    narrationBorder:'rgba(114,217,176,0.12)',
  },
  blackboard: {
    narrationBg:    'rgba(9,9,14,0.88)',
    narrationBorder:'rgba(200,200,220,0.10)',
  },
} as const;

function NarrationSubtitle() {
  const { lesson, currentStepIndex, narrationVisible, boardTheme, currentSpokenCharIndex } = useChalkStore();
  const step = lesson?.content.timeline[currentStepIndex];
  const pt = PAGE_THEMES[boardTheme];

  if (!step || !narrationVisible) return null;

  const text = step.narration.text;
  const words = text.split(' ');
  let charAccumulator = 0;

  const renderedWords = words.map((word, idx) => {
    const start = charAccumulator;
    const end = charAccumulator + word.length;
    charAccumulator += word.length + 1; // Accumulate word and trailing space

    const isActive = currentSpokenCharIndex >= start && currentSpokenCharIndex < end;

    return (
      <span
        key={idx}
        className="transition-all duration-150 inline-block mr-1"
        style={{
          color: isActive ? '#72d9b0' : 'rgba(243, 241, 235, 0.75)',
          textShadow: isActive ? '0 0 10px rgba(114,217,176,0.5)' : 'none',
          fontWeight: isActive ? 700 : 500,
          transform: isActive ? 'scale(1.03)' : 'scale(1)',
        }}
      >
        {word}
      </span>
    );
  });

  return (
    <div
      className="w-full max-w-xl text-center px-5 py-2.5 rounded-xl animate-slide-up shadow-2xl glass font-display border mx-auto mb-1"
      style={{
        borderColor: pt.narrationBorder,
        color: '#f3f1eb',
        fontSize: '14px',
        fontWeight: 500,
        lineHeight: '1.5',
      }}
    >
      <div className="flex flex-wrap justify-center">
        {renderedWords}
      </div>
    </div>
  );
}

export function Footer() {
  const { mode } = useChalkStore();

  return (
    <footer className="relative z-20 flex-shrink-0 flex flex-col items-center gap-2 pt-2.5 pb-3 px-6 w-full border-t border-white/5 bg-black/15 backdrop-blur-md">
      {mode !== 'sandbox' && <NarrationSubtitle />}
      
      {/* Sleek full-width global timeline progress bar */}
      {mode !== 'sandbox' && (
        <div className="w-full max-w-[1500px] mx-auto px-1 mb-1.5">
          <TimelineSlider />
        </div>
      )}
      
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 w-full max-w-[1500px] mx-auto">
        <div className="flex-1 w-full">
          <InputBar />
        </div>
        
        {mode !== 'sandbox' && (
          <div className="w-full md:w-[320px] flex-shrink-0">
            <PlaybackControls />
          </div>
        )}
        
        <div className="flex-shrink-0">
          <ChalkTray />
        </div>
      </div>
    </footer>
  );
}
