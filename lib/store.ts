import { create } from 'zustand';
import { Lesson } from './schema';

export interface SandboxLine {
  points: number[];
  color: string;
  thickness: number;
}

interface ChalkState {
  // Existing classroom properties
  lesson: Lesson | null;
  currentStepIndex: number;
  isPlaying: boolean;
  isThinking: boolean;
  currentTime: number;
  playbackSpeed: number;
  audioEnabled: boolean;
  canvasScale: number;
  narrationVisible: boolean;
  boardTheme: 'green' | 'blackboard';

  // New expanded properties
  mode: 'classroom' | 'sandbox';
  selectedChalk: 'white' | 'cyan' | 'yellow' | 'pink';
  eraserActive: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  maxTimeReached: number;
  sandboxLines: SandboxLine[];
  sandboxUndoStack: SandboxLine[][];
  sandboxRedoStack: SandboxLine[][];
  camera: { x: number; y: number; zoom: number };
  chalkLengths: Record<string, number>;
  eraserDust: number;
  currentSpokenCharIndex: number;
  wearDownChalk: (color: string, amount: number) => void;
  setEraserDust: (dust: number) => void;
  setCurrentSpokenCharIndex: (charIndex: number) => void;

  // Existing classroom actions
  setLesson: (lesson: Lesson | null) => void;
  setThinking: (thinking: boolean) => void;
  play: () => void;
  pause: () => void;
  reset: () => void;
  updateTime: (delta: number) => void;
  setCurrentTime: (time: number) => void;
  setPlaybackSpeed: (speed: number) => void;
  setCanvasScale: (scale: number) => void;
  setAudioEnabled: (enabled: boolean) => void;
  setNarrationVisible: (visible: boolean) => void;
  setBoardTheme: (theme: 'green' | 'blackboard') => void;

  // New expanded actions
  setMode: (mode: 'classroom' | 'sandbox') => void;
  setSelectedChalk: (chalk: 'white' | 'cyan' | 'yellow' | 'pink') => void;
  setEraserActive: (active: boolean) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setSoundVolume: (volume: number) => void;
  setMaxTimeReached: (time: number) => void;
  addSandboxLine: (line: SandboxLine) => void;
  setSandboxLines: (lines: SandboxLine[]) => void;
  undo: () => void;
  redo: () => void;
  clearSandbox: () => void;
  setCamera: (camera: { x: number; y: number; zoom: number }) => void;
}

