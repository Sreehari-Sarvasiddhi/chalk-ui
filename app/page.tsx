'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { NarrationEngine } from '@/components/NarrationEngine';
import { SettingsPanel } from '@/components/SettingsPanel';
import { Footer } from '@/components/Footer';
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


// Helper utilities for Unicode-safe Base64 URL serialization
const encodeLesson = (payload: any): string => {
  const jsonStr = JSON.stringify(payload);
  return btoa(encodeURIComponent(jsonStr).replace(/%([0-9A-F]{2})/g, (match, p1) => {
    return String.fromCharCode(parseInt(p1, 16));
  }));
};

const decodeLesson = (base64Str: string): any => {
  const jsonStr = decodeURIComponent(Array.prototype.map.call(atob(base64Str), (c) => {
    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
  }).join(''));
  return JSON.parse(jsonStr);
};

export default function Home() {
  const { 
    updateTime, 
    isPlaying, 
    boardTheme, 
    mode, 
    setMode, 
    undo, 
    redo, 
    clearSandbox,
    lesson,
    setLesson,
    isThinking,
    setThinking,
    sandboxLines,
    setSandboxLines
  } = useChalkStore();
  
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const pt = PAGE_THEMES[boardTheme];

  // Hydrate store from URL share hash link if present on startup
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleHashChange = () => {
        const hash = window.location.hash;
        if (hash.startsWith('#lesson=')) {
          try {
            const base64Str = hash.substring(8);
            const decoded = decodeLesson(base64Str);
            if (decoded.type === 'classroom' && decoded.lesson) {
              setLesson(decoded.lesson);
              setMode('classroom');
            } else if (decoded.type === 'sandbox' && decoded.sandboxLines) {
              setSandboxLines(decoded.sandboxLines);
              setMode('sandbox');
            }
          } catch (err) {
            console.error('Failed to decode shared lesson link:', err);
          }
        }
      };

      handleHashChange();
      window.addEventListener('hashchange', handleHashChange);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }
  }, [setLesson, setSandboxLines, setMode]);

  // Copy shareable Base64 compressed link to user clipboard
  const handleShare = () => {
    let payload = null;
    if (mode === 'classroom' && lesson) {
      payload = { type: 'classroom', lesson };
    } else if (mode === 'sandbox' && sandboxLines.length > 0) {
      payload = { type: 'sandbox', sandboxLines };
    }

    if (!payload) return;

    try {
      const base64Str = encodeLesson(payload);
      const shareUrl = `${window.location.origin}${window.location.pathname}#lesson=${base64Str}`;
      navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch (err) {
      console.error('Failed to write shared board link:', err);
    }
  };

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
      <header className="relative z-20 flex items-center justify-between px-8 py-2 flex-shrink-0">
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
          {/* Share Link Button */}
          {((mode === 'classroom' && lesson) || (mode === 'sandbox' && sandboxLines.length > 0)) && (
            <button
              onClick={handleShare}
              title="Share visual lesson board link"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer bg-white/5 text-white/70 hover:text-white hover:bg-white/10 border"
              style={{ borderColor: shareCopied ? '#72d9b0' : 'rgba(255,255,255,0.08)', color: shareCopied ? '#72d9b0' : '' }}
            >
              {shareCopied ? (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                  </svg>
                  Share Link
                </>
              )}
            </button>
          )}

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
      <div className="z-10 flex-1 min-h-0 flex items-start justify-center relative">
        <Blackboard />
        
        {/* Curated Lesson Playground Overlay Grid */}
        {!lesson && !isThinking && mode === 'classroom' && (
          <div className="absolute inset-0 flex items-center justify-center p-6 z-20 pointer-events-none">
            <div className="max-w-3xl w-full p-8 rounded-3xl glass border shadow-2xl flex flex-col gap-6 animate-slide-up pointer-events-auto text-center"
              style={{ 
                borderColor: 'rgba(255,255,255,0.06)',
                background: 'rgba(10, 20, 15, 0.45)',
                backdropFilter: 'blur(16px)'
              }}
            >
              <div>
                <h2 className="font-display font-bold text-2xl tracking-tight" style={{ color: '#f0ede6' }}>
                  🏫 Chalkboard Lesson Playground
                </h2>
                <p className="text-white/40 text-xs mt-1.5 max-w-xl mx-auto">
                  Chalk UI compiles and explains concepts visual-sequentially in real-time. Pick a curated starter path below or search a custom concept in the search bar.
                </p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                {[
                  {
                    title: 'Merge Sort Algorithm',
                    desc: 'Dividing elements recursively and sorting via continuous array merging.',
                    color: '#e8b84b',
                    query: 'Merge Sort',
                    icon: '📊'
                  },
                  {
                    title: 'Binary Search Tracing',
                    desc: 'Visualizing O(log N) midpoints and boundary adjustments in sorted list indexes.',
                    color: '#64DFDF',
                    query: 'Binary Search',
                    icon: '🔍'
                  },
                  {
                    title: "Dijkstra's Pathfinding",
                    desc: 'Greedy calculation of shortest navigation coordinates in a weighted network graph.',
                    color: '#FF5C8A',
                    query: 'Dijkstra',
                    icon: '🕸️'
                  },
                  {
                    title: 'Gravity & Free Fall',
                    desc: 'Universal gravitational formula details and constant free fall acceleration.',
                    color: '#72d9b0',
                    query: 'Gravity Physics',
                    icon: '🍎'
                  }
                ].map((card, idx) => (
                  <button
                    key={idx}
                    onClick={async () => {
                      setThinking(true);
                      try {
                        const res = await fetch(`/api/generate?topic=${encodeURIComponent(card.query)}`);
                        if (!res.ok) throw new Error('API failed');
                        const data = await res.json();
                        setLesson(data);
                      } catch (err) {
                        console.warn('API error, falling back locally:', err);
                        const { generateProceduralLesson } = await import('@/lib/lessonGenerator');
                        setLesson(generateProceduralLesson(card.query));
                      } finally {
                        setThinking(false);
                      }
                    }}
                    className="group text-left p-5 rounded-2xl border transition-all duration-300 hover:scale-[1.02] active:scale-95 cursor-pointer flex gap-4"
                    style={{
                      borderColor: 'rgba(255,255,255,0.06)',
                      background: 'rgba(255,255,255,0.02)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)';
                      e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                      e.currentTarget.style.boxShadow = `0 10px 30px rgba(0,0,0,0.15), 0 0 15px ${card.color}15`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                      e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                      style={{ background: `${card.color}10`, border: `1px solid ${card.color}25` }}>
                      {card.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm tracking-tight transition-colors duration-200 group-hover:text-white"
                        style={{ color: '#eae6df' }}>
                        {card.title}
                      </h3>
                      <p className="text-[11px] text-white/30 leading-normal mt-1 pr-2">
                        {card.desc}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />

      <NarrationEngine />
      <SettingsPanel isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </main>
  );
}
