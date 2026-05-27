'use client';

import { useEffect, useRef } from 'react';
import { useChalkStore } from '@/lib/store';

export const NarrationEngine = () => {
  const { lesson, currentStepIndex, isPlaying, audioEnabled, playbackSpeed } = useChalkStore();
  const synth = useRef<SpeechSynthesis | null>(null);
  const currentUtterance = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    synth.current = window.speechSynthesis;
    return () => synth.current?.cancel();
  }, []);

  useEffect(() => {
    if (!isPlaying || !audioEnabled || !lesson) {
      synth.current?.pause();
      return;
    }

    if (synth.current?.paused) {
      synth.current.resume();
      return;
    }

    const step = lesson.content.timeline[currentStepIndex];
    if (!step) return;

    // Create a new utterance for the current step narration text
    const utterance = new SpeechSynthesisUtterance(step.narration.text);
    utterance.rate = playbackSpeed;
    
    // Apply custom settings from localStorage if available
    const savedVoiceName = localStorage.getItem('narrationVoiceName');
    const savedVolume = parseFloat(localStorage.getItem('narrationVolume') || '0.8');
    
    utterance.volume = savedVolume;

    const voices = synth.current?.getVoices();
    if (voices && voices.length > 0) {
      if (savedVoiceName) {
        const customVoice = voices.find(v => v.name === savedVoiceName);
        if (customVoice) {
          utterance.voice = customVoice;
        }
      } else {
        // Fallback to English Google Teacher voice if custom is not chosen
        const googleVoice = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en'));
        if (googleVoice) {
          utterance.voice = googleVoice;
        }
      }
    }

    currentUtterance.current = utterance;
    synth.current?.cancel(); // Stop any active speech
    synth.current?.speak(utterance);

  }, [currentStepIndex, isPlaying, audioEnabled, lesson, playbackSpeed]);

  return null;
};
