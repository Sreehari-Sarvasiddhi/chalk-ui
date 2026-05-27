'use client';

import React, { useEffect, useRef } from 'react';
import { chalkAudio } from '@/lib/audio';

export const AudioMeter = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let smoothLevel = 0;

    const render = () => {
      const target = chalkAudio.currentLevel;
      // Smooth decay filter mapping physical values
      smoothLevel += (target - smoothLevel) * 0.22;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const segments = 10;
      const w = canvas.width / segments;

      for (let i = 0; i < segments; i++) {
        const threshold = i / segments;
        ctx.fillStyle = smoothLevel > threshold 
          ? (i > 7 ? '#FF5C8A' : (i > 5 ? '#FFD166' : '#64DFDF'))
          : 'rgba(255, 255, 255, 0.08)';

        ctx.fillRect(i * w + 1, 2, w - 2, canvas.height - 4);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="flex flex-col gap-1 w-full">
      <span className="text-[10px] uppercase tracking-wider text-white/30 font-bold font-mono">Chalk Acoustic Friction Decibels</span>
      <canvas ref={canvasRef} width={260} height={14} className="rounded bg-black/30 border border-white/5" />
    </div>
  );
};
