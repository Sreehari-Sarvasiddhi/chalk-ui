'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { InputBar } from '@/components/InputBar';
import { ChalkTray } from '@/components/ChalkTray';
import { NarrationEngine } from '@/components/NarrationEngine';
import { SettingsPanel } from '@/components/SettingsPanel';
import { PlaybackControls } from '@/components/PlaybackControls';
import { ChalkDustParticles } from '@/components/ChalkDustParticles';
import { useChalkStore } from '@/lib/store';

const Blackboard = dynamic(
  () => import('@/components/Blackboard').then(mod => mod.Blackboard),
  { ssr: false }
);

// ── Full page themes keyed by board style ────────────────────
const PAGE_THEMES = {
  green: {
    pageBg:         'radial-gradient(ellipse 80% 70% at 50% 40%, #0c1a10 0%, #060e08 60%, #030806 100%)',
    orbTop:         'rgba(114,217,176,0.045)',
    orbBl:          'rgba(232,184,75,0.03)',
    orbBr:          'rgba(212,120,138,0.03)',
    narrationBg:    'rgba(6,14,8,0.88)',
    narrationBorder:'rgba(114,217,176,0.12)',
  },
  blackboard: {
    pageBg:         'radial-gradient(ellipse 80% 70% at 50% 40%, #13131a 0%, #090910 60%, #050507 100%)',
    orbTop:         'rgba(160,160,210,0.035)',
    orbBl:          'rgba(180,160,120,0.025)',
    orbBr:          'rgba(150,140,180,0.025)',
    narrationBg:    'rgba(9,9,14,0.88)',
    narrationBorder:'rgba(200,200,220,0.10)',
  },
} as const;

// Narration subtitle floating between board and timeline
function NarrationSubtitle() {
  const { lesson, currentStepIndex, narrationVisible, boardTheme } = useChalkStore();
  const step = lesson?.content.timeline[currentStepIndex];
  const pt = PAGE_THEMES[boardTheme];

  if (!step || !narrationVisible) return null;

  return (
    <div
      className="w-full max-w-xl text-center px-5 py-3 rounded-xl animate-slide-up shadow-2xl glass font-display border"
      style={{
        borderColor: pt.narrationBorder,
        color: '#f3f1eb',
        fontSize: '15px',
        fontWeight: 500,
        lineHeight: '1.6',
      }}
    >
      {step.narration.text}
    </div>
  );
}

