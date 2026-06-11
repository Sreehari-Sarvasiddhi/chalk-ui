'use client';

import { useEffect, useRef } from 'react';
import { useChalkStore } from '@/lib/store';

export const NarrationEngine = () => {
  const { lesson, currentStepIndex, isPlaying, audioEnabled, playbackSpeed } = useChalkStore();
  const synth = useRef<SpeechSynthesis | null>(null);
  const currentUtterance = useRef<SpeechSynthesisUtterance | null>(null);

  const lastStepRef = useRef<number>(-1);
  const lastSpokenCharRef = useRef<number>(0);
  const speechProgressRef = useRef<number>(0);
  const lastSpeedRef = useRef<number>(playbackSpeed);

  useEffect(() => {
    synth.current = window.speechSynthesis;
    return () => synth.current?.cancel();
  }, []);

  useEffect(() => {
    if (!isPlaying || !audioEnabled || !lesson) {
      synth.current?.cancel();
      lastSpokenCharRef.current = speechProgressRef.current;
      return;
    }

    const step = lesson.content.timeline[currentStepIndex];
    if (!step) return;

    const isStepChanged = currentStepIndex !== lastStepRef.current;
    if (isStepChanged) {
      lastStepRef.current = currentStepIndex;
      lastSpokenCharRef.current = 0;
      speechProgressRef.current = 0;
    }

    lastSpeedRef.current = playbackSpeed;

    const fullText = step.narration.text;
    const startOffset = lastSpokenCharRef.current;
    const slicedText = fullText.slice(startOffset);

    // If step is fully spoken, wait for transition
    if (startOffset >= fullText.length || !slicedText.trim()) return;

    const utterance = new SpeechSynthesisUtterance(slicedText);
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
    
    // Karaoke-style boundary word syncing
    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        const absoluteIndex = startOffset + event.charIndex;
        speechProgressRef.current = absoluteIndex;
        useChalkStore.getState().setCurrentSpokenCharIndex(absoluteIndex);
      }
    };

    utterance.onend = () => {
      speechProgressRef.current = fullText.length;
      lastSpokenCharRef.current = 0;
    };

    synth.current?.cancel(); // Stop any active speech
    synth.current?.speak(utterance);

  }, [currentStepIndex, isPlaying, audioEnabled, lesson, playbackSpeed]);

  return null;
};
