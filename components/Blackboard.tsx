'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Stage, Layer, Rect, Text as KonvaText, Group, Line } from 'react-konva';
import { useChalkStore } from '@/lib/store';
import { ActionRenderer } from './ActionRenderer';
import { chalkAudio } from '@/lib/audio';

const CANVAS_W = 1600;
const CANVAS_H = 800;

export const Blackboard = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 1200, height: 600 });
  const [activeLine, setActiveLine] = useState<number[] | null>(null);
  const [lastPoint, setLastPoint] = useState<{ x: number; y: number } | null>(null);
  const [lastTime, setLastTime] = useState<number>(0);

  const {
    isThinking,
    lesson,
    currentTime,
    currentStepIndex,
    isPlaying,
    mode,
    selectedChalk,
    eraserActive,
    sandboxLines,
    camera,
    boardTheme,
    soundVolume,
    soundEnabled,
    addSandboxLine,
    setSandboxLines,
    setSelectedChalk,
    setEraserActive,
    setCamera,
    setMode,
    chalkLengths,
    eraserDust,
    wearDownChalk,
    setEraserDust
  } = useChalkStore();

  const chalkColors: Record<string, string> = {
    white: '#e8e4dc',
    cyan: '#64DFDF',
    yellow: '#FFD166',
    pink: '#FF5C8A',
  };

  // Sync volume settings to synthesiser
  useEffect(() => {
    chalkAudio.setVolume(soundVolume);
    chalkAudio.setEnabled(soundEnabled);
  }, [soundVolume, soundEnabled]);

  // Adjust Stage dimensions to fit viewport borderless
  useEffect(() => {
    const handleResize = () => {
      if (typeof window !== 'undefined') {
        setStageSize({
          width: window.innerWidth,
          height: window.innerHeight,
        });
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update spotlight overlay coordinates in CSS
  const handleMouseMoveSpotlight = (e: React.MouseEvent) => {
    if (containerRef.current) {
      containerRef.current.style.setProperty('--focus-x', `${e.clientX}px`);
      containerRef.current.style.setProperty('--focus-y', `${e.clientY}px`);
    }
  };

  // ── Track AI drawing and play chalk sounds ──
  const lastActiveRef = useRef<boolean>(false);
  const lastStepIndexRef = useRef<number>(-1);

  useEffect(() => {
    if (mode !== 'classroom' || !lesson || !isPlaying) {
      chalkAudio.stopScratch();
      lastActiveRef.current = false;
      return;
    }

    const currentStep = lesson.content.timeline[currentStepIndex];
    if (!currentStep) {
      chalkAudio.stopScratch();
      lastActiveRef.current = false;
      return;
    }

    // Play a tap sound when transitioning to a new step
    if (currentStepIndex !== lastStepIndexRef.current) {
      chalkAudio.chalkTap();
      lastStepIndexRef.current = currentStepIndex;
    }

    const stepLocalTime = currentTime - currentStep.startTime;

    const isDrawingActive = currentStep.visuals.some(action => {
      const delay = action.delay || 0;
      const duration = action.duration;
      const isDrawType = action.type === 'draw_line' || action.type === 'write_text' || action.type === 'geometry';
      return isDrawType && stepLocalTime >= delay && stepLocalTime <= delay + duration;
    });

    if (isDrawingActive) {
      if (!lastActiveRef.current) {
        chalkAudio.startScratch();
        lastActiveRef.current = true;
      }
      const pressureModulation = 15 + Math.sin(stepLocalTime * 12) * 6;
      chalkAudio.updateScratch(pressureModulation);
    } else {
      if (lastActiveRef.current) {
        chalkAudio.stopScratch();
        lastActiveRef.current = false;
      }
    }
  }, [lesson, isPlaying, currentStepIndex, currentTime, mode]);

  // Sync Camera movements from timeline steps
  useEffect(() => {
    if (mode === 'classroom' && lesson) {
      const currentStep = lesson.content.timeline[currentStepIndex];
      if (currentStep?.cameraWork) {
        const work = currentStep.cameraWork;
        const targetX = Array.isArray(work.target) ? -work.target[0] * (work.zoom || 1) + stageSize.width / 2 : 0;
        const targetY = Array.isArray(work.target) ? -work.target[1] * (work.zoom || 1) + stageSize.height / 2 : 0;
        setCamera({
          x: targetX,
          y: targetY,
          zoom: work.zoom || 1
        });
      } else {
        setCamera({ x: 0, y: 0, zoom: 1 });
      }
    }
  }, [lesson, currentStepIndex, stageSize, mode, setCamera]);

  // ── Drawing coordinate calculations for sandbox mode ──
  const getStageRelativePointer = (e: any) => {
    const stage = e.target.getStage();
    const pointerPos = stage.getPointerPosition();
    if (!pointerPos) return null;

    // Undo translation and scaling of Konva Group camera
    const localX = (pointerPos.x - camera.x) / camera.zoom;
    const localY = (pointerPos.y - camera.y) / camera.zoom;
    return { x: localX, y: localY };
  };

  const handlePointerDown = (e: any) => {
    if (mode !== 'sandbox') return;
    const pt = getStageRelativePointer(e);
    if (!pt) return;

    setLastPoint(pt);
    setLastTime(performance.now());

    if (eraserActive) {
      chalkAudio.startErase();
      eraseAtPoint(pt.x, pt.y);
    } else {
      chalkAudio.chalkTap();
      chalkAudio.startScratch();
      setActiveLine([pt.x, pt.y]);
      wearDownChalk(selectedChalk, 0.5);
    }
  };

  const handlePointerMove = (e: any) => {
    if (mode !== 'sandbox' || (!activeLine && !eraserActive) || !lastPoint) return;
    const pt = getStageRelativePointer(e);
    if (!pt) return;

    // Calculate drawing velocity for dynamic sound synthesis modulation
    const now = performance.now();
    const dt = Math.max((now - lastTime) / 1000, 0.001);
    const dx = pt.x - lastPoint.x;
    const dy = pt.y - lastPoint.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const velocity = dist / dt; // pixels per second

    setLastPoint(pt);
    setLastTime(now);

    if (eraserActive) {
      chalkAudio.updateErase(Math.min(velocity / 80, 25));
      eraseAtPoint(pt.x, pt.y);
      setEraserDust(Math.min(100, eraserDust + 0.12));
    } else if (activeLine) {
      chalkAudio.updateScratch(Math.min(velocity / 65, 30));
      const newPath = [...activeLine, pt.x, pt.y];
      setActiveLine(newPath);
      wearDownChalk(selectedChalk, dist * 0.015);
    }
  };

  const handlePointerUp = () => {
    if (mode !== 'sandbox') return;
    chalkAudio.stopScratch();
    chalkAudio.stopErase();

    if (activeLine && activeLine.length >= 4) {
      addSandboxLine({
        points: activeLine,
        color: chalkColors[selectedChalk],
        thickness: 3
      });
    }
    setActiveLine(null);
    setLastPoint(null);
  };

  const eraseAtPoint = (x: number, y: number) => {
    const eraseRadius = 25;
    const remainingLines = sandboxLines.filter(line => {
      // Check if any point in the path is within the erase radius
      for (let i = 0; i < line.points.length; i += 2) {
        const lx = line.points[i];
        const ly = line.points[i + 1];
        const dist = Math.sqrt((lx - x) ** 2 + (ly - y) ** 2);
        if (dist < eraseRadius) {
          return false; // delete complete line on collision
        }
      }
      return true;
    });

    if (remainingLines.length !== sandboxLines.length) {
      setSandboxLines(remainingLines);
    }
  };

  // Cursor CSS logic helper
  const getCursorClass = () => {
    if (mode === 'classroom') return '';
    if (eraserActive) return 'cursor-eraser';
    return `cursor-chalk-${selectedChalk}`;
  };

  // Theme styling overrides
  const slateTheme = {
    green: {
      surface: 'linear-gradient(145deg, hsl(145, 15%, 22%) 0%, hsl(145, 12%, 16%) 50%, hsl(145, 15%, 12%) 100%)',
      frame: 'hsl(145, 18%, 18%)',
    },
    blackboard: {
      surface: 'linear-gradient(145deg, hsl(210, 16%, 9%) 0%, hsl(210, 12%, 7%) 50%, hsl(210, 16%, 4%) 100%)',
      frame: 'hsl(210, 20%, 6%)',
    }
  };
  const theme = slateTheme[boardTheme];

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMoveSpotlight}
      className={`absolute inset-0 w-screen h-screen overflow-hidden ${getCursorClass()}`}
      style={{
        background: theme.surface,
        transition: 'background 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      {/* ── Visual Blackboard Frame boundary borders ── */}
      <div className="absolute inset-0 border-[16px] pointer-events-none z-30"
        style={{
          borderImage: `linear-gradient(135deg, var(--wood-highlight), var(--wood-walnut) 40%, hsl(25, 25%, 8%) 90%) 16`,
          boxShadow: 'inset 0 0 35px rgba(0,0,0,0.85), 0 10px 40px rgba(0,0,0,0.9)'
        }}
      />

      {/* Felt background texture layer */}
      <div className="absolute inset-0 pointer-events-none z-0 opacity-40 mix-blend-overlay"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.06) 2px, rgba(0,0,0,0.06) 4px)'
        }}
      />

      {/* Atmospheric Overlays */}
      <div className="absolute inset-0 pointer-events-none z-10 light-ambient" />
      <div className="absolute inset-0 pointer-events-none z-10 light-spotlight" />
      <div className="absolute inset-0 pointer-events-none z-10 light-vignette" />

      {/* ── React Konva Interactive Stage ── */}
      <Stage
        width={stageSize.width}
        height={stageSize.height}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        className="absolute inset-0 z-0"
      >
        <Layer>
          <Group x={camera.x} y={camera.y} scaleX={camera.zoom} scaleY={camera.zoom}>
            
            {/* Classroom AI Visual Actions */}
            {mode === 'classroom' && lesson && (
              <Group>
                {lesson.content.timeline[currentStepIndex]?.visuals.map(action => (
                  <ActionRenderer
                    key={action.id}
                    action={action}
                    localTime={currentTime - (lesson.content.timeline[currentStepIndex]?.startTime || 0)}
                  />
                ))}
              </Group>
            )}

            {/* Hand-drawn custom sandbox lines */}
            {sandboxLines.map((line, idx) => (
              <Group key={`sandbox-${idx}`}>
                <Line
                  points={line.points}
                  stroke={line.color}
                  strokeWidth={5}
                  lineCap="round"
                  lineJoin="round"
                  tension={0.25}
                  opacity={0.35}
                  shadowColor={line.color}
                  shadowBlur={7}
                  shadowOpacity={0.65}
                />
                <Line
                  points={line.points}
                  stroke={line.color}
                  strokeWidth={3}
                  lineCap="round"
                  lineJoin="round"
                  tension={0.25}
                  opacity={0.92}
                />
              </Group>
            ))}

            {/* Active Drawing Pointer Path */}
            {activeLine && (
              <Group>
                <Line
                  points={activeLine}
                  stroke={chalkColors[selectedChalk]}
                  strokeWidth={5}
                  lineCap="round"
                  lineJoin="round"
                  tension={0.25}
                  opacity={0.38}
                  shadowColor={chalkColors[selectedChalk]}
                  shadowBlur={7}
                  shadowOpacity={0.6}
                />
                <Line
                  points={activeLine}
                  stroke={chalkColors[selectedChalk]}
                  strokeWidth={3}
                  lineCap="round"
                  lineJoin="round"
                  tension={0.25}
                  opacity={0.95}
                />
              </Group>
            )}
          </Group>

          {/* Fallback Board Overlay Message */}
          {!lesson && !isThinking && mode === 'classroom' && (
            <KonvaText
              text="What shall we learn today?"
              x={stageSize.width / 2}
              y={stageSize.height / 2 - 20}
              fontSize={28}
              fill="#e8e4db"
              opacity={0.12}
              align="center"
              offsetX={160}
              fontFamily="Space Grotesk, sans-serif"
              letterSpacing={1.2}
            />
          )}

          {isThinking && (
            <Group>
              <Rect
                x={0}
                y={0}
                width={stageSize.width}
                height={stageSize.height}
                fill="rgba(0,0,0,0.3)"
              />
              <KonvaText
                text="▸ Preparing premium visual timeline..."
                x={stageSize.width / 2}
                y={stageSize.height / 2 - 12}
                fontSize={22}
                fill="#72d9b0"
                opacity={0.65}
                align="center"
                offsetX={190}
                fontFamily="Space Grotesk, sans-serif"
                letterSpacing={1.5}
              />
            </Group>
          )}
        </Layer>
      </Stage>

    </div>
  );
};
