import { z } from "zod";
import { visualSchema } from "./visual";

// Text fields accept **bold** and $inline maths$.

const choiceQuestion = z.strictObject({
  type: z.literal("choice"),
  id: z.string(),
  prompt: z.string(),
  options: z
    .array(
      z.strictObject({
        text: z.string(),
        correct: z.boolean(),
        feedback: z.string(),
        /** Misconception a wrong pick points to; the adaptive loop will use it. */
        misconception: z.string().optional(),
      }),
    )
    .min(2)
    .max(5)
    .refine((o) => o.filter((x) => x.correct).length === 1, "exactly one correct option"),
});

const numberQuestion = z.strictObject({
  type: z.literal("number"),
  id: z.string(),
  prompt: z.string(),
  /** The working as arithmetic. Code computes the answer, so it can't be mistyped. */
  answer: z.string(),
  tolerance: z.number().positive(),
  hint: z.string(),
  explanation: z.string(),
});

export const questionSchema = z.discriminatedUnion("type", [choiceQuestion, numberQuestion]);

const blockSchema = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("text"),
    heading: z.string().optional(),
    paragraphs: z.array(z.string()).min(1),
    tex: z.string().optional(),
  }),
  z.strictObject({
    type: z.literal("predict"),
    prompt: z.string(),
    options: z.array(z.string()).min(2).max(4),
    reveal: z.string(),
  }),
  z.strictObject({ type: z.literal("visual"), visual: visualSchema }),
]);

export const lessonSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  objective: z.string(),
  minutes: z.number().int().positive(),
  assumes: z.array(z.string()),
  hook: z.string(),
  blocks: z.array(blockSchema).min(3),
  checks: z.array(questionSchema).length(3),
  takeaways: z.array(z.string()).min(1).max(4),
});

export type Lesson = z.infer<typeof lessonSchema>;
export type Block = z.infer<typeof blockSchema>;
export type Question = z.infer<typeof questionSchema>;
