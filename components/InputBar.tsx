'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useChalkStore } from '@/lib/store';
import { generateProceduralLesson } from '@/lib/lessonGenerator';

const ThinkingDots = () => (
  <span className="inline-flex items-center gap-[3px] ml-1">
    {[0, 1, 2].map(i => (
      <span
        key={i}
        className="inline-block w-1 h-1 rounded-full bg-current"
        style={{ animation: `thinking-dots 1.2s ${i * 0.2}s ease-in-out infinite` }}
      />
    ))}
  </span>
);

export const InputBar = () => {
  const [topic, setTopic] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { setThinking, setLesson, isThinking, isPlaying, lesson, boardTheme } = useChalkStore();

  // Input focus colors keyed by board theme
  const INPUT_FOCUS = {
    green:      { border: 'rgba(114,217,176,0.30)', glow: 'rgba(114,217,176,0.15)' },
    blackboard: { border: 'rgba(200,200,230,0.28)', glow: 'rgba(180,180,220,0.12)' },
  } as const;
  const focusColors = INPUT_FOCUS[boardTheme];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || isThinking) return;
    setThinking(true);
    try {
      const response = await fetch(`/api/generate?topic=${encodeURIComponent(topic)}`);
      if (!response.ok) throw new Error('API Generation failed');
      const generated = await response.json();
      setLesson(generated);
      setTopic('');
    } catch (err) {
      console.warn('Backend API failed, resorting to client-side compile fallback:', err);
      const fallback = generateProceduralLesson(topic);
      setLesson(fallback);
      setTopic('');
    } finally {
      setThinking(false);
    }
  };

  // Keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const opacity = isPlaying ? 'opacity-45 hover:opacity-100 backdrop-blur-[3px]' : 'opacity-100';

  return (
    <div
      className={`w-full transition-all duration-700 ease-out ${opacity}`}
    >


      {/* Main input form */}
      <form
        onSubmit={handleSubmit}
        className={`relative w-full transition-all duration-300 ${isFocused ? 'scale-[1.01]' : 'scale-100'}`}
      >
        {/* Glow ring on focus */}
        {isFocused && (
          <div
            className="absolute inset-4 rounded-2xl pointer-events-none -z-10 opacity-50"
            style={{
              boxShadow: `0 0 30px ${focusColors.glow}, 0 0 60px ${focusColors.glow}`,
              filter: 'blur(8px)',
            }}
          />
        )}

        <div
          className="glass rounded-2xl p-2 flex items-center gap-2 shadow-2xl h-[68px]"
          style={{
            borderColor: isFocused ? focusColors.border : 'rgba(255,255,255,0.08)',
            transition: 'border-color 0.3s ease',
          }}
        >
          {/* Chalk icon */}
          <div className="pl-3 pr-1 flex-shrink-0">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
              style={{ color: isFocused ? 'var(--teal)' : 'rgba(255,255,255,0.2)', transition: 'color 0.3s' }}>
              <path d="M15.5 2.1 L20.9 7.5 L8.5 21 L3 21 L3 15.5 Z" />
              <path d="M11 6 L18 13" />
            </svg>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            disabled={isThinking}
            placeholder={isThinking ? '' : 'What shall we learn today?'}
            className="
              flex-1 bg-transparent border-none outline-none
              py-3 text-[15px] tracking-wide
              text-[var(--chalk)] placeholder:text-white/20
              disabled:opacity-40
            "
          />

          {/* Thinking animation in place of placeholder */}
          {isThinking && (
            <div className="flex-1 flex items-center py-3 text-[15px] text-[var(--teal)] opacity-60">
              Consulting the library<ThinkingDots />
            </div>
          )}

          {/* Keyboard hint */}
          {!topic && !isThinking && !isFocused && (
            <div className="flex-shrink-0 hidden sm:flex items-center gap-1 mr-2 opacity-20">
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-white/20 text-white/60">⌘</kbd>
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-white/20 text-white/60">K</kbd>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={isThinking || !topic.trim()}
            className={`
              flex-shrink-0 relative overflow-hidden
              px-6 py-3 rounded-xl font-semibold text-sm tracking-wide
              transition-all duration-300
              ${topic.trim() && !isThinking
                ? 'bg-[var(--teal)] text-[#0d1f14] hover:scale-105 hover:shadow-lg animate-glow'
                : 'bg-white/5 text-white/20 cursor-not-allowed'
              }
              disabled:animate-none
            `}
            style={topic.trim() && !isThinking ? {
              boxShadow: '0 0 20px var(--teal-glow)',
            } : {}}
          >
            {isThinking ? (
              <span className="opacity-0">Explain</span>
            ) : (
              'Explain'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
