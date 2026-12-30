import type { Visual } from "../schemas/visual";

/** Examples of visuals the first lesson doesn't use. */
export const gallery: Visual[] = [
  {
    type: "functionPlot",
    title: "Shape a parabola",
    task: "Change the three numbers and watch which part of the curve each one controls.",
    expression: "a*(x - h)^2 + k",
    view: { x: { min: -6, max: 6 }, y: { min: -5, max: 8 } },
    sliders: [
      { name: "a", label: "a (stretch)", range: { min: -2, max: 2, step: 0.1, initial: 1 } },
      { name: "h", label: "h (left and right)", range: { min: -4, max: 4, step: 0.5, initial: 0 } },
      { name: "k", label: "k (up and down)", range: { min: -4, max: 4, step: 0.5, initial: 0 } },
    ],
    goal: {
      label: "Make the curve pass through (2, −3)",
      through: { x: 2, y: -3 },
      tolerance: 0.1,
    },
  },
  {
    type: "stepThrough",
    title: "Binary search",
    task: "Find 23 in a sorted list. Before each step, say which half you can throw away.",
    steps: [
      {
        caption: "Look at the middle value, 12. It is less than 23, so 23 must be to its right.",
        cells: ["3", "7", "12", "23", "31"].map((value, i) => ({
          value,
          state: i === 2 ? ("active" as const) : ("idle" as const),
        })),
      },
      {
        caption: "Only 23 and 31 are left. With two values, look at the first: 23. Found in two looks.",
        cells: ["3", "7", "12", "23", "31"].map((value, i) => ({
          value,
          state: i < 3 ? ("done" as const) : i === 3 ? ("active" as const) : ("idle" as const),
        })),
      },
    ],
  },
];
