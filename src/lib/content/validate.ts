import katex from "katex";
import { descend, pointAt } from "../math/descent";
import { parseExpression, type Params } from "../math/expression";
import { leastSquares, meanSquaredError } from "../math/regression";
import { lessonSchema, type Lesson } from "../schemas/lesson";
import type { SliderRange, Visual } from "../schemas/visual";

/** Every value a slider can land on, thinned if there are very many. */
function stops(range: SliderRange, limit = 200): number[] {
  const count = Math.floor((range.max - range.min) / range.step + 1e-9) + 1;
  const stride = Math.max(1, Math.ceil(count / limit));
  const values: number[] = [];
  for (let i = 0; i < count; i += stride) values.push(range.min + i * range.step);
  return values;
}

function combinations(sliders: { name: string; range: SliderRange }[]): Params[] {
  const limit = sliders.length > 2 ? 25 : 80;
  return sliders.reduce<Params[]>(
    (all, s) => all.flatMap((p) => stops(s.range, limit).map((v) => ({ ...p, [s.name]: v }))),
    [{}],
  );
}

function sampleX(min: number, max: number, count = 240) {
  return Array.from({ length: count + 1 }, (_, i) => min + ((max - min) * i) / count);
}

/** Problems a schema can't see: bad formulas, impossible goals, goals met before starting. */
export function visualProblems(visual: Visual): string[] {
  const problems: string[] = [];
  const goal = (possible: boolean, alreadyMet: boolean) => {
    if (!possible) problems.push("the goal cannot be reached with these controls");
    if (alreadyMet) problems.push("the goal is already met before the learner does anything");
  };

  if (visual.type === "stepThrough") {
    visual.steps.forEach((step) => step.tex && problems.push(...texProblems(step.tex)));
    return problems;
  }

  if (visual.type === "regressionFit") {
    if (visual.goal) {
      const limit = visual.goal.errorBelow;
      const start = { slope: visual.slope.initial, intercept: visual.intercept.initial };
      const byHand = stops(visual.slope).some((slope) =>
        stops(visual.intercept).some(
          (intercept) => meanSquaredError(visual.points, { slope, intercept }) < limit,
        ),
      );
      goal(
        byHand && meanSquaredError(visual.points, leastSquares(visual.points)) < limit,
        meanSquaredError(visual.points, start) < limit,
      );
    }
    return problems;
  }

  const names = visual.type === "functionPlot" ? visual.sliders.map((s) => s.name) : [];
  if (new Set(names).size !== names.length) problems.push("two sliders share a name");
  let f;
  try {
    f = parseExpression(visual.expression, names);
  } catch (error) {
    return [...problems, (error as Error).message];
  }

  const { x, y } = visual.view;
  const initial: Params =
    visual.type === "functionPlot"
      ? Object.fromEntries(visual.sliders.map((s) => [s.name, s.range.initial]))
      : {};
  const visible = sampleX(x.min, x.max).some((at) => {
    const value = f.at(at, initial);
    return value >= y.min && value <= y.max;
  });
  if (!visible) problems.push("the curve is outside the visible area");

  if (visual.type === "functionPlot") {
    const g = visual.goal;
    if (g) {
      const hits = (p: Params) => Math.abs(f.at(g.through.x, p) - g.through.y) <= g.tolerance;
      goal(combinations(visual.sliders).some(hits), hits(initial));
    }
    return problems;
  }

  if (visual.initialX < x.min || visual.initialX > x.max) {
    problems.push("the starting point is outside the visible area");
  }
  if (!Number.isFinite(f.at(visual.initialX)) || !Number.isFinite(f.slopeAt(visual.initialX))) {
    problems.push("the function has no value or slope at the starting point");
  }

  if (visual.type === "tangentExplorer" && visual.goal) {
    const g = visual.goal;
    const hits = (at: number) => Math.abs(f.slopeAt(at) - g.slope) <= g.tolerance;
    goal(sampleX(x.min, x.max).some(hits), hits(visual.initialX));
  }

  if (visual.type === "gradientDescent" && visual.goal) {
    const g = visual.goal;
    const hits = (at: number) => Math.abs(at - g.x) <= g.tolerance;
    // Starting on top of the target is not a solution, so only starts away from it count.
    const starts = sampleX(x.min, x.max, 40).filter((s) => Math.abs(s - g.x) > g.tolerance * 3);
    const reachable = stops(visual.learningRate, 40).some((rate) =>
      starts.some((s) =>
        descend(f, [pointAt(f, s)], rate, g.maxSteps).some((p, i) => i > 0 && hits(p.x)),
      ),
    );
    goal(reachable, hits(visual.initialX));
  }
  return problems;
}

function texProblems(tex: string): string[] {
  try {
    katex.renderToString(tex, { throwOnError: true });
    return [];
  } catch (error) {
    return [(error as Error).message];
  }
}

export function computeAnswer(answer: string): number {
  return parseExpression(answer).at(NaN);
}

/** Collects every string in the lesson and checks the $maths$ inside it. */
function inlineTexProblems(value: unknown): string[] {
  if (typeof value === "string") {
    const parts = value.split("$");
    if (parts.length % 2 === 0) return [`unmatched $ in "${value.slice(0, 60)}"`];
    return parts.filter((_, i) => i % 2 === 1).flatMap(texProblems);
  }
  if (value && typeof value === "object") return Object.values(value).flatMap(inlineTexProblems);
  return [];
}

export function lessonProblems(lesson: Lesson): string[] {
  const problems = inlineTexProblems(lesson);
  lesson.blocks.forEach((block, i) => {
    if (block.type === "visual") {
      problems.push(
        ...visualProblems(block.visual).map((p) => `block ${i + 1} (${block.visual.title}): ${p}`),
      );
    }
    if (block.type === "text" && block.tex) problems.push(...texProblems(block.tex));
  });
  lesson.checks.forEach((q) => {
    if (q.type !== "number") return;
    try {
      if (!Number.isFinite(computeAnswer(q.answer))) {
        problems.push(`${q.id}: the answer must be a number with no x in it`);
      }
    } catch (error) {
      problems.push(`${q.id}: ${(error as Error).message}`);
    }
  });
  return problems;
}

export function parseLesson(data: unknown): Lesson {
  const lesson = lessonSchema.parse(data);
  const problems = lessonProblems(lesson);
  if (problems.length) throw new Error(`Lesson "${lesson.id}":\n- ${problems.join("\n- ")}`);
  return lesson;
}
