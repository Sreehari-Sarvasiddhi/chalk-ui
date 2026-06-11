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
  const [fontsLoaded, setFontsLoaded] = useState(false);
  
  // Interactive Active Recall Challenge states
  const [challengeActive, setChallengeActive] = useState(false);
  const [challengeSolved, setChallengeSolved] = useState(false);
  const [challengePrompt, setChallengePrompt] = useState('');
  const [challengeGuidePoints, setChallengeGuidePoints] = useState<number[] | null>(null);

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

  // Monitor font downloading to ensure cursive blackboard texts redraw instantly once loaded
  useEffect(() => {
    if (typeof window !== 'undefined' && 'fonts' in document) {
      document.fonts.load('1em Caveat').then(() => {
        setFontsLoaded(true);
      });
    }
  }, []);

  // Trigger Dijkstra interactive challenge at step index 2 (solving step)
  useEffect(() => {
    if (mode === 'classroom' && lesson && lesson.meta && lesson.meta.topic.toLowerCase().includes('dijkstra')) {
      if (currentStepIndex === 2 && !challengeSolved && !challengeActive) {
        useChalkStore.getState().pause();
        setChallengeActive(true);
        setChallengePrompt('Trace the shortest path edge from Node A to Node C in Sandbox Mode to unlock the path calculation!');
        setChallengeGuidePoints([400, 280, 650, 380]);
      }
    }
  }, [currentStepIndex, lesson, mode, challengeSolved, challengeActive]);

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

  // Adjust Stage dimensions to fit viewport dynamically
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setStageSize({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };

    const observer = new ResizeObserver(() => {
      handleResize();
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    // Trigger initial calculation
    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
    };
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

  const baseW = 1600;
  const baseH = 800;
  const scaleX = stageSize.width / baseW;
  const scaleY = stageSize.height / baseH;
  const responsiveScale = Math.min(scaleX, scaleY) || 1;

  // Sync Camera movements and apply compound scale-to-fit responsive zoom
  useEffect(() => {
    if (mode === 'classroom' && lesson) {
      const currentStep = lesson.content.timeline[currentStepIndex];
      if (currentStep?.cameraWork) {
        const work = currentStep.cameraWork;
        const compoundZoom = (work.zoom || 1) * responsiveScale;
        const targetX = Array.isArray(work.target) ? -work.target[0] * compoundZoom + stageSize.width / 2 : 0;
        const targetY = Array.isArray(work.target) ? -work.target[1] * compoundZoom + stageSize.height / 2 : 0;
        setCamera({
          x: targetX,
          y: targetY,
          zoom: compoundZoom
        });
      } else {
        setCamera({
          x: (stageSize.width - 1600 * responsiveScale) / 2,
          y: (stageSize.height - 800 * responsiveScale) / 2,
          zoom: responsiveScale
        });
      }
    } else if (mode === 'sandbox') {
      setCamera({
        x: (stageSize.width - 1600 * responsiveScale) / 2,
        y: (stageSize.height - 800 * responsiveScale) / 2,
        zoom: responsiveScale
      });
    }
  }, [lesson, currentStepIndex, stageSize, mode, responsiveScale, setCamera]);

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
      className={`absolute inset-0 w-full h-full overflow-hidden ${getCursorClass()}`}
      style={{
        background: theme.surface,
        transition: 'background 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        touchAction: 'none',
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
            {mode === 'classroom' && lesson && (() => {
              // 1. Scan backward from currentStepIndex to find the last step containing a wipe command
              let lastWipeStepIndex = 0;
              for (let i = currentStepIndex; i >= 0; i--) {
                const step = lesson.content.timeline[i];
                if (step && step.visuals.some(v => v.type === 'wipe' || v.id.includes('wipe'))) {
                  lastWipeStepIndex = i;
                  break;
                }
              }

              // 2. Render all visuals since that last wipe step index up to currentStepIndex
              const cumulativeElements: React.ReactNode[] = [];
              for (let i = lastWipeStepIndex; i <= currentStepIndex; i++) {
                const step = lesson.content.timeline[i];
                if (!step) continue;
                
                const isActiveStep = i === currentStepIndex;
                const stepLocalTime = isActiveStep 
                  ? currentTime - step.startTime 
                  : Infinity; // Preceding drawings are fully drawn

                step.visuals.forEach(action => {
                  // Don't render the wipe action itself as a physical chalk line
                  if (action.type === 'wipe' || action.id.includes('wipe')) return;
                  cumulativeElements.push(
                    <ActionRenderer
                      key={action.id}
                      action={action}
                      localTime={stepLocalTime}
                    />
                  );
                });
              }
              return <Group>{cumulativeElements}</Group>;
            })()}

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
            
            {/* Draw active recall guide points if sandbox challenge is active */}
            {challengeActive && challengeGuidePoints && (
              <Line
                points={challengeGuidePoints}
                stroke="#FF5C8A"
                strokeWidth={3}
                dash={[15, 10]}
                lineCap="round"
                opacity={0.35}
              />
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

      {/* 🧠 Interactive "Draw-to-Verify" Active Recall Recall Overlay */}
      {challengeActive && (
        <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-md p-5 rounded-2xl glass border shadow-2xl flex flex-col gap-3 animate-slide-up text-center animate-pulse-border"
          style={{ borderColor: challengeSolved ? '#72d9b0' : 'rgba(255,255,255,0.08)', background: 'rgba(12, 18, 15, 0.90)', backdropFilter: 'blur(16px)' }}
        >
          <div className="flex items-center justify-center gap-2">
            <span className="text-xl">{challengeSolved ? '🎉' : '🧠'}</span>
            <span className="text-xs font-mono uppercase tracking-widest text-[#72d9b0]">
              Active Recall Challenge
            </span>
          </div>
          <p className="text-[13px] text-white/80 font-medium px-2 leading-relaxed">
            {challengePrompt}
          </p>
          
          {!challengeSolved ? (
            <div className="flex gap-2 justify-center mt-1">
              {mode !== 'sandbox' ? (
                <button
                  onClick={() => {
                    useChalkStore.getState().setMode('sandbox');
                    useChalkStore.getState().setSelectedChalk('pink');
                  }}
                  className="px-4 py-2 rounded-xl bg-[var(--teal)] text-[#0d1f14] font-bold text-xs hover:scale-105 transition-all cursor-pointer shadow-lg shadow-[var(--teal-glow)]"
                >
                  ✍️ Enter Sandbox Draw Mode
                </button>
              ) : (
                <button
                  onClick={() => {
                    const state = useChalkStore.getState();
                    const lines = state.sandboxLines;
                    let foundMatch = false;
                    
                    if (lines.length > 0) {
                      // Validate if any drawn sandbox line spans close to A (400, 280) and C (650, 380)
                      foundMatch = lines.some(line => {
                        const pts = line.points;
                        if (pts.length < 4) return false;
                        const startX = pts[0];
                        const startY = pts[1];
                        const endX = pts[pts.length - 2];
                        const endY = pts[pts.length - 1];
                        
                        const startDistA = Math.sqrt((startX - 400)**2 + (startY - 280)**2);
                        const endDistC = Math.sqrt((endX - 650)**2 + (endY - 380)**2);
                        const startDistC = Math.sqrt((startX - 650)**2 + (startY - 380)**2);
                        const endDistA = Math.sqrt((endX - 400)**2 + (endY - 280)**2);
                        
                        return (startDistA < 50 && endDistC < 50) || (startDistC < 50 && endDistA < 50);
                      });
                    }
                    
                    if (foundMatch) {
                      setChallengeSolved(true);
                      chalkAudio.chalkTap();
                      setTimeout(() => {
                        useChalkStore.getState().setMode('classroom');
                        useChalkStore.getState().play();
                        setChallengeActive(false);
                      }, 2000);
                    } else {
                      alert('Trace the dotted guidelines linking Node A and Node C in Sandbox mode, then click verify!');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-pink-500 text-white font-bold text-xs hover:scale-105 transition-all cursor-pointer shadow-lg shadow-pink-500/25"
                >
                  🔍 Verify Drawing
                </button>
              )}
            </div>
          ) : (
            <div className="text-xs text-[#72d9b0] font-bold py-1 animate-pulse">
              ✓ Correct! Resuming timeline lecture...
            </div>
          )}
        </div>
      )}

    </div>
  );
};
