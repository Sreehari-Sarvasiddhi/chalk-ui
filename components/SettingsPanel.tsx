'use client';

import React, { useEffect, useState } from 'react';
import { useChalkStore } from '@/lib/store';
import { AudioMeter } from './AudioMeter';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose }) => {
  const {
    boardTheme,
    setBoardTheme,
    soundEnabled,
    setSoundEnabled,
    soundVolume,
    setSoundVolume,
    audioEnabled,
    setAudioEnabled,
    playbackSpeed,
    setPlaybackSpeed,
    mode,
    setMode,
    clearSandbox
  } = useChalkStore();

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [narrationVolume, setNarrationVolume] = useState<number>(0.8);
  const [particleDensity, setParticleDensity] = useState<number>(60);

  // Fetch SpeechSynthesis voices
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const synth = window.speechSynthesis;
    const updateVoices = () => {
      const list = synth.getVoices().filter(v => v.lang.startsWith('en'));
      setVoices(list);
    };
    updateVoices();
    if (synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = updateVoices;
    }

    // Load custom settings
    const savedVoice = localStorage.getItem('narrationVoiceName') || '';
    setSelectedVoice(savedVoice);

    const savedVol = parseFloat(localStorage.getItem('narrationVolume') || '0.8');
    setNarrationVolume(savedVol);

    const savedDensity = parseInt(localStorage.getItem('particleDensity') || '60', 10);
    setParticleDensity(savedDensity);
  }, []);

  const handleVoiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedVoice(val);
    localStorage.setItem('narrationVoiceName', val);
  };

  const handleNarrationVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setNarrationVolume(val);
    localStorage.setItem('narrationVolume', String(val));
  };

  const handleDensityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    setParticleDensity(val);
    localStorage.setItem('particleDensity', String(val));
    // Trigger resize/refresh in particle system if window event dispatched
    window.dispatchEvent(new Event('particle-density-changed'));
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Semi-transparent Backdrop click layer */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Slideout settings panel */}
      <div
        className="fixed top-4 bottom-4 right-4 z-50 w-[350px] glass border rounded-2xl flex flex-col p-6 overflow-y-auto animate-slide-up shadow-2xl select-none"
        style={{ borderColor: 'var(--hud-glass-border)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <h3 className="font-display font-bold text-lg text-white/90 tracking-wide">Blackboard Settings</h3>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 transition-all duration-200"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 flex flex-col gap-6">
          
          {/* Section: Board Surface */}
          <div className="flex flex-col gap-3">
            <span className="text-[11px] uppercase tracking-wider text-white/45 font-bold font-mono">Slate Board Surface</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setBoardTheme('green')}
                className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all duration-200 ${
                  boardTheme === 'green'
                    ? 'bg-white/10 border-[var(--accent)] text-[var(--accent)] shadow-[0_0_10px_var(--accent-glow)]'
                    : 'border-white/5 hover:border-white/15 text-white/60'
                }`}
              >
                💚 Green Slate
              </button>
              <button
                onClick={() => setBoardTheme('blackboard')}
                className={`py-2 px-3 text-xs font-semibold rounded-xl border transition-all duration-200 ${
                  boardTheme === 'blackboard'
                    ? 'bg-white/10 border-[var(--accent)] text-[var(--accent)] shadow-[0_0_10px_var(--accent-glow)]'
                    : 'border-white/5 hover:border-white/15 text-white/60'
                }`}
              >
                🖤 Charcoal Slate
              </button>
            </div>
          </div>

          {/* Section: Audio Synthesizer */}
          <div className="flex flex-col gap-3 border-t border-white/5 pt-4">
            <span className="text-[11px] uppercase tracking-wider text-white/45 font-bold font-mono">Chalk Sound Synthesizer</span>
            
            {/* Enabled toggle */}
            <label className="flex items-center justify-between text-xs text-white/70 cursor-pointer">
              <span>Acoustic Friction Sounds</span>
              <input
                type="checkbox"
                checked={soundEnabled}
                onChange={(e) => setSoundEnabled(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent)] cursor-pointer"
              />
            </label>

            {/* Volume slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[11px] text-white/50">
                <span>Sound Level</span>
                <span className="font-mono">{Math.round(soundVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1.0"
                step="0.05"
                value={soundVolume}
                onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                className="w-full accent-[var(--accent)] h-1 rounded-lg cursor-pointer bg-white/10"
              />
            </div>

            {/* Dynamic Decibel Meter */}
            <AudioMeter />
          </div>

          {/* Section: SpeechSynthesis Narration */}
          <div className="flex flex-col gap-3 border-t border-white/5 pt-4">
            <span className="text-[11px] uppercase tracking-wider text-white/45 font-bold font-mono">Voice Over Narration</span>

            {/* Narration toggler */}
            <label className="flex items-center justify-between text-xs text-white/70 cursor-pointer">
              <span>Enable Teacher Voice</span>
              <input
                type="checkbox"
                checked={audioEnabled}
                onChange={(e) => setAudioEnabled(e.target.checked)}
                className="w-4 h-4 accent-[var(--accent)] cursor-pointer"
              />
            </label>

            {/* TTS Volume slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[11px] text-white/50">
                <span>Speech Volume</span>
                <span className="font-mono">{Math.round(narrationVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1.0"
                step="0.05"
                value={narrationVolume}
                onChange={handleNarrationVolumeChange}
                className="w-full accent-[var(--accent)] h-1 rounded-lg cursor-pointer bg-white/10"
              />
            </div>

            {/* Speed slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[11px] text-white/50">
                <span>Teaching Tempo</span>
                <span className="font-mono">{playbackSpeed.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.8"
                step="0.1"
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                className="w-full accent-[var(--accent)] h-1 rounded-lg cursor-pointer bg-white/10"
              />
            </div>

            {/* Active Voice select */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] text-white/50">Select Teacher Accent</span>
              <select
                value={selectedVoice}
                onChange={handleVoiceChange}
                className="w-full bg-black/40 border border-white/10 text-xs text-white/80 rounded-xl px-2.5 py-2 font-sans focus:border-[var(--accent)]"
              >
                <option value="">Default OS Teacher</option>
                {voices.map((v, i) => (
                  <option key={i} value={v.name}>
                    {v.name.replace('Microsoft', '').replace('Google', '').trim()} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Section: Ambient Dust count */}
          <div className="flex flex-col gap-3 border-t border-white/5 pt-4">
            <span className="text-[11px] uppercase tracking-wider text-white/45 font-bold font-mono">Ambient Chalk Dust</span>
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[11px] text-white/50">
                <span>Particle Count</span>
                <span className="font-mono">{particleDensity} specks</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={particleDensity}
                onChange={handleDensityChange}
                className="w-full accent-[var(--accent)] h-1 rounded-lg cursor-pointer bg-white/10"
              />
            </div>
          </div>

          {/* Sandbox utility resets */}
          {mode === 'sandbox' && (
            <div className="flex flex-col gap-2 border-t border-white/5 pt-4">
              <button
                onClick={clearSandbox}
                className="py-2.5 text-xs font-bold rounded-xl bg-red-500/10 hover:bg-red-500/18 text-red-400 border border-red-500/20 active:scale-95 transition-all duration-200"
              >
                Clear Hand Drawings
              </button>
            </div>
          )}

        </div>

        {/* Brand Footer */}
        <div className="pt-4 border-t border-white/10 text-center text-[10px] text-white/20 font-mono tracking-wider">
          GOOGLE CHALK UI DESIGN
        </div>
      </div>
    </>
  );
};
