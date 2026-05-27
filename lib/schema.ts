/**
 * CHALK UI - FUTURISTIC LESSON SCHEMA (v1.0)
 */

export type Color = string;
export type Point = [number, number];

export interface ViewportMetadata {
  baseDimensions: { width: number; height: number };
  deviceHint: 'desktop' | 'mobile' | 'tablet';
}

export type ActionType = 
  | 'draw_line' 
  | 'write_text' 
  | 'geometry' 
  | 'vector' 
  | 'highlight' 
  | 'wipe'
  | 'erase_partial';

export interface VisualAction {
  id: string;
  type: ActionType;
  startTime?: number;
  duration: number;
  delay?: number;
  position?: Point;
  points?: Point[];
  text?: string;
  shape?: 'circle' | 'rect' | 'triangle';
  params?: Record<string, any>;
  targetId?: string;
  appearance?: {
    color?: Color;
    thickness?: number;
    opacity?: number;
    strokeType?: 'solid' | 'dashed' | 'dotted';
  };
  animation?: {
    type: 'trace' | 'fade' | 'grow' | 'drop_in' | 'orbit' | 'fly_out' | 'move_to';
    direction?: 'up' | 'down' | 'left' | 'right';
    origin?: Point;
    infinite?: boolean;
    easing?: string;
  };
}

export interface CameraInstruction {
  target?: string | Point;
  zoom?: number;
  duration: number;
  ease?: string;
}

export interface NarrationStep {
  text: string;
  audioHints?: {
    speed?: number;
    tone?: 'authoritative' | 'encouraging' | 'curious';
  };
  emphasisMarkers?: Array<{
    word: string;
    action: 'highlight' | 'vibrate' | 'pulse' | 'underline' | 'pointer';
    targetId: string;
  }>;
}

export interface LessonStep {
  stepId: string;
  startTime: number;
  narration: NarrationStep;
  visuals: VisualAction[];
  cameraWork?: CameraInstruction;
}

export interface Lesson {
  lessonId: string;
  meta: {
    topic: string;
    audience: string;
    totalDuration: number;
  };
  content: {
    viewport: ViewportMetadata;
    timeline: LessonStep[];
  };
}
