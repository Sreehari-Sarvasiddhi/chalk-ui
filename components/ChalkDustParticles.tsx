'use client';

import React, { useEffect, useRef } from 'react';
import { useChalkStore } from '@/lib/store';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  phiX?: number; // random offset for sine wave sway (for ambient)
  omegaX?: number; // speed of sine wave sway (for ambient)
  life?: number; // remaining lifespan in seconds (for active particles)
  maxLife?: number;
  type: 'ambient' | 'spark' | 'eraser';
}

export const ChalkDustParticles: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<{ x: number; y: number }>({ x: -1000, y: -1000 });
  const isMouseDownRef = useRef(false);

  // Color options for sparks mapping
  const CHALK_SPARK_COLORS = {
    white: 'rgba(232, 228, 220, 0.95)',
    cyan: 'rgba(100, 223, 223, 0.95)',
    yellow: 'rgba(255, 209, 102, 0.95)',
    pink: 'rgba(255, 92, 138, 0.95)',
  } as const;

  const CHALK_AMBIENT_COLORS = [
    'rgba(232, 228, 220, 0.35)',
    'rgba(100, 223, 223, 0.38)',
    'rgba(255, 209, 102, 0.38)',
    'rgba(255, 92, 138, 0.38)',
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Particle[] = [];
    const maxAmbientParticles = 60;

    // Pre-rendered offscreen sprite canvases to avoid expensive CPU createRadialGradient calls inside 60fps loop
    const sprites: Record<string, HTMLCanvasElement> = {};
    const spriteColors = {
      white: 'rgba(232, 228, 220, 1)',
      cyan: 'rgba(100, 223, 223, 1)',
      yellow: 'rgba(255, 209, 102, 1)',
      pink: 'rgba(255, 92, 138, 1)',
      eraser: 'rgba(235, 235, 235, 1)'
    };

    Object.entries(spriteColors).forEach(([key, color]) => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const sCtx = c.getContext('2d');
      if (sCtx) {
        const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, color);
        grad.addColorStop(0.3, color.replace('1)', '0.8)'));
        grad.addColorStop(1, color.replace('1)', '0)'));
        sCtx.fillStyle = grad;
        sCtx.beginPath();
        sCtx.arc(32, 32, 32, 0, Math.PI * 2);
        sCtx.fill();
      }
      sprites[key] = c;
    });

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Initialize ambient background dust scattered across the viewport
    for (let i = 0; i < maxAmbientParticles; i++) {
      particles.push(createAmbientParticle(canvas.width, canvas.height, true));
    }

    function createAmbientParticle(w: number, h: number, fullScatter = false): Particle {
      const chosenColor = CHALK_AMBIENT_COLORS[Math.floor(Math.random() * CHALK_AMBIENT_COLORS.length)];
      return {
        type: 'ambient',
        x: Math.random() * w,
        y: fullScatter ? Math.random() * h : h + 10,
        vx: (Math.random() * 0.4 - 0.2),
        vy: -(Math.random() * 0.8 + 0.4), // upward slow draft
        size: Math.random() * 2.4 + 0.8,
        opacity: Math.random() * 0.35 + 0.1,
        color: chosenColor,
        phiX: Math.random() * Math.PI * 2,
        omegaX: Math.random() * 0.3 + 0.2,
      };
    }

    // Set up mouse and touch listeners
    const mouseMoveHandler = (e: MouseEvent) => {
      cursorRef.current = { x: e.clientX, y: e.clientY };
    };
    const touchMoveHandler = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        cursorRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const mouseDownHandler = () => {
      isMouseDownRef.current = true;
    };
    const mouseUpHandler = () => {
      isMouseDownRef.current = false;
    };

    window.addEventListener('mousemove', mouseMoveHandler);
    window.addEventListener('touchmove', touchMoveHandler);
    window.addEventListener('mousedown', mouseDownHandler);
    window.addEventListener('mouseup', mouseUpHandler);
    window.addEventListener('touchstart', mouseDownHandler);
    window.addEventListener('touchend', mouseUpHandler);

    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1); // clamp dt
      lastTime = now;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;
      const cursor = cursorRef.current;
      const R_repel = 95; // repulsion radius
      const F_repel = 190; // max repulsion force
      const g_drift = 0.05; // gravity for ambient
      const thermalRise = -12; // upward thermal rise

      // Dynamically fetch values from Zustand store *non-reactively*
      const storeState = useChalkStore.getState();
      const mode = storeState.mode;
      const selectedChalk = storeState.selectedChalk;
      const eraserActive = storeState.eraserActive;
      const isPlaying = storeState.isPlaying;

      // ─── 1. Active Drawing Sparks & Eraser Dust Spawning (Sandbox Mode) ───
      if (mode === 'sandbox' && isMouseDownRef.current && cursor.x > -500) {
        if (eraserActive) {
          // Spawn puffier eraser dust
          for (let k = 0; k < 2; k++) {
            if (particles.length < 200) {
              particles.push({
                type: 'eraser',
                x: cursor.x + (Math.random() * 16 - 8),
                y: cursor.y + (Math.random() * 16 - 8),
                vx: (Math.random() * 50 - 25), // horizontal drift px/sec
                vy: (Math.random() * 40 + 20),  // downwards drift px/sec
                size: Math.random() * 4 + 2,   // puffier 2px - 6px
                opacity: Math.random() * 0.35 + 0.15,
                color: 'rgba(230, 230, 230, 0.45)',
                life: Math.random() * 0.8 + 0.6,
                maxLife: 1.4,
              });
            }
          }
        } else {
          // Spawn colored chalk sparks
          const activeColor = CHALK_SPARK_COLORS[selectedChalk] || CHALK_SPARK_COLORS.white;
          for (let k = 0; k < 2; k++) {
            if (particles.length < 200) {
              particles.push({
                type: 'spark',
                x: cursor.x + (Math.random() * 4 - 2),
                y: cursor.y + (Math.random() * 4 - 2),
                vx: (Math.random() * 120 - 60),  // shoots outward
                vy: (Math.random() * 90 - 45),   // upward and downward
                size: Math.random() * 1.5 + 0.6,
                opacity: Math.random() * 0.5 + 0.5,
                color: activeColor,
                life: Math.random() * 0.5 + 0.4,
                maxLife: 0.9,
              });
            }
          }
        }
      }

      // ─── 2. Classroom Active Drawing Tip Sparks ───
      if (mode === 'classroom' && isPlaying && (window as any).__chalkActiveDrawPoint) {
        const pt = (window as any).__chalkActiveDrawPoint;
        for (let k = 0; k < 2; k++) {
          if (particles.length < 200) {
            particles.push({
              type: 'spark',
              x: pt.x + (Math.random() * 4 - 2),
              y: pt.y + (Math.random() * 4 - 2),
              vx: (Math.random() * 120 - 60),
              vy: (Math.random() * 90 - 45),
              size: Math.random() * 1.5 + 0.6,
              opacity: Math.random() * 0.6 + 0.4,
              color: pt.color || 'rgba(232, 228, 220, 0.95)',
              life: Math.random() * 0.5 + 0.4,
              maxLife: 0.9,
            });
          }
        }
      }

      // ─── 3. Skeuomorphic Tray Eraser Thump Dust Cloud ───
      if ((window as any).__chalkEraserThumpPoint) {
        const pt = (window as any).__chalkEraserThumpPoint;
        // Explode a massive cloud of felt dust particles!
        for (let k = 0; k < 45; k++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = Math.random() * 150 + 50; // px/sec
          particles.push({
            type: 'eraser',
            x: pt.x,
            y: pt.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60, // direct upward initial velocity
            size: Math.random() * 4.8 + 2.2,
            opacity: Math.random() * 0.5 + 0.3,
            color: 'rgba(235, 235, 235, 0.48)',
            life: Math.random() * 1.4 + 0.8,
            maxLife: 2.2,
          });
        }
        (window as any).__chalkEraserThumpPoint = null; // consume trigger
      }

      // Clear the AI active draw point at the end of the frame
      (window as any).__chalkActiveDrawPoint = null;

      // ─── 4. Kinematic Updates & Particle Loop ───
      const activeParticles: Particle[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (p.type === 'ambient') {
          const windX = 1.2 * Math.sin(p.omegaX! * (now / 1000) + p.phiX!);
          const windY = thermalRise * dt;
          const gravityY = 9.8 * g_drift * dt;

          p.vx += windX * dt;
          p.vx = Math.max(-1.5, Math.min(1.5, p.vx));

          // Repulsion under mouse cursor
          const dx = p.x - cursor.x;
          const dy = p.y - cursor.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < R_repel && dist > 1) {
            const rx = dx / dist;
            const ry = dy / dist;
            const factor = Math.pow(1 - dist / R_repel, 2);
            const repelSpeed = F_repel * factor;
            p.x += rx * repelSpeed * dt;
            p.y += ry * repelSpeed * dt;
          }

          p.x += p.vx;
          p.y += p.vy + windY + gravityY;

          // Recycle ambient particles
          if (p.x < -10) p.x = w + 5;
          if (p.x > w + 10) p.x = -5;
          if (p.y < -10) {
            activeParticles.push(createAmbientParticle(w, h, false));
          } else {
            activeParticles.push(p);
          }
        } else {
          // Spark or Eraser physics updating
          p.life! -= dt;
          if (p.life! > 0) {
            // Apply gravity and horizontal friction/drag
            p.vy += 140 * dt; // gravity
            p.vx *= Math.pow(0.93, dt * 60); // friction drag

            p.x += p.vx * dt;
            p.y += p.vy * dt;

            p.opacity = (p.life! / p.maxLife!) * 0.8;
            activeParticles.push(p);
          }
        }
      }
      particles = activeParticles;

      // ─── 5. High-Performance Radial Glow Sprite Rendering ───
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        let sprite: HTMLCanvasElement | null = null;
        if (p.type === 'ambient' || p.type === 'spark') {
          if (p.color.includes('232')) sprite = sprites.white;
          else if (p.color.includes('100')) sprite = sprites.cyan;
          else if (p.color.includes('209')) sprite = sprites.yellow;
          else sprite = sprites.pink;
        } else if (p.type === 'eraser') {
          sprite = sprites.eraser;
        }

        if (sprite) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, p.type === 'ambient' ? p.opacity * 0.8 : p.opacity));
          const drawSize = p.type === 'ambient' ? p.size * 1.8 : (p.type === 'spark' ? p.size * 2.6 : p.size * 2.4);
          ctx.drawImage(sprite, p.x - drawSize, p.y - drawSize, drawSize * 2, drawSize * 2);
          ctx.restore();
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', mouseMoveHandler);
      window.removeEventListener('touchmove', touchMoveHandler);
      window.removeEventListener('mousedown', mouseDownHandler);
      window.removeEventListener('mouseup', mouseUpHandler);
      window.removeEventListener('touchstart', mouseDownHandler);
      window.removeEventListener('touchend', mouseUpHandler);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-10"
      style={{ mixBlendMode: 'screen' }}
    />
  );
};
