import { Lesson } from './schema';

export const STACK_QUEUE_LESSON: Lesson = {
  lessonId: "dsa-001",
  meta: {
    topic: "Stack vs. Queue Deep Dive",
    audience: "Interview Prep",
    totalDuration: 145.0 // ~2.5 minutes of fast-paced, continuous engagement
  },
  content: {
    viewport: {
      baseDimensions: { width: 1600, height: 520 },
      deviceHint: 'desktop'
    },
    timeline: [
      {
        stepId: "intro",
        startTime: 0,
        narration: {
          text: "Welcome! Today we're diving into two essential data structures: Stacks and Queues. We'll break down how they work, look at real-world examples, and map out their key differences."
        },
        visuals: [
          {
            id: "main_title",
            type: "write_text",
            text: "Data Structures: Stack & Queue",
            position: [400, 230],
            duration: 1.5,
            params: { fontSize: 56 },
            appearance: { color: "#e8b84b" }
          }
        ]
      },
      {
        stepId: "stack_def",
        startTime: 11,
        cameraWork: { target: [400, 260], zoom: 1.2, duration: 1.5 },
        narration: {
          text: "Let's start with the Stack. A Stack is a linear structure that strictly follows the Last-In, First-Out principle, or LIFO. Think of it as a container that is only open at the very top."
        },
        visuals: [
          {
            id: "wipe_intro",
            type: "geometry",
            shape: "rect",
            params: { width: 1600, height: 520, center: [800, 260] },
            duration: 0.1,
            appearance: { color: "transparent" } 
          },
          {
            id: "stack_title",
            type: "write_text",
            text: "1. The Stack (LIFO)",
            position: [200, 50],
            duration: 1.0,
            params: { fontSize: 48 },
            appearance: { color: "#72d9b0" }
          },
          {
            id: "stack_container_left",
            type: "draw_line",
            points: [[350, 150], [350, 400]],
            duration: 0.6,
            delay: 4.0,
            appearance: { color: "#F5F5F5", thickness: 4 }
          },
          {
            id: "stack_container_bottom",
            type: "draw_line",
            points: [[350, 400], [550, 400]],
            duration: 0.6,
            delay: 4.6,
            appearance: { color: "#F5F5F5", thickness: 4 }
          },
          {
            id: "stack_container_right",
            type: "draw_line",
            points: [[550, 400], [550, 150]],
            duration: 0.6,
            delay: 5.2,
            appearance: { color: "#F5F5F5", thickness: 4 }
          }
        ]
      },
      {
        stepId: "stack_components",
        startTime: 25,
        narration: {
          text: "You can do two main things: Push, to add an item to the top, and Pop, to remove that top item. You can only ever access the element sitting right on top."
        },
        visuals: [
          {
            id: "stack_push_text",
            type: "write_text",
            text: "PUSH ↓",
            position: [420, 100],
            duration: 0.8,
            params: { fontSize: 32 },
            appearance: { color: "#e8b84b" }
          },
          {
            id: "stack_item_1",
            type: "geometry",
            shape: "rect",
            params: { width: 180, height: 40, center: [450, 370] },
            duration: 0.5,
            delay: 1.5,
            appearance: { color: "#72d9b0", thickness: 3 }
          },
          {
            id: "stack_item_2",
            type: "geometry",
            shape: "rect",
            params: { width: 180, height: 40, center: [450, 320] },
            duration: 0.5,
            delay: 2.5,
            appearance: { color: "#72d9b0", thickness: 3 }
          },
          {
            id: "stack_pop_text",
            type: "write_text",
            text: "POP ↑",
            position: [250, 100],
            duration: 0.8,
            delay: 4.5,
            params: { fontSize: 32 },
            appearance: { color: "#e8b84b" }
          }
        ]
      },
      {
        stepId: "stack_real_life",
        startTime: 38,
        cameraWork: { target: [400, 260], zoom: 1.0, duration: 1.5 },
        narration: {
          text: "In the real world, this is exactly like a stack of plates. In software, it powers the 'undo' button in your text editor, and keeps track of your browser's back history."
        },
        visuals: [
          {
            id: "stack_examples",
            type: "write_text",
            text: "Real Life: Plates at a buffet",
            position: [150, 450],
            duration: 1.0,
            params: { fontSize: 28 },
            appearance: { color: "#F5F5F5" }
          },
          {
            id: "stack_sw",
            type: "write_text",
            text: "Software: Undo/Redo, Browser Back History",
            position: [150, 490],
            duration: 1.0,
            delay: 3.5,
            params: { fontSize: 28 },
            appearance: { color: "#F5F5F5" }
          }
        ]
      },
      {
        stepId: "queue_def",
        startTime: 51,
        cameraWork: { target: [1200, 260], zoom: 1.2, duration: 2.0 },
        narration: {
          text: "Now let's jump over to the Queue. A Queue follows the First-In, First-Out principle, or FIFO. Imagine a pipe where things go in one end and come out the other."
        },
        visuals: [
          {
            id: "queue_title",
            type: "write_text",
            text: "2. The Queue (FIFO)",
            position: [900, 50],
            duration: 1.0,
            params: { fontSize: 48 },
            appearance: { color: "#72d9b0" }
          },
          {
            id: "queue_pipe_top",
            type: "draw_line",
            points: [[950, 200], [1350, 200]],
            duration: 0.8,
            delay: 5.0,
            appearance: { color: "#F5F5F5", thickness: 4 }
          },
          {
            id: "queue_pipe_bottom",
            type: "draw_line",
            points: [[950, 320], [1350, 320]],
            duration: 0.8,
            delay: 5.8,
            appearance: { color: "#F5F5F5", thickness: 4 }
          }
        ]
      },
      {
        stepId: "queue_components",
        startTime: 66,
        narration: {
          text: "We 'Enqueue' to add an item to the rear, and 'Dequeue' to remove an item from the front. The first one in line is always the first one served."
        },
        visuals: [
          {
            id: "queue_enq_text",
            type: "write_text",
            text: "ENQUEUE →",
            position: [800, 240],
            duration: 0.8,
            params: { fontSize: 32 },
            appearance: { color: "#e8b84b" }
          },
          {
            id: "queue_item_1",
            type: "geometry",
            shape: "rect",
            params: { width: 60, height: 100, center: [1250, 260] },
            duration: 0.5,
            delay: 1.0,
            appearance: { color: "#72d9b0", thickness: 3 }
          },
          {
            id: "queue_item_2",
            type: "geometry",
            shape: "rect",
            params: { width: 60, height: 100, center: [1150, 260] },
            duration: 0.5,
            delay: 2.0,
            appearance: { color: "#72d9b0", thickness: 3 }
          },
          {
            id: "queue_deq_text",
            type: "write_text",
            text: "→ DEQUEUE",
            position: [1380, 240],
            duration: 0.8,
            delay: 4.0,
            params: { fontSize: 32 },
            appearance: { color: "#e8b84b" }
          }
        ]
      },
      {
        stepId: "queue_real_life",
        startTime: 79,
        cameraWork: { target: [1200, 260], zoom: 1.0, duration: 1.5 },
        narration: {
          text: "You see queues everywhere—like a line at a coffee shop. In software, queues handle background tasks, message streaming, and managing print jobs fairly."
        },
        visuals: [
          {
            id: "queue_examples",
            type: "write_text",
            text: "Real Life: Waiting line for coffee",
            position: [900, 450],
            duration: 1.0,
            params: { fontSize: 28 },
            appearance: { color: "#F5F5F5" }
          },
          {
            id: "queue_sw",
            type: "write_text",
            text: "Software: Task Scheduling, Printer Queue",
            position: [900, 490],
            duration: 1.0,
            delay: 3.5,
            params: { fontSize: 28 },
            appearance: { color: "#F5F5F5" }
          }
        ]
      },
      {
        stepId: "comparison_table_intro",
        startTime: 92,
        cameraWork: { target: [800, 260], zoom: 0.85, duration: 2.5 },
        narration: {
          text: "Alright, let's step back and summarize these concepts by building a clear comparison table."
        },
        visuals: [
          {
            id: "table_title",
            type: "write_text",
            text: "Key Differences",
            position: [600, 60],
            duration: 1.0,
            params: { fontSize: 42 },
            appearance: { color: "#F5F5F5" }
          }
        ]
      },
      {
        stepId: "comparison_table_draw",
        startTime: 98,
        narration: {
          text: "We will compare them based on their core principle, how you access data, and the primary operations."
        },
        visuals: [
          {
            id: "table_h_line_1",
            type: "draw_line",
            points: [[200, 180], [1400, 180]],
            duration: 0.8,
            appearance: { color: "#72d9b0", thickness: 3 }
          },
          {
            id: "table_h_line_2",
            type: "draw_line",
            points: [[200, 240], [1400, 240]],
            duration: 0.8,
            delay: 0.8,
            appearance: { color: "#72d9b0", thickness: 3 }
          },
          {
            id: "table_v_line_1",
            type: "draw_line",
            points: [[600, 120], [600, 500]],
            duration: 1.0,
            delay: 1.6,
            appearance: { color: "#72d9b0", thickness: 3 }
          },
          {
            id: "table_v_line_2",
            type: "draw_line",
            points: [[1000, 120], [1000, 500]],
            duration: 1.0,
            delay: 2.6,
            appearance: { color: "#72d9b0", thickness: 3 }
          },
          {
            id: "header_feature",
            type: "write_text",
            text: "Feature",
            position: [300, 130],
            duration: 0.5,
            delay: 3.6,
            params: { fontSize: 36 },
            appearance: { color: "#e8b84b" }
          },
          {
            id: "header_stack",
            type: "write_text",
            text: "STACK",
            position: [720, 130],
            duration: 0.5,
            delay: 4.1,
            params: { fontSize: 36 },
            appearance: { color: "#e8b84b" }
          },
          {
            id: "header_queue",
            type: "write_text",
            text: "QUEUE",
            position: [1120, 130],
            duration: 0.5,
            delay: 4.6,
            params: { fontSize: 36 },
            appearance: { color: "#e8b84b" }
          }
        ]
      },
      {
        stepId: "comparison_principle",
        startTime: 106,
        narration: {
          text: "First, the Principle. Stacks are LIFO, Last In First Out. Queues are FIFO, First In First Out."
        },
        visuals: [
          {
            id: "row1_feature",
            type: "write_text",
            text: "Principle",
            position: [250, 270],
            duration: 0.5,
            params: { fontSize: 32 },
            appearance: { color: "#F5F5F5" }
          },
          {
            id: "row1_stack",
            type: "write_text",
            text: "LIFO",
            position: [750, 270],
            duration: 0.5,
            delay: 2.0,
            params: { fontSize: 32 },
            appearance: { color: "#F5F5F5" }
          },
          {
            id: "row1_queue",
            type: "write_text",
            text: "FIFO",
            position: [1150, 270],
            duration: 0.5,
            delay: 4.5,
            params: { fontSize: 32 },
            appearance: { color: "#F5F5F5" }
          }
        ]
      },
      {
        stepId: "comparison_access",
        startTime: 114,
        narration: {
          text: "For Access Points, Stacks have exactly 1 open end. Queues have 2 open ends—one for entry, one for exit."
        },
        visuals: [
          {
            id: "row2_feature",
            type: "write_text",
            text: "Access Points",
            position: [250, 350],
            duration: 0.5,
            params: { fontSize: 32 },
            appearance: { color: "#F5F5F5" }
          },
          {
            id: "row2_stack",
            type: "write_text",
            text: "1 End (Top)",
            position: [700, 350],
            duration: 0.5,
            delay: 2.5,
            params: { fontSize: 32 },
            appearance: { color: "#F5F5F5" }
          },
          {
            id: "row2_queue",
            type: "write_text",
            text: "2 Ends (Front/Rear)",
            position: [1080, 350],
            duration: 0.5,
            delay: 5.5,
            params: { fontSize: 32 },
            appearance: { color: "#F5F5F5" }
          }
        ]
      },
      {
        stepId: "comparison_operations",
        startTime: 123,
        narration: {
          text: "Finally, Operations. You Push and Pop on a Stack, while you Enqueue and Dequeue on a Queue. And that's your crash course!"
        },
        visuals: [
          {
            id: "row3_feature",
            type: "write_text",
            text: "Operations",
            position: [250, 430],
            duration: 0.5,
            params: { fontSize: 32 },
            appearance: { color: "#F5F5F5" }
          },
          {
            id: "row3_stack",
            type: "write_text",
            text: "Push / Pop",
            position: [720, 430],
            duration: 0.5,
            delay: 2.0,
            params: { fontSize: 32 },
            appearance: { color: "#F5F5F5" }
          },
          {
            id: "row3_queue",
            type: "write_text",
            text: "Enqueue / Dequeue",
            position: [1080, 430],
            duration: 0.5,
            delay: 5.0,
            params: { fontSize: 32 },
            appearance: { color: "#F5F5F5" }
          }
        ]
      }
    ]
  }
};
