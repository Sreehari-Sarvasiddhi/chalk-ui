'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useChalkStore } from '@/lib/store';
import { chalkAudio } from '@/lib/audio';

export const ChalkTray = () => {
  const [isShaking, setIsShaking] = useState(false);
  const eraserRef = useRef<HTMLButtonElement>(null);

  const {
    selectedChalk,
    eraserActive,
    mode,
    chalkLengths,
    eraserDust,
    setEraserDust,
    setSelectedChalk,
    setEraserActive,
    setMode
  } = useChalkStore();

  const chalkColors: Record<string, string> = {
    white: '#e8e4dc',
    cyan: '#64DFDF',
    yellow: '#FFD166',
    pink: '#FF5C8A',
  };

  const cleanEraser = () => {
    setIsShaking(true);
    chalkAudio.thump();
    setEraserDust(0);

    if (typeof window !== 'undefined' && eraserRef.current) {
      const rect = eraserRef.current.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      (window as any).__chalkEraserThumpPoint = { x, y };
    }

    setTimeout(() => setIsShaking(false), 600);
  };

  // Keyboard shortcut listener to thump eraser clean on SPACEBAR when eraser is hovered and active
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && eraserActive) {
        e.preventDefault();
        cleanEraser();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [eraserActive, eraserDust]);

  return (
    <div
      className={`relative w-[300px] h-[58px] flex items-center justify-between px-4 rounded-2xl select-none transition-all duration-300 flex-shrink-0 ${
        isShaking ? 'animate-[bounce_0.2s_infinite]' : ''
      }`}
      style={{
        background: 'linear-gradient(180deg, var(--wood-highlight) 0%, var(--wood-walnut) 40%, hsl(25, 20%, 8%) 100%)',
        boxShadow: '0 15px 35px rgba(0,0,0,0.7), inset 0 2px 2px rgba(255,255,255,0.08), inset 0 -2px 4px rgba(0,0,0,0.5)',
        borderBottom: '4px solid hsl(25, 30%, 8%)',
        borderLeft: '1px solid var(--wood-highlight)',
        borderRight: '1px solid var(--wood-highlight)',
      }}
    >
      {/* Left Side: 4 Carved Cylindrical Chalk Sticks */}
      <div className="flex items-center gap-[10px] h-full flex-1">
        {Object.keys(chalkColors).map((colorKey) => {
          const isActive = selectedChalk === colorKey && !eraserActive && mode === 'sandbox';
          const currentLen = chalkLengths[colorKey]; // 18 to 80
          // Linear mapping: map [18, 80] range to [14, 36] visual height range
          const visualHeight = 14 + ((currentLen - 18) / 62) * 22;
          
          return (
            <button
              key={colorKey}
              onClick={() => {
                setMode('sandbox');
                setSelectedChalk(colorKey as any);
                setEraserActive(false);
              }}
              className={`relative w-[12px] rounded-t-md hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer ${
                isActive ? 'shadow-[0_0_12px_rgba(255,255,255,0.6)] ring-1 ring-white/50' : 'opacity-85'
              }`}
              style={{
                height: `${visualHeight}px`,
                background: `linear-gradient(90deg, ${chalkColors[colorKey]} 0%, ${chalkColors[colorKey]}dd 60%, ${chalkColors[colorKey]}77 100%)`,
                boxShadow: isActive
                  ? `0 -2px 10px ${chalkColors[colorKey]}bb, inset 0 1px 1px rgba(255,255,255,0.4)`
                  : 'inset 0 1px 1px rgba(255,255,255,0.2), 0 3px 6px rgba(0,0,0,0.4)',
                alignSelf: 'end',
                marginBottom: '8px'
              }}
              title={`Select ${colorKey} chalkstick`}
            />
          );
        })}
      </div>

      {/* Divider Joint */}
      <div className="w-[3px] h-[36px] bg-black/40 border-r border-white/5 rounded mx-1.5" />

      {/* Right Side: Felt Eraser Well */}
      <div className="flex items-center justify-center flex-1 h-full relative">
        <button
          ref={eraserRef}
          onClick={() => {
            setMode('sandbox');
            setEraserActive(true);
          }}
          className={`relative w-[95px] h-[26px] rounded transition-all duration-200 cursor-pointer select-none ${
            eraserActive && mode === 'sandbox'
              ? 'shadow-[0_0_15px_rgba(255,255,255,0.4)] border border-white/40 scale-105'
              : 'hover:scale-[1.02]'
          }`}
          style={{
            background: 'linear-gradient(180deg, var(--wood-highlight) 0%, var(--wood-walnut) 100%)',
            boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
            borderBottom: '4px solid #1C0E06'
          }}
          title="Double-click or press Space to clean felt dust"
          onDoubleClick={cleanEraser}
        >
          {/* COMPRESSED FELT STACK LAYERS */}
          <div className="absolute bottom-[-11px] left-0 right-0 h-[8px] overflow-hidden flex flex-col justify-end rounded-b">
            <div className="h-[2px] bg-[#eceff1] opacity-90" />
            <div className="h-[3px] bg-[#263238] relative">
              <div
                className="absolute inset-0 bg-white transition-opacity duration-300"
                style={{ opacity: eraserDust / 130 }}
              />
            </div>
            <div className="h-[3px] bg-[#545d63]" />
          </div>

          <span 
            className="absolute inset-0 flex items-center justify-center font-display font-bold text-[9px] tracking-[0.16em] select-none"
            style={{
              color: 'rgba(238, 230, 218, 0.85)',
              textShadow: '0 -1px 0 rgba(0,0,0,0.65), 0 1px 1px rgba(255,255,255,0.08)'
            }}
          >
            ERASER
          </span>
        </button>

        {/* Clean Prompt Tooltip */}
        {eraserActive && mode === 'sandbox' && (
          <div className="absolute top-[-38px] bg-black/85 text-[10px] text-white/70 px-2.5 py-1 rounded shadow-lg pointer-events-none select-none animate-bounce font-mono whitespace-nowrap">
            Press [Space] to clean dust
          </div>
        )}
      </div>
    </div>
  );
};
