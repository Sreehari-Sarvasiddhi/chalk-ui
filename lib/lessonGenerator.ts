import { Lesson, LessonStep, VisualAction } from './schema';

export function generateProceduralLesson(topic: string): Lesson {
  const normalizedTopic = topic.trim().toLowerCase();
  
  // Base configuration
  const lessonId = `procedural-${Date.now()}`;
  let steps: LessonStep[] = [];
  
  if (normalizedTopic.includes('merge sort')) {
    steps = [
      {
        stepId: "intro",
        startTime: 0,
        cameraWork: { target: [800, 260], zoom: 1.0, duration: 1 },
        narration: {
          text: `Welcome! Let's visual and explain Merge Sort for the topic "${topic}". Merge Sort is a classic Divide and Conquer sorting algorithm that achieves an optimal O(N log N) runtime by breaking an array into halves and merging them back in sorted order.`
        },
        visuals: [
          {
            id: "title",
            type: "write_text",
            text: "Algorithm: Merge Sort (Divide & Conquer)",
            position: [350, 100],
            duration: 1.5,
            params: { fontSize: 44 },
            appearance: { color: "#e8b84b" }
          },
          {
            id: "divider",
            type: "draw_line",
            points: [[350, 160], [1250, 160]],
            duration: 1.0,
            delay: 1.0,
            appearance: { color: "#72d9b0", thickness: 2 }
          }
        ]
      },
      {
        stepId: "unsorted_array",
        startTime: 12,
        cameraWork: { target: [800, 260], zoom: 1.1, duration: 1.5 },
        narration: {
          text: "Here is an unsorted array of numbers: 8, 3, 2, 9, 7, 1, 5, 4. To sort this, we first must divide this array recursively until we have sub-arrays containing exactly one element."
        },
        visuals: [
          // Clear previous
          { id: "wipe_1", type: "geometry", shape: "rect", params: { width: 1600, height: 520, center: [800, 260] }, duration: 0.1, appearance: { color: "transparent" } },
          {
            id: "array_title",
            type: "write_text",
            text: "Unsorted Array",
            position: [200, 60],
            duration: 0.8,
            params: { fontSize: 32 },
            appearance: { color: "#72d9b0" }
          },
          // Draw array boxes & values
          ...[8, 3, 2, 9, 7, 1, 5, 4].flatMap((val, i): VisualAction[] => {
            const cx = 350 + i * 110;
            const cy = 200;
            return [
              {
                id: `box_init_${i}`,
                type: "geometry",
                shape: "rect" as const,
                params: { width: 90, height: 70, center: [cx, cy] },
                duration: 0.4,
                delay: i * 0.15,
                appearance: { color: "#F5F5F5", thickness: 3 }
              },
              {
                id: `val_init_${i}`,
                type: "write_text",
                text: String(val),
                position: [cx - 15, cy - 20] as [number, number],
                duration: 0.3,
                delay: i * 0.15 + 0.1,
                params: { fontSize: 36 },
                appearance: { color: "#e8b84b" }
              }
            ];
          })
        ]
      },
      {
        stepId: "divide_step",
        startTime: 25,
        cameraWork: { target: [800, 300], zoom: 1.15, duration: 1.5 },
        narration: {
          text: "We split the array in half. The left half contains 8, 3, 2, 9. The right half contains 7, 1, 5, 4. This process repeats until each element is isolated."
        },
        visuals: [
          // Arrows pointing down left and right
          {
            id: "arrow_left",
            type: "draw_line",
            points: [[750, 250], [600, 320]],
            duration: 0.8,
            appearance: { color: "#d4788a", thickness: 3 }
          },
          {
            id: "arrow_right",
            type: "draw_line",
            points: [[850, 250], [1000, 320]],
            duration: 0.8,
            appearance: { color: "#d4788a", thickness: 3 }
          },
          // Left split elements
          ...[8, 3, 2, 9].flatMap((val, i): VisualAction[] => {
            const cx = 380 + i * 90;
            const cy = 370;
            return [
              {
                id: `box_L_${i}`,
                type: "geometry",
                shape: "rect" as const,
                params: { width: 75, height: 55, center: [cx, cy] },
                duration: 0.4,
                delay: 0.6 + i * 0.15,
                appearance: { color: "#72d9b0", thickness: 2 }
              },
              {
                id: `val_L_${i}`,
                type: "write_text",
                text: String(val),
                position: [cx - 10, cy - 15] as [number, number],
                duration: 0.3,
                delay: 0.6 + i * 0.15 + 0.1,
                params: { fontSize: 26 },
                appearance: { color: "#FFFFFF" }
              }
            ];
          }),
          // Right split elements
          ...[7, 1, 5, 4].flatMap((val, i): VisualAction[] => {
            const cx = 900 + i * 90;
            const cy = 370;
            return [
              {
                id: `box_R_${i}`,
                type: "geometry",
                shape: "rect" as const,
                params: { width: 75, height: 55, center: [cx, cy] },
                duration: 0.4,
                delay: 1.2 + i * 0.15,
                appearance: { color: "#72d9b0", thickness: 2 }
              },
              {
                id: `val_R_${i}`,
                type: "write_text",
                text: String(val),
                position: [cx - 10, cy - 15] as [number, number],
                duration: 0.3,
                delay: 1.2 + i * 0.15 + 0.1,
                params: { fontSize: 26 },
                appearance: { color: "#FFFFFF" }
              }
            ];
          })
        ]
      },
      {
        stepId: "merge_step",
        startTime: 40,
        cameraWork: { target: [800, 260], zoom: 1.0, duration: 2 },
        narration: {
          text: "Now comes the magic: the Merge phase. We combine sub-arrays back together by comparing front elements and shifting the smaller element first. Thus, we reconstruct the fully sorted array: 1, 2, 3, 4, 5, 7, 8, 9!"
        },
        visuals: [
          { id: "wipe_2", type: "geometry", shape: "rect", params: { width: 1600, height: 520, center: [800, 260] }, duration: 0.1, appearance: { color: "transparent" } },
          {
            id: "sorted_title",
            type: "write_text",
            text: "Sorted & Merged Array",
            position: [200, 60],
            duration: 0.8,
            params: { fontSize: 32 },
            appearance: { color: "#e8b84b" }
          },
          // Sorted array boxes and text
          ...[1, 2, 3, 4, 5, 7, 8, 9].flatMap((val, i): VisualAction[] => {
            const cx = 350 + i * 110;
            const cy = 240;
            return [
              {
                id: `box_sorted_${i}`,
                type: "geometry",
                shape: "rect" as const,
                params: { width: 95, height: 75, center: [cx, cy] },
                duration: 0.5,
                delay: 0.8 + i * 0.2,
                appearance: { color: "#e8b84b", thickness: 3 }
              },
              {
                id: `val_sorted_${i}`,
                type: "write_text",
                text: String(val),
                position: [cx - 15, cy - 20] as [number, number],
                duration: 0.3,
                delay: 0.8 + i * 0.2 + 0.1,
                params: { fontSize: 36 },
                appearance: { color: "#72d9b0" }
              }
            ];
          }),
          // Underline sorted array
          {
            id: "final_underline",
            type: "draw_line",
            points: [[300, 310], [1300, 310]],
            duration: 1.0,
            delay: 2.8,
            appearance: { color: "#72d9b0", thickness: 4 }
          }
        ]
      }
    ];
  } else if (normalizedTopic.includes('binary search')) {
    steps = [
      {
        stepId: "intro",
        startTime: 0,
        cameraWork: { target: [800, 260], zoom: 1.0, duration: 1 },
        narration: {
          text: `Let's dive into Binary Search for "${topic}". Binary Search is an incredibly fast, logarithmic-time algorithm used to find a target value in a sorted array by repeatedly dividing the search space in half.`
        },
        visuals: [
          {
            id: "title",
            type: "write_text",
            text: "Algorithm: Binary Search (O(log N))",
            position: [350, 100],
            duration: 1.5,
            params: { fontSize: 44 },
            appearance: { color: "#e8b84b" }
          },
          {
            id: "divider",
            type: "draw_line",
            points: [[350, 160], [1250, 160]],
            duration: 1.0,
            delay: 1.0,
            appearance: { color: "#72d9b0", thickness: 2 }
          }
        ]
      },
      {
        stepId: "sorted_array",
        startTime: 12,
        cameraWork: { target: [800, 260], zoom: 1.1, duration: 1.5 },
        narration: {
          text: "Here is a sorted array of numbers: 2, 5, 8, 12, 16, 23, 38, 56, 72. Suppose we are looking for the target value 23. We initialize two pointers: Low at index 0, and High at index 8."
        },
        visuals: [
          { id: "wipe_1", type: "geometry", shape: "rect", params: { width: 1600, height: 520, center: [800, 260] }, duration: 0.1, appearance: { color: "transparent" } },
          {
            id: "array_title",
            type: "write_text",
            text: "Sorted Array (Find Target: 23)",
            position: [200, 60],
            duration: 0.8,
            params: { fontSize: 32 },
            appearance: { color: "#72d9b0" }
          },
          // Draw array boxes & values
          ...[2, 5, 8, 12, 16, 23, 38, 56, 72].flatMap((val, i): VisualAction[] => {
            const cx = 300 + i * 110;
            const cy = 200;
            return [
              {
                id: `box_bin_${i}`,
                type: "geometry",
                shape: "rect" as const,
                params: { width: 85, height: 65, center: [cx, cy] },
                duration: 0.4,
                delay: i * 0.12,
                appearance: { color: "#F5F5F5", thickness: 3 }
              },
              {
                id: `val_bin_${i}`,
                type: "write_text",
                text: String(val),
                position: [cx - 15, cy - 18] as [number, number],
                duration: 0.3,
                delay: i * 0.12 + 0.1,
                params: { fontSize: 30 },
                appearance: { color: val === 23 ? "#d4788a" : "#e8b84b" }
              }
            ];
          }),
          // Low indicator
          {
            id: "low_text",
            type: "write_text",
            text: "L (Idx 0)",
            position: [270, 290],
            duration: 0.5,
            delay: 1.2,
            params: { fontSize: 24 },
            appearance: { color: "#72d9b0" }
          },
          // High indicator
          {
            id: "high_text",
            type: "write_text",
            text: "H (Idx 8)",
            position: [1150, 290],
            duration: 0.5,
            delay: 1.2,
            params: { fontSize: 24 },
            appearance: { color: "#72d9b0" }
          }
        ]
      },
      {
        stepId: "midpoint_step",
        startTime: 25,
        cameraWork: { target: [740, 230], zoom: 1.2, duration: 1.5 },
        narration: {
          text: "We calculate the Midpoint: (0 + 8) / 2 = 4. The value at index 4 is 16. Since 16 is less than our target 23, we know the target must be in the right half! So, we discard the left half by setting Low = Mid + 1."
        },
        visuals: [
          // Mid pointer arrow pointing up to index 4
          {
            id: "mid_arrow",
            type: "draw_line",
            points: [[740, 310], [740, 250]],
            duration: 0.6,
            appearance: { color: "#e8b84b", thickness: 3 }
          },
          {
            id: "mid_text",
            type: "write_text",
            text: "Mid (16)",
            position: [700, 320],
            duration: 0.6,
            params: { fontSize: 24 },
            appearance: { color: "#e8b84b" }
          },
          // Strike through ignored left half (0 to 3)
          {
            id: "strike_left",
            type: "draw_line",
            points: [[250, 200], [670, 200]],
            duration: 0.8,
            delay: 1.5,
            appearance: { color: "#d4788a", thickness: 4 }
          }
        ]
      },
      {
        stepId: "find_step",
        startTime: 40,
        cameraWork: { target: [850, 260], zoom: 1.2, duration: 1.5 },
        narration: {
          text: "Now our search range is from index 5 to index 8. The new midpoint is index 6, which holds 38. 38 is greater than 23, so we check left, yielding index 5 which contains exactly 23! Target Found!"
        },
        visuals: [
          // Highlight index 5 (value 23)
          {
            id: "match_circle",
            type: "geometry",
            shape: "circle",
            params: { center: [850, 200], radius: 45 },
            duration: 0.8,
            appearance: { color: "#72d9b0", thickness: 4 }
          },
          {
            id: "found_label",
            type: "write_text",
            text: "TARGET FOUND: 23!",
            position: [730, 100],
            duration: 0.8,
            delay: 0.8,
            params: { fontSize: 32 },
            appearance: { color: "#72d9b0" }
          }
        ]
      }
    ];
  } else if (normalizedTopic.includes('dijkstra')) {
    steps = [
      {
        stepId: "intro",
        startTime: 0,
        cameraWork: { target: [800, 260], zoom: 1.0, duration: 1 },
        narration: {
          text: `Let's master Dijkstra's Algorithm for "${topic}". Dijkstra's algorithm finds the shortest path from a starting node to all other nodes in a weighted graph by greedily selecting the nearest unvisited node.`
        },
        visuals: [
          {
            id: "title",
            type: "write_text",
            text: "Algorithm: Dijkstra's Shortest Path",
            position: [350, 100],
            duration: 1.5,
            params: { fontSize: 44 },
            appearance: { color: "#e8b84b" }
          },
          {
            id: "divider",
            type: "draw_line",
            points: [[350, 160], [1250, 160]],
            duration: 1.0,
            delay: 1.0,
            appearance: { color: "#72d9b0", thickness: 2 }
          }
        ]
      },
      {
        stepId: "graph_draw",
        startTime: 12,
        cameraWork: { target: [800, 280], zoom: 1.05, duration: 1.8 },
        narration: {
          text: "Let's draw a weighted network. We have four nodes: Node A (the source), Node B, Node C, and Node D (our destination). The edges are weighted as A-B is 4, A-C is 2, B-D is 3, C-B is 1, and C-D is 6."
        },
        visuals: [
          { id: "wipe_1", type: "geometry", shape: "rect", params: { width: 1600, height: 520, center: [800, 260] }, duration: 0.1, appearance: { color: "transparent" } },
          {
            id: "graph_title",
            type: "write_text",
            text: "Graph Representation",
            position: [200, 60],
            duration: 0.8,
            params: { fontSize: 32 },
            appearance: { color: "#72d9b0" }
          },
          // Node circles
          { id: "node_A", type: "geometry", shape: "circle", params: { center: [400, 280], radius: 35 }, duration: 0.5, appearance: { color: "#F5F5F5", thickness: 3 } },
          { id: "txt_A", type: "write_text", text: "A", position: [388, 260], duration: 0.3, delay: 0.2, params: { fontSize: 32 }, appearance: { color: "#e8b84b" } },
          
          { id: "node_B", type: "geometry", shape: "circle", params: { center: [750, 180], radius: 35 }, duration: 0.5, delay: 0.5, appearance: { color: "#F5F5F5", thickness: 3 } },
          { id: "txt_B", type: "write_text", text: "B", position: [738, 160], duration: 0.3, delay: 0.7, params: { fontSize: 32 }, appearance: { color: "#e8b84b" } },

          { id: "node_C", type: "geometry", shape: "circle", params: { center: [650, 380], radius: 35 }, duration: 0.5, delay: 1.0, appearance: { color: "#F5F5F5", thickness: 3 } },
          { id: "txt_C", type: "write_text", text: "C", position: [638, 360], duration: 0.3, delay: 1.2, params: { fontSize: 32 }, appearance: { color: "#e8b84b" } },

          { id: "node_D", type: "geometry", shape: "circle", params: { center: [1100, 280], radius: 35 }, duration: 0.5, delay: 1.5, appearance: { color: "#F5F5F5", thickness: 3 } },
          { id: "txt_D", type: "write_text", text: "D", position: [1088, 260], duration: 0.3, delay: 1.7, params: { fontSize: 32 }, appearance: { color: "#e8b84b" } },

          // Edges (draw_line)
          { id: "edge_AB", type: "draw_line", points: [[435, 270], [715, 190]], duration: 0.6, delay: 2.0, appearance: { color: "#72d9b0", thickness: 2 } },
          { id: "w_AB", type: "write_text", text: "4", position: [570, 205], duration: 0.3, delay: 2.4, params: { fontSize: 24 }, appearance: { color: "#FFFFFF" } },

          { id: "edge_AC", type: "draw_line", points: [[432, 295], [617, 368]], duration: 0.6, delay: 2.5, appearance: { color: "#72d9b0", thickness: 2 } },
          { id: "w_AC", type: "write_text", text: "2", position: [510, 340], duration: 0.3, delay: 2.9, params: { fontSize: 24 }, appearance: { color: "#FFFFFF" } },

          { id: "edge_CB", type: "draw_line", points: [[665, 347], [735, 213]], duration: 0.6, delay: 3.0, appearance: { color: "#72d9b0", thickness: 2 } },
          { id: "w_CB", type: "write_text", text: "1", position: [710, 280], duration: 0.3, delay: 3.4, params: { fontSize: 24 }, appearance: { color: "#FFFFFF" } },

          { id: "edge_BD", type: "draw_line", points: [[783, 190], [1067, 270]], duration: 0.6, delay: 3.5, appearance: { color: "#72d9b0", thickness: 2 } },
          { id: "w_BD", type: "write_text", text: "3", position: [930, 205], duration: 0.3, delay: 3.9, params: { fontSize: 24 }, appearance: { color: "#FFFFFF" } },

          { id: "edge_CD", type: "draw_line", points: [[683, 372], [1067, 290]], duration: 0.6, delay: 4.0, appearance: { color: "#72d9b0", thickness: 2 } },
          { id: "w_CD", type: "write_text", text: "6", position: [870, 340], duration: 0.3, delay: 4.4, params: { fontSize: 24 }, appearance: { color: "#FFFFFF" } }
        ]
      },
      {
        stepId: "solving_shortest",
        startTime: 30,
        cameraWork: { target: [750, 280], zoom: 1.15, duration: 2.0 },
        narration: {
          text: "We initialize distances: A=0, and B, C, D to Infinity. We visit C first because A-C is only 2. From C, we update C-B, making B's total cost 2 + 1 = 3. This is shorter than the direct path of 4! Finally, from B we reach D with a total cost of 3 + 3 = 6."
        },
        visuals: [
          // Highlight shortest path: A -> C -> B -> D in bright cyan/pink
          { id: "path_AC", type: "draw_line", points: [[432, 295], [617, 368]], duration: 0.8, appearance: { color: "#d4788a", thickness: 5 } },
          { id: "path_CB", type: "draw_line", points: [[665, 347], [735, 213]], duration: 0.8, delay: 0.8, appearance: { color: "#d4788a", thickness: 5 } },
          { id: "path_BD", type: "draw_line", points: [[783, 190], [1067, 270]], duration: 0.8, delay: 1.6, appearance: { color: "#d4788a", thickness: 5 } },
          // Label shortest distance
          {
            id: "shortest_dist",
            type: "write_text",
            text: "Shortest Path A->D: A->C->B->D = Cost 6",
            position: [400, 100],
            duration: 0.8,
            delay: 2.4,
            params: { fontSize: 28 },
            appearance: { color: "#72d9b0" }
          }
        ]
      }
    ];
  } else if (normalizedTopic.includes('gravity') || normalizedTopic.includes('physics')) {
    steps = [
      {
        stepId: "intro",
        startTime: 0,
        cameraWork: { target: [800, 260], zoom: 1.0, duration: 1 },
        narration: {
          text: `Let's explore the fundamental physics of Gravity for "${topic}". Gravity is the attractive force that acts between any two masses in the universe, defined famously by Isaac Newton and later expanded by Albert Einstein.`
        },
        visuals: [
          {
            id: "title",
            type: "write_text",
            text: "Physics: Universal Gravitation",
            position: [350, 100],
            duration: 1.5,
            params: { fontSize: 44 },
            appearance: { color: "#e8b84b" }
          },
          {
            id: "divider",
            type: "draw_line",
            points: [[350, 160], [1250, 160]],
            duration: 1.0,
            delay: 1.0,
            appearance: { color: "#72d9b0", thickness: 2 }
          }
        ]
      },
      {
        stepId: "falling_body",
        startTime: 12,
        cameraWork: { target: [800, 260], zoom: 1.1, duration: 1.5 },
        narration: {
          text: "On Earth, gravity accelerates falling bodies at a constant rate of g = 9.8 meters per second squared. Air resistance aside, all masses fall at the exact same rate, as demonstrated on the moon."
        },
        visuals: [
          { id: "wipe_1", type: "geometry", shape: "rect", params: { width: 1600, height: 520, center: [800, 260] }, duration: 0.1, appearance: { color: "transparent" } },
          {
            id: "g_title",
            type: "write_text",
            text: "Free Fall Acceleration",
            position: [200, 60],
            duration: 0.8,
            params: { fontSize: 32 },
            appearance: { color: "#72d9b0" }
          },
          // Earth ground line
          {
            id: "ground",
            type: "draw_line",
            points: [[200, 450], [1400, 450]],
            duration: 1.0,
            appearance: { color: "#e8b84b", thickness: 5 }
          },
          // An apple / sphere falling down
          {
            id: "apple_init",
            type: "geometry",
            shape: "circle",
            params: { center: [800, 150], radius: 25 },
            duration: 0.5,
            delay: 0.5,
            appearance: { color: "#d4788a", thickness: 3 }
          },
          // Motion trail arrows
          { id: "trail_1", type: "draw_line", points: [[800, 190], [800, 250]], duration: 0.5, delay: 1.0, appearance: { color: "#d4788a", thickness: 1.5, strokeType: "dashed" } },
          { id: "trail_2", type: "draw_line", points: [[800, 260], [800, 340]], duration: 0.5, delay: 1.5, appearance: { color: "#d4788a", thickness: 2.5, strokeType: "dashed" } },
          {
            id: "apple_final",
            type: "geometry",
            shape: "circle",
            params: { center: [800, 420], radius: 25 },
            duration: 0.5,
            delay: 2.0,
            appearance: { color: "#d4788a", thickness: 4 }
          },
          // Acceleration label
          {
            id: "g_formula",
            type: "write_text",
            text: "g = 9.8 m/s²",
            position: [850, 250],
            duration: 0.8,
            delay: 1.2,
            params: { fontSize: 36 },
            appearance: { color: "#72d9b0" }
          }
        ]
      },
      {
        stepId: "universal_formula",
        startTime: 25,
        cameraWork: { target: [800, 260], zoom: 1.0, duration: 2.0 },
        narration: {
          text: "Newton's Universal Law states: Force equals Big G, times Mass 1, times Mass 2, divided by distance r squared. This equation rules everything from falling apples to orbiting planets."
        },
        visuals: [
          { id: "wipe_2", type: "geometry", shape: "rect", params: { width: 1600, height: 520, center: [800, 260] }, duration: 0.1, appearance: { color: "transparent" } },
          {
            id: "universal_title",
            type: "write_text",
            text: "Newton's Law of Gravitation",
            position: [200, 60],
            duration: 0.8,
            params: { fontSize: 32 },
            appearance: { color: "#e8b84b" }
          },
          // Formula: F = G * (m1 * m2) / r^2
          {
            id: "formula_main",
            type: "write_text",
            text: "F_g = G · (m₁ · m₂) / r²",
            position: [480, 200],
            duration: 1.5,
            params: { fontSize: 56 },
            appearance: { color: "#FFFFFF" }
          },
          // Labels describing terms
          {
            id: "label_F",
            type: "write_text",
            text: "F = Gravitational Force",
            position: [300, 340],
            duration: 0.8,
            delay: 1.5,
            params: { fontSize: 24 },
            appearance: { color: "#72d9b0" }
          },
          {
            id: "label_G",
            type: "write_text",
            text: "G = Gravitational Constant",
            position: [300, 390],
            duration: 0.8,
            delay: 1.8,
            params: { fontSize: 24 },
            appearance: { color: "#72d9b0" }
          },
          {
            id: "label_M",
            type: "write_text",
            text: "m₁, m₂ = Masses",
            position: [900, 340],
            duration: 0.8,
            delay: 2.1,
            params: { fontSize: 24 },
            appearance: { color: "#72d9b0" }
          },
          {
            id: "label_R",
            type: "write_text",
            text: "r = Distance between centers",
            position: [900, 390],
            duration: 0.8,
            delay: 2.4,
            params: { fontSize: 24 },
            appearance: { color: "#72d9b0" }
          }
        ]
      }
    ];
  } else {
    // General fallback: Concept map
    steps = [
      {
        stepId: "intro",
        startTime: 0,
        cameraWork: { target: [800, 260], zoom: 1.0, duration: 1 },
        narration: {
          text: `Welcome! Today we will explore the concepts behind the topic of "${topic}". We'll map out its core definition, components, and primary characteristics.`
        },
        visuals: [
          {
            id: "title",
            type: "write_text",
            text: `Study: ${topic}`,
            position: [350, 100],
            duration: 1.5,
            params: { fontSize: 48 },
            appearance: { color: "#e8b84b" }
          },
          {
            id: "divider",
            type: "draw_line",
            points: [[350, 170], [1250, 170]],
            duration: 1.0,
            delay: 1.0,
            appearance: { color: "#72d9b0", thickness: 2.5 }
          }
        ]
      },
      {
        stepId: "concept_map",
        startTime: 12,
        cameraWork: { target: [800, 260], zoom: 1.1, duration: 1.5 },
        narration: {
          text: `Let's lay out our main concept, ${topic}, right at the center. It links outward to three key structural components: Definition, Application, and standard Examples.`
        },
        visuals: [
          { id: "wipe_1", type: "geometry", shape: "rect", params: { width: 1600, height: 520, center: [800, 260] }, duration: 0.1, appearance: { color: "transparent" } },
          
          // Center core
          { id: "node_core", type: "geometry", shape: "circle", params: { center: [800, 260], radius: 75 }, duration: 0.8, appearance: { color: "#e8b84b", thickness: 3 } },
          { id: "text_core", type: "write_text", text: topic.length > 12 ? topic.slice(0, 10) + ".." : topic, position: [750, 240], duration: 0.5, delay: 0.4, params: { fontSize: 26 }, appearance: { color: "#72d9b0" } },

          // Satellite 1: Definition
          { id: "node_sat1", type: "geometry", shape: "circle", params: { center: [400, 180], radius: 55 }, duration: 0.6, delay: 1.0, appearance: { color: "#F5F5F5", thickness: 2 } },
          { id: "text_sat1", type: "write_text", text: "Definition", position: [350, 165], duration: 0.4, delay: 1.3, params: { fontSize: 22 }, appearance: { color: "#FFFFFF" } },
          { id: "link_1", type: "draw_line", points: [[725, 220], [455, 195]], duration: 0.6, delay: 1.5, appearance: { color: "#d4788a", thickness: 2, strokeType: "dotted" } },

          // Satellite 2: Applications
          { id: "node_sat2", type: "geometry", shape: "circle", params: { center: [1200, 180], radius: 55 }, duration: 0.6, delay: 1.8, appearance: { color: "#F5F5F5", thickness: 2 } },
          { id: "text_sat2", type: "write_text", text: "Application", position: [1145, 165], duration: 0.4, delay: 2.1, params: { fontSize: 22 }, appearance: { color: "#FFFFFF" } },
          { id: "link_2", type: "draw_line", points: [[875, 220], [1145, 195]], duration: 0.6, delay: 2.3, appearance: { color: "#d4788a", thickness: 2, strokeType: "dotted" } },

          // Satellite 3: Examples
          { id: "node_sat3", type: "geometry", shape: "circle", params: { center: [800, 440], radius: 55 }, duration: 0.6, delay: 2.6, appearance: { color: "#F5F5F5", thickness: 2 } },
          { id: "text_sat3", type: "write_text", text: "Examples", position: [750, 425], duration: 0.4, delay: 2.9, params: { fontSize: 22 }, appearance: { color: "#FFFFFF" } },
          { id: "link_3", type: "draw_line", points: [[800, 335], [800, 385]], duration: 0.6, delay: 3.1, appearance: { color: "#d4788a", thickness: 2, strokeType: "dotted" } }
        ]
      },
      {
        stepId: "wrap_up",
        startTime: 25,
        cameraWork: { target: [800, 260], zoom: 1.0, duration: 1.5 },
        narration: {
          text: `In summary, understanding "${topic}" relies heavily on identifying these primary nodes. We can observe how they form a coherent structure for educational analysis.`
        },
        visuals: [
          {
            id: "summary_box",
            type: "geometry",
            shape: "rect",
            params: { width: 1400, height: 110, center: [800, 70] },
            duration: 0.8,
            appearance: { color: "#72d9b0", thickness: 2 }
          },
          {
            id: "summary_txt",
            type: "write_text",
            text: `Core Insight: "${topic}" is a interconnected multi-faceted concept.`,
            position: [250, 50],
            duration: 1.2,
            delay: 0.4,
            params: { fontSize: 28 },
            appearance: { color: "#e8b84b" }
          }
        ]
      }
    ];
  }

  // Calculate total duration from the last step's finish time + margin
  const lastStep = steps[steps.length - 1];
  const lastStepVisuals = lastStep.visuals;
  let lastStepMaxDuration = 5;
  lastStepVisuals.forEach(v => {
    const d = (v.delay || 0) + v.duration;
    if (d > lastStepMaxDuration) lastStepMaxDuration = d;
  });
  
  const totalDuration = lastStep.startTime + lastStepMaxDuration + 4;

  return {
    lessonId,
    meta: {
      topic,
      audience: "Dynamic Scholar",
      totalDuration
    },
    content: {
      viewport: {
        baseDimensions: { width: 1600, height: 520 },
        deviceHint: 'desktop'
      },
      timeline: steps
    }
  };
}
