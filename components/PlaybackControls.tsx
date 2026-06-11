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

export const TimelineSlider = () => {
  const {
    lesson,
    currentTime,
    setCurrentTime,
    maxTimeReached,
    mode,
    setMode
  } = useChalkStore();

  if (!lesson) return null;

  const totalDuration = lesson.meta.totalDuration;
  const progress = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;
  const maxAllowedProgress = totalDuration > 0 ? (maxTimeReached / totalDuration) * 100 : 0;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetVal = parseFloat(e.target.value);
    if (mode !== 'classroom') {
      setMode('classroom');
    }
    setCurrentTime(Math.min(targetVal, maxTimeReached));
  };

  return (
    <div className="relative w-full px-1 flex items-center h-3 group animate-slide-up">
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
        className="absolute w-2.5 h-2.5 rounded-full bg-white shadow-lg pointer-events-none transform -translate-x-1/2 scale-0 group-hover:scale-100 transition-transform duration-150"
        style={{ left: `${progress}%` }}
      />
    </div>
  );
};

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
    narrationVisible,
    setNarrationVisible
  } = useChalkStore();

  if (!lesson) return null;

  const totalDuration = lesson.meta.totalDuration;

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

  return (
    <div
      className="glass flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-xl w-full border animate-slide-up"
      style={{ borderColor: 'var(--hud-glass-border)' }}
    >
      <div className="flex items-center gap-1">
        {/* Replay */}
        <button
          onClick={reset}
          title="Replay from start"
          className="
            w-7.5 h-7.5 rounded-lg flex items-center justify-center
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
            flex items-center gap-1 px-1.5 h-7.5 rounded-lg font-mono text-[10px] font-bold
            text-white/65 hover:text-[var(--gold)] hover:bg-white/5
            transition-all duration-200
          "
        >
          <SpeedIcon />
          {playbackSpeed}×
        </button>

        {/* Closed Captions CC Toggle Switch */}
        <div className="flex items-center gap-1.5 pl-1.5 border-l border-white/10 ml-1">
          <span className="text-[10px] uppercase font-mono tracking-wider text-white/40 select-none">CC</span>
          <button
            onClick={() => setNarrationVisible(!narrationVisible)}
            title={narrationVisible ? 'Disable subtitles' : 'Enable subtitles'}
            className={`relative inline-flex h-4.5 w-8 items-center rounded-full transition-colors duration-200 focus:outline-none border cursor-pointer ${
              narrationVisible 
                ? 'bg-[var(--accent)]/20 border-[var(--accent)]/30' 
                : 'bg-white/5 border-white/10'
            }`}
          >
            <span
              className={`inline-block h-2.5 w-2.5 transform rounded-full bg-white transition-transform duration-200 ${
                narrationVisible ? 'translate-x-4.5 bg-[var(--accent)] shadow-[0_0_8px_var(--accent-glow)]' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Center: Play/Pause and Snap Front */}
      <div className="flex items-center gap-1.5">
        {/* Play/Pause */}
        <button
          onClick={isPlaying ? pause : play}
          title={isPlaying ? 'Pause' : 'Play'}
          className="
            relative w-9 h-9 rounded-lg flex items-center justify-center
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
              className="absolute inset-0 rounded-lg border border-[var(--accent)] opacity-40"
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
            w-7.5 h-7.5 rounded-lg flex items-center justify-center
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
      <div className="font-mono text-[10px] text-white/60 pl-1 pr-1 select-none whitespace-nowrap">
        {fmtTime(currentTime)}
        <span className="opacity-60"> / {fmtTime(totalDuration)}</span>
      </div>
    </div>
  );
};
