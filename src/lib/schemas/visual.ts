import { z } from "zod";

// These schemas will also constrain model output, so they avoid tuples and transforms.

const range = z
  .strictObject({ min: z.number(), max: z.number() })
  .refine((r) => r.min < r.max, "min must be below max");

const point = z.strictObject({ x: z.number(), y: z.number() });

const slider = z
  .strictObject({
    min: z.number(),
    max: z.number(),
    step: z.number().positive(),
    initial: z.number(),
  })
  .refine((s) => s.min < s.max && s.initial >= s.min && s.initial <= s.max, {
    message: "initial must sit between min and max",
  });

const common = {
  title: z.string().min(1),
  /** What the learner should do, not just look at. */
  task: z.string().min(1),
};

const view = z.strictObject({ x: range, y: range });

export const functionPlotSchema = z.strictObject({
  type: z.literal("functionPlot"),
  ...common,
  expression: z.string(),
  view,
  sliders: z
    .array(
      z.strictObject({
        name: z.string().regex(/^[a-df-wyz]$/, "one letter, not x or e"),
        label: z.string(),
        range: slider,
      }),
    )
    .max(3),
  goal: z
    .strictObject({ label: z.string(), through: point, tolerance: z.number().positive() })
    .optional(),
});

export const tangentExplorerSchema = z.strictObject({
  type: z.literal("tangentExplorer"),
  ...common,
  expression: z.string(),
  view,
  initialX: z.number(),
  goal: z
    .strictObject({ label: z.string(), slope: z.number(), tolerance: z.number().positive() })
    .optional(),
});

export const gradientDescentSchema = z.strictObject({
  type: z.literal("gradientDescent"),
  ...common,
  expression: z.string(),
  view,
  initialX: z.number(),
  learningRate: slider,
  goal: z
    .strictObject({
      label: z.string(),
      x: z.number(),
      tolerance: z.number().positive(),
      maxSteps: z.number().int().positive().max(200),
    })
    .optional(),
});

export const regressionFitSchema = z.strictObject({
  type: z.literal("regressionFit"),
  ...common,
  xLabel: z.string(),
  yLabel: z.string(),
  /** Says where the numbers came from, so invented data is never passed off as real. */
  dataNote: z.string().min(1),
  points: z.array(point).min(3).max(40),
  view,
  slope: slider,
  intercept: slider,
  learningRate: z.number().positive(),
  goal: z.strictObject({ label: z.string(), errorBelow: z.number().positive() }).optional(),
});

export const stepThroughSchema = z.strictObject({
  type: z.literal("stepThrough"),
  ...common,
  steps: z
    .array(
      z.strictObject({
        caption: z.string().min(1),
        tex: z.string().optional(),
        cells: z
          .array(
            z.strictObject({ value: z.string(), state: z.enum(["idle", "active", "done"]) }),
          )
          .max(16)
          .optional(),
      }),
    )
    .min(2)
    .max(20),
});

export const visualSchema = z.discriminatedUnion("type", [
  functionPlotSchema,
  tangentExplorerSchema,
  gradientDescentSchema,
  regressionFitSchema,
  stepThroughSchema,
]);

export type Visual = z.infer<typeof visualSchema>;
export type VisualOf<T extends Visual["type"]> = Extract<Visual, { type: T }>;
export type SliderRange = z.infer<typeof slider>;
export type View = z.infer<typeof view>;