export const useChalkStore = create<ChalkState>((set) => ({
  lesson: null,
  currentStepIndex: 0,
  isPlaying: false,
  isThinking: false,
  currentTime: 0,
  playbackSpeed: 1.0,
  audioEnabled: true,
  canvasScale: 1.0,
  narrationVisible: true,
  boardTheme: 'green',

  mode: 'classroom',
  selectedChalk: 'white',
  eraserActive: false,
  soundEnabled: true,
  soundVolume: 0.6,
  maxTimeReached: 0,
  sandboxLines: [],
  sandboxUndoStack: [],
  sandboxRedoStack: [],
  camera: { x: 0, y: 0, zoom: 1 },
  chalkLengths: { white: 80, cyan: 80, yellow: 80, pink: 80 },
  eraserDust: 15,
  currentSpokenCharIndex: 0,

  setLesson: (lesson) => set({ 
    lesson, 
    currentStepIndex: 0, 
    currentTime: 0, 
    maxTimeReached: 0,
    isPlaying: !!lesson, 
    isThinking: false,
    currentSpokenCharIndex: 0
  }),

  setThinking: (isThinking) => set({ isThinking }),
  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),
  reset: () => set({ currentTime: 0, currentStepIndex: 0, isPlaying: false, currentSpokenCharIndex: 0 }),

  updateTime: (delta) => set((state) => {
    if (!state.isPlaying) return state;
    const newTime = state.currentTime + delta * state.playbackSpeed;
    const maxTime = Math.max(state.maxTimeReached, newTime);
    
    if (state.lesson) {
      if (newTime >= state.lesson.meta.totalDuration) {
        return { 
          currentTime: state.lesson.meta.totalDuration, 
          isPlaying: false,
          maxTimeReached: Math.max(state.maxTimeReached, state.lesson.meta.totalDuration)
        };
      }

      // Perform a search to find the correct active step index for the new time
      let targetIndex = 0;
      const timeline = state.lesson.content.timeline;
      for (let i = timeline.length - 1; i >= 0; i--) {
        if (newTime >= timeline[i].startTime) {
          targetIndex = i;
          break;
        }
      }

      const indexChanged = targetIndex !== state.currentStepIndex;
      return {
        currentTime: newTime,
        currentStepIndex: targetIndex,
        maxTimeReached: maxTime,
        ...(indexChanged ? { currentSpokenCharIndex: 0 } : {})
      };
    }
    return { currentTime: newTime, maxTimeReached: maxTime };
  }),

  setCurrentTime: (time) => set((state) => {
    let targetTime = time;
    if (state.mode === 'classroom' && state.lesson) {
      targetTime = Math.min(time, state.maxTimeReached);
    }
    
    let stepIndex = 0;
    if (state.lesson) {
      const timeline = state.lesson.content.timeline;
      for (let i = timeline.length - 1; i >= 0; i--) {
        if (targetTime >= timeline[i].startTime) {
          stepIndex = i;
          break;
        }
      }
    }

    return { currentTime: targetTime, currentStepIndex: stepIndex, currentSpokenCharIndex: 0 };
  }),

  setPlaybackSpeed: (playbackSpeed) => set({ playbackSpeed }),
  setCanvasScale: (canvasScale) => set({ canvasScale }),
  setAudioEnabled: (audioEnabled) => set({ audioEnabled }),
  setNarrationVisible: (narrationVisible) => set({ narrationVisible }),
  setBoardTheme: (boardTheme) => set({ boardTheme }),
  wearDownChalk: (color, amount) => set((state) => ({
    chalkLengths: {
      ...state.chalkLengths,
      [color]: Math.max(18, state.chalkLengths[color] - amount)
    }
  })),
  setEraserDust: (eraserDust) => set({ eraserDust }),
  setCurrentSpokenCharIndex: (currentSpokenCharIndex) => set({ currentSpokenCharIndex }),

  setMode: (mode) => set({ mode }),
  setSelectedChalk: (selectedChalk) => set({ selectedChalk, eraserActive: false }),
  setEraserActive: (eraserActive) => set({ eraserActive }),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  setSoundVolume: (soundVolume) => set({ soundVolume }),
  setMaxTimeReached: (maxTimeReached) => set({ maxTimeReached }),

  addSandboxLine: (line) => set((state) => {
    const newLines = [...state.sandboxLines, line];
    const newUndo = [...state.sandboxUndoStack, state.sandboxLines];
    return {
      sandboxLines: newLines,
      sandboxUndoStack: newUndo,
      sandboxRedoStack: [],
    };
  }),

  setSandboxLines: (sandboxLines) => set((state) => {
    const newUndo = [...state.sandboxUndoStack, state.sandboxLines];
    return {
      sandboxLines,
      sandboxUndoStack: newUndo,
      sandboxRedoStack: [],
    };
  }),

  undo: () => set((state) => {
    if (state.sandboxUndoStack.length === 0) return state;
    const previous = state.sandboxUndoStack[state.sandboxUndoStack.length - 1];
    const newUndo = state.sandboxUndoStack.slice(0, -1);
    const newRedo = [...state.sandboxRedoStack, state.sandboxLines];
    return {
      sandboxLines: previous,
      sandboxUndoStack: newUndo,
      sandboxRedoStack: newRedo,
    };
  }),

  redo: () => set((state) => {
    if (state.sandboxRedoStack.length === 0) return state;
    const next = state.sandboxRedoStack[state.sandboxRedoStack.length - 1];
    const newRedo = state.sandboxRedoStack.slice(0, -1);
    const newUndo = [...state.sandboxUndoStack, state.sandboxLines];
    return {
      sandboxLines: next,
      sandboxUndoStack: newUndo,
      sandboxRedoStack: newRedo,
    };
  }),

  clearSandbox: () => set((state) => {
    if (state.sandboxLines.length === 0) return state;
    const newUndo = [...state.sandboxUndoStack, state.sandboxLines];
    return {
      sandboxLines: [],
      sandboxUndoStack: newUndo,
      sandboxRedoStack: [],
    };
  }),

  setCamera: (camera) => set({ camera }),
}));