export default function Home() {
  const { 
    updateTime, 
    isPlaying, 
    boardTheme, 
    mode, 
    setMode, 
    undo, 
    redo, 
    clearSandbox 
  } = useChalkStore();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const pt = PAGE_THEMES[boardTheme];

  useEffect(() => {
    let lastTime = performance.now();
    let frame: number;
    const animate = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      if (isPlaying) updateTime(dt);
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, updateTime]);

  return (
    <main
      className="relative w-full h-screen overflow-hidden flex flex-col select-none"
      style={{
        background: pt.pageBg,
        transition: 'background 0.6s ease',
      }}
    >
      {/* ── Ambient volumetric glow spotlights ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div 
          className="animate-[spotlight-drift_15s_ease-in-out_infinite]"
          style={{
            position: 'absolute', top: '5%', left: '50%', transform: 'translateX(-50%)',
            width: 900, height: 500,
            background: `radial-gradient(ellipse, ${pt.orbTop} 0%, transparent 60%)`,
            filter: 'blur(2px)',
          }} 
        />
        <div 
          className="animate-[orb-drift-left_12s_ease-in-out_infinite]"
          style={{ 
            position: 'absolute', bottom: '-10%', left: '-10%', width: 400, height: 400,
            background: `radial-gradient(circle, ${pt.orbBl} 0%, transparent 70%)` 
          }} 
        />
        <div 
          className="animate-[orb-drift-right_14s_ease-in-out_infinite]"
          style={{ 
            position: 'absolute', bottom: '-10%', right: '-10%', width: 400, height: 400,
            background: `radial-gradient(circle, ${pt.orbBr} 0%, transparent 70%)` 
          }} 
        />
      </div>

      {/* Ambient glowing dust specks layer behind the slate frame */}
      <ChalkDustParticles />

      {/* Twinkling laboratory classroom stars background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="absolute rounded-full bg-white" style={{
            width: 1 + (i % 3) * 0.5, height: 1 + (i % 3) * 0.5,
            left: `${(i * 37 + 11) % 100}%`, top: `${(i * 53 + 7) % 100}%`,
            opacity: 0.04 + (i % 4) * 0.02,
            animation: `twinkle ${5 + (i % 5)}s ${(i % 6) * 0.8}s ease-in-out infinite`,
          }} />
        ))}
      </div>

      {/* ── Glassmorphic HUD Header ── */}
      <header className="relative z-20 flex items-center justify-between px-8 py-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 flex items-center justify-center">
            <div className="absolute inset-0 rounded-xl"
              style={{ background: 'rgba(114,217,176,0.07)', border: '1px solid rgba(114,217,176,0.12)' }} />
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#72d9b0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>
              <path d="m15 5 4 4"/>
            </svg>
          </div>
          <div>
            <div className="font-display font-bold text-xl tracking-tight leading-none" style={{ color: '#f0ede6' }}>
              Chalk<span className="ml-1.5 font-light text-white/30">UI</span>
            </div>
            <div className="text-[10px] tracking-widest font-mono mt-0.5 text-[var(--teal)] opacity-60">
              AI CHALKBOARD LAB
            </div>
          </div>
        </div>

        {/* Center: Live Sandbox editing toolbar */}
        <div className="flex items-center gap-2">
          {mode === 'sandbox' && (
            <div className="flex items-center gap-1.5 glass rounded-xl px-2 py-1 animate-slide-up border" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
              {/* Undo */}
              <button
                onClick={undo}
                title="Undo drawing path"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 active:scale-95 transition-all cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 7v6h6" />
                  <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
                </svg>
              </button>
              
              {/* Redo */}
              <button
                onClick={redo}
                title="Redo drawing path"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 active:scale-95 transition-all cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 7v6h-6" />
                  <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
                </svg>
              </button>
              
              <div className="w-[1px] h-4 bg-white/10 mx-1" />

              {/* Clear */}
              <button
                onClick={clearSandbox}
                title="Wipe Slate Board"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-red-400 hover:text-red-300 hover:bg-white/5 active:scale-95 transition-all cursor-pointer"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </div>
          )}

          {/* Canvas Mode Toggle */}
          <button
            onClick={() => setMode(mode === 'classroom' ? 'sandbox' : 'classroom')}
            className="glass text-[11px] font-bold px-4 py-2 rounded-xl transition-all duration-200 border cursor-pointer hover:scale-[1.02] active:scale-95"
            style={{
              borderColor: mode === 'sandbox' ? 'var(--accent)' : 'rgba(255,255,255,0.08)',
              color: mode === 'sandbox' ? 'var(--accent)' : 'rgba(255,255,255,0.5)',
              boxShadow: mode === 'sandbox' ? '0 0 12px var(--accent-glow)' : 'none',
            }}
          >
            {mode === 'classroom' ? '🏫 Sandbox Mode' : '🎓 Classroom Mode'}
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* Settings trigger */}
          <button
            id="settings-btn"
            onClick={() => setSettingsOpen(true)}
            title="Settings Panel"
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer bg-white/5 text-white/40 hover:text-white hover:bg-white/10 border"
            style={{ borderColor: 'rgba(255,255,255,0.08)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </button>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold glass border"
            style={{ borderColor: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.45)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#72d9b0]"
              style={{ boxShadow: '0 0 6px #72d9b0', animation: 'twinkle 2s ease-in-out infinite' }} />
            Active
          </div>
        </div>
      </header>

      {/* ── Blackboard Stage Slate Canvas Backdrop ── */}
      <div className="z-10 flex-1 min-h-0 flex items-start justify-center">
        <Blackboard />
      </div>

      {/* ── Bottom floating HUD drawer: subtitle + timeline range slider + query input ── */}
      <div className="relative z-20 flex-shrink-0 flex flex-col items-center gap-3 pt-2 pb-6 px-6 w-full max-w-4xl mx-auto">
        {mode !== 'sandbox' && <NarrationSubtitle />}
        {mode !== 'sandbox' && <PlaybackControls />}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 w-full">
          <div className="flex-1 w-full">
            <InputBar />
          </div>
          <ChalkTray />
        </div>
      </div>

      <NarrationEngine />
      <SettingsPanel isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </main>
  );
}
