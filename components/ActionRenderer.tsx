'use client';

import React from 'react';
import { Line, Rect, Text as KonvaText, Circle, Group } from 'react-konva';
import { VisualAction } from '@/lib/schema';
import { useChalkStore } from '@/lib/store';

interface ActionRendererProps {
  action: VisualAction;
  localTime: number;
}

export const ActionRenderer: React.FC<ActionRendererProps> = ({ action, localTime }) => {
  const { type, points, duration, delay = 0, appearance, text, position, shape, params } = action;
  const elapsed = Math.max(0, localTime - delay);
  const progress = Math.min(1, elapsed / duration);

  if (elapsed <= 0) return null;

  const color = appearance?.color || '#F5F5F5';
  const strokeWidth = appearance?.thickness || 3;
  const opacity = appearance?.opacity || 0.9;
  const strokeType = appearance?.strokeType || 'solid';

  const getDashPattern = (type: string, size: number) => {
    if (type === 'dashed') return [size * 3, size * 2];
    if (type === 'dotted') return [size * 0.5, size * 3];
    return undefined;
  };

  switch (type) {
    case 'draw_line':
      if (!points || points.length < 2) return null;
      
      const totalSegments = points.length - 1;
      const currentSegmentCount = Math.floor(progress * totalSegments);
      const segmentProgress = (progress * totalSegments) % 1;
      
      const visiblePoints = points.slice(0, currentSegmentCount + 1);
      
      if (currentSegmentCount < totalSegments) {
        const p1 = points[currentSegmentCount];
        const p2 = points[currentSegmentCount + 1];
        const interpolatedPoint: [number, number] = [
          p1[0] + (p2[0] - p1[0]) * segmentProgress,
          p1[1] + (p2[1] - p1[1]) * segmentProgress
        ];
        visiblePoints.push(interpolatedPoint);
      }
      
      const dash = getDashPattern(strokeType, strokeWidth);
      
      // Track screen coordinate of current drawing tip for particle generation
      const currentTip = visiblePoints[visiblePoints.length - 1];
      if (currentTip && typeof window !== 'undefined' && progress > 0 && progress < 1) {
        const state = useChalkStore.getState();
        const camera = state.camera;
        const screenX = currentTip[0] * camera.zoom + camera.x;
        const screenY = currentTip[1] * camera.zoom + camera.y;
        (window as any).__chalkActiveDrawPoint = {
          x: screenX,
          y: screenY,
          color: color
        };
      }
      
      return (
        <Group>
          {/* Layer 1: Wide feathered outer glow */}
          <Line
            points={visiblePoints.flat()}
            stroke={color}
            strokeWidth={strokeWidth + 2.5}
            lineCap="round"
            lineJoin="round"
            tension={0.25}
            opacity={opacity * 0.35}
            shadowColor={color}
            shadowBlur={8}
            shadowOpacity={0.6}
            dash={dash}
          />
          {/* Layer 2: Core chalk pigment */}
          <Line
            points={visiblePoints.flat()}
            stroke={color}
            strokeWidth={strokeWidth}
            lineCap="round"
            lineJoin="round"
            tension={0.25}
            opacity={opacity * 0.95}
            dash={dash}
          />
        </Group>
      );

    case 'write_text':
      if (!text || !position) return null;
      const fontSize = params?.fontSize || 32;
      
      const strokeLength = text.length * fontSize * 2.5; 
      const drawProgress = Math.min(1, progress / 0.85);
      const fillProgress = progress > 0.85 ? (progress - 0.85) / 0.15 : 0;

      return (
        <Group x={position[0]} y={position[1]}>
          {/* Layer 1: Textured Outer Glow Outline */}
          <KonvaText
            text={text}
            fontSize={fontSize}
            fontFamily="'Caveat', cursive"
            stroke={color}
            strokeWidth={1.8}
            fill="transparent"
            dash={[strokeLength, strokeLength]}
            dashOffset={strokeLength * (1 - drawProgress)}
            opacity={0.5}
            shadowColor={color}
            shadowBlur={6}
            shadowOpacity={0.5}
          />
          {/* Layer 2: Core Pigment Outline */}
          <KonvaText
            text={text}
            fontSize={fontSize}
            fontFamily="'Caveat', cursive"
            stroke={color}
            strokeWidth={1.2}
            fill="transparent"
            dash={[strokeLength, strokeLength]}
            dashOffset={strokeLength * (1 - drawProgress)}
            opacity={0.9}
          />
          {/* Layer 3: Textured Fill slowly appearing */}
          <KonvaText
            text={text}
            fontSize={fontSize}
            fontFamily="'Caveat', cursive"
            fill={color}
            opacity={fillProgress * opacity}
            shadowColor={color}
            shadowBlur={3}
            shadowOpacity={0.3}
          />
        </Group>
      );

    case 'geometry':
      if (shape === 'rect' && params) {
        const w = params.width;
        const h = params.height;
        const perimeter = 2 * w + 2 * h;
        const dashRect = getDashPattern(strokeType, strokeWidth);
        return (
          <Group>
            {/* Outer glow layer */}
            <Rect
              x={params.center[0] - w / 2}
              y={params.center[1] - h / 2}
              width={w}
              height={h}
              stroke={color}
              strokeWidth={strokeWidth + 2.5}
              dash={dashRect || [perimeter, perimeter]}
              dashOffset={dashRect ? undefined : perimeter * (1 - progress)}
              lineCap="round"
              lineJoin="round"
              opacity={opacity * 0.35}
              shadowColor={color}
              shadowBlur={8}
              shadowOpacity={0.6}
            />
            {/* Core layer */}
            <Rect
              x={params.center[0] - w / 2}
              y={params.center[1] - h / 2}
              width={w}
              height={h}
              stroke={color}
              strokeWidth={strokeWidth}
              dash={dashRect || [perimeter, perimeter]}
              dashOffset={dashRect ? undefined : perimeter * (1 - progress)}
              lineCap="round"
              lineJoin="round"
              opacity={opacity * 0.95}
            />
          </Group>
        );
      }
      if (shape === 'circle' && params) {
        const r = params.radius;
        const perimeter = 2 * Math.PI * r;
        const dashCircle = getDashPattern(strokeType, strokeWidth);
        return (
          <Group>
            {/* Outer glow layer */}
            <Circle
              x={params.center[0]}
              y={params.center[1]}
              radius={r}
              stroke={color}
              strokeWidth={strokeWidth + 2.5}
              dash={dashCircle || [perimeter, perimeter]}
              dashOffset={dashCircle ? undefined : perimeter * (1 - progress)}
              rotation={-90}
              lineCap="round"
              opacity={opacity * 0.35}
              shadowColor={color}
              shadowBlur={8}
              shadowOpacity={0.6}
            />
            {/* Core layer */}
            <Circle
              x={params.center[0]}
              y={params.center[1]}
              radius={r}
              stroke={color}
              strokeWidth={strokeWidth}
              dash={dashCircle || [perimeter, perimeter]}
              dashOffset={dashCircle ? undefined : perimeter * (1 - progress)}
              rotation={-90}
              lineCap="round"
              opacity={opacity * 0.95}
            />
          </Group>
        );
      }
      return null;

    default:
      return null;
  }
};
