'use client';

import React from 'react';
import { useChalkStore } from '@/lib/store';

const PlayIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <path d="M5 3l14 9L5 21V3z"/>
  </svg>
);

const PauseIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4" width="4" height="16"/>
    <rect x="14" y="4" width="4" height="16"/>
  </svg>
);

const ReplayIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M1 4v6h6"/>
    <path d="M3.51 15a9 9 0 1 0 .49-3"/>
  </svg>
);

const SpeedIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
  </svg>
);

export const PlaybackControls = () => {
  const {
    isPlaying,
    lesson,
    play,
    pause,
    reset,
    playbackSpeed,
    setPlaybackSpeed,
    currentTime,
    setCurrentTime,
    maxTimeReached,
    mode,
    setMode,
    narrationVisible,
    setNarrationVisible
  } = useChalkStore();

  if (!lesson) return null;

  const totalDuration = lesson.meta.totalDuration;
  const progress = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;
  const maxAllowedProgress = totalDuration > 0 ? (maxTimeReached / totalDuration) * 100 : 0;

  const cycleSpeed = () => {
    const speeds = [0.75, 1, 1.25, 1.5, 2];
    const idx = speeds.indexOf(playbackSpeed);
    setPlaybackSpeed(speeds[(idx + 1) % speeds.length]);
  };

  const fmtTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetVal = parseFloat(e.target.value);
    if (mode !== 'classroom') {
      setMode('classroom');
    }
    // Clamped by store to maxTimeReached automatically, but client-side visual assist
    setCurrentTime(Math.min(targetVal, maxTimeReached));
  };

  return (
    <div className="flex flex-col items-center gap-2 animate-slide-up w-full max-w-xl mx-auto">
      
      {/* Visual Interactive Scrubbing Slider */}
      <div className="relative w-full px-1 flex items-center h-4 group">
        {/* Progress track background */}
        <div className="absolute left-0 right-0 h-1.5 rounded-full bg-white/10 overflow-hidden pointer-events-none">
          {/* Max allowed green-shade track */}
          <div
            className="absolute left-0 top-0 bottom-0 bg-white/15 rounded-full"
            style={{ width: `${maxAllowedProgress}%` }}
          />
          {/* Active elapsed time track */}
          <div
            className="absolute left-0 top-0 bottom-0 rounded-full"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, var(--accent), var(--gold))',
              boxShadow: '0 0 10px var(--accent-glow)'
            }}
          />
        </div>

        {/* Real hidden range slider over the top for scrubbing */}
        <input
          type="range"
          min={0}
          max={totalDuration}
          step={0.1}
          value={currentTime}
          onChange={handleSliderChange}
          className="
            absolute inset-0 w-full h-full opacity-0 cursor-ew-resize
            [&-webkit-slider-thumb]:w-4 [&-webkit-slider-thumb]:h-4
          "
        />

        {/* Small floating progress handle circle indicator */}
        <div
          className="absolute w-3.5 h-3.5 rounded-full bg-white shadow-lg pointer-events-none transform -translate-x-1/2 scale-0 group-hover:scale-100 transition-transform duration-150"
          style={{ left: `${progress}%` }}
        />
      </div>

      {/* Control buttons row container */}
      <div
        className="glass flex items-center justify-between gap-3 px-4 py-2 rounded-2xl w-full border"
        style={{ borderColor: 'var(--hud-glass-border)' }}
      >
        <div className="flex items-center gap-1.5">
          {/* Replay */}
          <button
            onClick={reset}
            title="Replay from start"
            className="
              w-9 h-9 rounded-xl flex items-center justify-center
              text-white/65 hover:text-white hover:bg-white/5
              transition-all duration-200 hover:scale-105 active:scale-95
            "
          >
            <ReplayIcon />
          </button>

          {/* Speed Toggle */}
          <button
            onClick={cycleSpeed}
            title="Cycle Speed"
            className="
              flex items-center gap-1.5 px-2.5 h-9 rounded-xl font-mono text-[11px] font-bold
              text-white/65 hover:text-[var(--gold)] hover:bg-white/5
              transition-all duration-200
            "
          >
            <SpeedIcon />
            {playbackSpeed}×
          </button>

          {/* Closed Captions CC Toggle */}
          <button
            onClick={() => setNarrationVisible(!narrationVisible)}
            title={narrationVisible ? 'Disable subtitles' : 'Enable subtitles'}
            className={`
              w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 border
              ${narrationVisible 
                ? 'text-[var(--accent)] border-[rgba(114,217,176,0.22)] bg-[rgba(114,217,176,0.06)] shadow-[0_0_10px_rgba(114,217,176,0.12)]' 
                : 'text-white/65 border-transparent hover:text-white hover:bg-white/5'
              }
            `}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z"/>
              <path d="M7 10h2"/>
              <path d="M7 14h4"/>
              <path d="M15 10h2"/>
              <path d="M15 14h2"/>
            </svg>
          </button>
        </div>

        {/* Center: Play/Pause and Snap Front */}
        <div className="flex items-center gap-2">
          {/* Play/Pause */}
          <button
            onClick={isPlaying ? pause : play}
            title={isPlaying ? 'Pause' : 'Play'}
            className="
              relative w-11 h-11 rounded-xl flex items-center justify-center
              transition-all duration-200 hover:scale-105 active:scale-95
            "
            style={{
              background: isPlaying ? 'rgba(255,255,255,0.08)' : 'var(--accent)',
              color: isPlaying ? 'var(--hud-text)' : 'hsl(210, 16%, 9%)',
              boxShadow: isPlaying ? 'none' : '0 0 15px var(--accent-glow)'
            }}
          >
            {isPlaying ? <PauseIcon /> : <PlayIcon />}
            {isPlaying && (
              <span
                className="absolute inset-0 rounded-xl border border-[var(--accent)] opacity-40"
                style={{ animation: 'pulse-ring 2s ease-out infinite' }}
              />
            )}
          </button>

          {/* Return to Teaching Front (Snap Button) */}
          <button
            onClick={() => setCurrentTime(maxTimeReached)}
            disabled={currentTime >= maxTimeReached}
            title="Return to teaching front"
            className="
              w-9 h-9 rounded-xl flex items-center justify-center
              text-white/65 hover:text-[var(--accent)] hover:bg-white/5
              disabled:opacity-30 disabled:hover:text-white/45 disabled:hover:bg-transparent
              transition-all duration-200 hover:scale-105 active:scale-95
            "
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="13 17 18 12 13 7" />
              <polyline points="6 17 11 12 6 7" />
            </svg>
          </button>
        </div>

        {/* Right: Timer details */}
        <div className="font-mono text-[11px] text-white/60 pl-2 pr-1 select-none whitespace-nowrap">
          {fmtTime(currentTime)}
          <span className="opacity-60"> / {fmtTime(totalDuration)}</span>
        </div>
      </div>
    </div>
  );
};
