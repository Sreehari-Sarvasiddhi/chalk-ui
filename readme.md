# Chalk UI Requirements — Full Technical Specification

## 🎯 Product Goal

Chalk is an AI-powered learning platform that recreates the experience of a teacher explaining concepts on a blackboard.

The UI must feel like:
- A real teacher writing on a board
- Calm, focused, and minimal
- Highly smooth and polished (industry-standard UX)

This is NOT a dashboard or chat app.

---

## 🧱 Tech Stack (Required)

Use the following stack strictly:

- Next.js (App Router)
- React (Functional Components)
- TypeScript
- TailwindCSS
- Zustand (state management)
- Konva.js (canvas rendering)
- Framer Motion (animations)

---

## 1. Overview

Chalk is a visual learning interface that simulates a teacher explaining concepts on a blackboard using synchronized drawing and narration.

The UI is responsible for:
- Rendering lessons from structured JSON
- Animating drawings in real time
- Synchronizing narration with visuals
- Providing smooth playback controls
- Maintaining a calm, focused, distraction-free experience

---

## 🖤 Visual Design

### Color Scheme
- Background color: #1E2A23 (chalkboard green)
- Chalk color: #F5F5F5 (off-white)
- Add subtle texture (optional)

### Chalk Feel
Simulate real chalk:
- Slight stroke randomness
- Imperfect lines
- Soft opacity variation

---

## 🧩 Core Components

Create modular components:
- AppLayout
- TopBar
- BlackboardContainer
- CanvasRenderer
- StrokeLayer
- TextLayer
- HighlightLayer
- ThinkingOverlay
- AskInput

---

# 2. Core UX States

## 2.1 Idle State
- Full blackboard visible
- Input bar active
- Suggested prompts shown
- No overlays

---

## 2.2 Thinking State
Triggered after user submits a topic.

Behavior:
- Input disabled
- Chalk dust particle animation appears
- Display message: "Preparing your lesson..."
- Optional rotating micro-messages:
  - "Drawing diagrams..."
  - "Planning explanation..."

---

## 2.3 Playing State
- Lesson starts automatically after load
- Input bar minimizes
- Playback controls appear
- Canvas becomes interactive for viewing only

---

## 2.4 Completed State
- Replay button shown
- Input re-enabled
- Optional subtle idle animation

---

# 3. Lesson Playback Model

## 3.1 Timeline Execution

- Lessons are **timeline-driven**
- Each step contains:
  - `start_time`
  - `voice`
  - `actions[]`

- Each action contains:
  - `duration`

---

## 3.2 Execution Rules

- Steps are **sequential by default**
- Steps MAY overlap if `start_time` overlaps
- Actions within a step:
  - Run in parallel by default
  - Can be sequenced using `delay`

---

## 3.3 Action Delay

Each action may include:


delay: number (seconds)


Execution:


actual_start_time = step.start_time + delay


---

## 3.4 Timing Source

Priority:

1. Audio (if enabled)
2. Internal animation clock (fallback)

---

# 4. Voice & Audio Behavior

## 4.1 Modes

### MVP
- Browser-based Text-to-Speech (TTS)

### Future
- Pre-recorded audio files

---

## 4.2 Playback Rules

- Voice auto-plays at step start
- Syncs with timeline
- Respects pause/resume
- Playback speed affects both audio and animation

---

## 4.3 Subtitles (Required)

- Display captions for each step
- Highlight current sentence
- Ensure readability and accessibility

---

## 4.4 Controls

- Play / Pause
- Replay
- Speed control (1x, 1.5x)
- Mute / Unmute

---

# 5. Canvas Rendering & Responsiveness

## 5.1 Base Dimensions


width: 1200
height: 800


---

## 5.2 Scaling Rules

- Maintain fixed aspect ratio
- Scale to fit screen width
- Letterbox vertically if needed
- Center canvas

---

## 5.3 Mobile Behavior

- Canvas scales proportionally
- Controls collapse to minimal UI
- Input remains accessible
- Avoid overflow or scroll glitches

---

## 5.4 Coordinate System

- All coordinates use 1200×800 base
- Renderer scales all positions proportionally

---

# 6. Bottom Input Bar Behavior

## 6.1 Submission Flow

On submit:

1. Disable input
2. Enter Thinking State
3. Call API:


GET /api/lesson?topic={topic}


---

## 6.2 Success Behavior

- Load lesson JSON
- Reset canvas
- Start playback automatically

---

## 6.3 Retry Behavior

- Show error UI
- Provide retry button

---

## 6.4 New Topic

- Clears previous lesson
- Triggers smooth board wipe animation
- Loads new lesson

---

# 7. Error & Empty States

## 7.1 No Lesson Loaded

- Show idle UI
- Display suggestions

---

## 7.2 Loading State

- Chalk dust animation
- Loading message

---

## 7.3 Error State

Display:

- "Something went wrong"
- Retry button
- Return to input option

---

## 7.4 Invalid Lesson JSON

- Fail gracefully
- Do not crash renderer
- Show fallback UI

---

# 8. Lesson Schema Requirements

## 8.1 Supported Action Types


draw_line
write_text
highlight_line
highlight_right_angle
underline
circle_highlight


---

## 8.2 Action Structure

Required:


type
duration

Optional:

from
to
position
text
center
radius
delay
style
---

## 8.3 Style Object
style:
strokeWidth: number
roughness: number (0–1)
opacity: number (0–1)
chalkNoise: number (0–1)
color: string
---

# 9. Animation Behavior

## 9.1 Stroke Rendering

- Progressive drawing
- Interpolated movement
- Slight randomness

---

## 9.2 Text Rendering

Modes:

1. Stroke-by-stroke (preferred)
2. Fade-in (fallback)

---

## 9.3 Imperfection Rules

- Position jitter: ±0.5px to ±1px
- Opacity variation: ±10%
- Must remain readable

---

## 9.4 Chalk Cursor

- Small moving dot during drawing
- Slight delays between strokes

---

# 10. Particle System (Thinking State)

## 10.1 Behavior

- Floating chalk dust
- Slow upward drift
- Fade-out effect

---

## 10.2 Constraints

- Max particles: 40–80
- Lifetime: 2–5 seconds
- Opacity range: 0.2–0.6

---

# 11. State Management (Zustand)

## 11.1 Global Store

Create a global store with:

**State:**
```
lesson: Lesson | null
currentTime: number
isPlaying: boolean
isThinking: boolean
speed: number (default: 1)
audioEnabled: boolean
```

**Actions:**
```
setLesson(lesson: Lesson)
play()
pause()
reset()
setSpeed(speed: number)
setThinking(isThinking: boolean)
```

---

# 12. Performance Requirements

- Use requestAnimationFrame
- Avoid React re-renders per frame
- Cache completed strokes
- Use refs for animation loops
- Batch updates

---

# 13. Canvas Architecture

## 13.1 Layered Canvas (Konva.js)

**Layers:**
- BackgroundLayer
- StrokeLayer
- TextLayer
- HighlightLayer
- ParticleLayer (for chalk dust)

**Base Dimensions:**
- width: 1200
- height: 800

**Scale responsively based on window size.**

---

# 14. Final Principle

The UI must feel like:

"A real teacher writing on a chalkboard."

If something feels overly digital, artificial, or distracting:
→ simplify or remove it.