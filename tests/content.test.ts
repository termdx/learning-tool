import { describe, expect, it } from "vitest";
import raw from "../content/reviewed/gradient-descent.json";
import { computeAnswer, lessonProblems, parseLesson, visualProblems } from "@/lib/content/validate";
import { descend, pointAt } from "@/lib/math/descent";
import { parseExpression } from "@/lib/math/expression";
import { gallery } from "@/lib/content/gallery";
import { visualSchema, type VisualOf } from "@/lib/schemas/visual";

const lesson = parseLesson(raw);
const descents = lesson.blocks.flatMap((b) =>
  b.type === "visual" && b.visual.type === "gradientDescent" ? [b.visual] : [],
);

describe("gradient descent lesson", () => {
  it("behaves the way its text claims", () => {
    const f = parseExpression(descents[0].expression);
    const run = (rate: number, steps: number) =>
      descend(f, [pointAt(f, descents[0].initialX)], rate, steps).at(-1)!;
    expect(Math.abs(run(0.03, 10).x - 3)).toBeGreaterThan(1);
    expect(run(1.05, 10).y).toBeGreaterThan(f.at(-1));
    expect(Math.abs(run(0.3, 10).x - 3)).toBeLessThan(0.1);
  });

  it("has two valleys, with the left one deeper", () => {
    const f = parseExpression(descents[1].expression);
    const settle = (x: number) => descend(f, [pointAt(f, x)], 0.05, 500).at(-1)!;
    const right = settle(3.5);
    const left = settle(-3.5);
    expect(left.x).toBeCloseTo(descents[1].goal!.x, 2);
    expect(right.x).toBeGreaterThan(1);
    expect(left.y).toBeLessThan(right.y);
  });

  it("computes the numeric answer", () => {
    const q = lesson.checks.find((c) => c.type === "number")!;
    expect(q.type === "number" && computeAnswer(q.answer)).toBeCloseTo(4.2);
  });
});

describe("validation", () => {
  const tangent: VisualOf<"tangentExplorer"> = {
    type: "tangentExplorer",
    title: "t",
    task: "t",
    expression: "x^2",
    view: { x: { min: -2, max: 2 }, y: { min: -1, max: 4 } },
    initialX: 1,
    goal: { label: "g", slope: 0, tolerance: 0.1 },
  };
  it("accepts a good visual and every gallery example", () => {
    expect(visualProblems(tangent)).toEqual([]);
    for (const v of gallery) expect(visualProblems(visualSchema.parse(v))).toEqual([]);
  });
  it("rejects impossible, already-met and unreadable visuals", () => {
    const goal = { label: "g", slope: 50, tolerance: 0.1 };
    expect(visualProblems({ ...tangent, goal })[0]).toMatch(/cannot be reached/);
    expect(visualProblems({ ...tangent, initialX: 0 })[0]).toMatch(/already met/);
    expect(visualProblems({ ...tangent, expression: "alert(x)" })[0]).toMatch(/not allowed/);
    expect(visualProblems({ ...tangent, expression: "x^2 + 100" })[0]).toMatch(/visible/);
  });
  it("rejects unknown fields and out-of-range sliders", () => {
    expect(visualSchema.safeParse({ ...tangent, html: "<b>" }).success).toBe(false);
    const learningRate = { min: 0, max: 1, step: 0.1, initial: 2 };
    expect(visualSchema.safeParse({ ...descents[0], learningRate }).success).toBe(false);
  });
  it("catches broken maths in text", () => {
    expect(lessonProblems({ ...lesson, hook: "$\\frac{1$" })).toHaveLength(1);
    expect(lessonProblems({ ...lesson, hook: "costs $5" })[0]).toMatch(/unmatched/);
  });
});
