import { describe, expect, it } from "vitest";
import { descend, hasDiverged, pointAt } from "@/lib/math/descent";
import { ExpressionError, parseExpression } from "@/lib/math/expression";
import { fitStep, leastSquares, meanSquaredError } from "@/lib/math/regression";

describe("parseExpression", () => {
  it("evaluates values and slopes", () => {
    const f = parseExpression("(x - 3)^2 + 1");
    expect(f.at(1)).toBe(5);
    expect(f.slopeAt(1)).toBe(-4);
    expect(parseExpression("a*sin(x) + 2x", ["a"]).at(0, { a: 3 })).toBe(0);
    expect(parseExpression("log(x)").slopeAt(2)).toBeCloseTo(0.5);
    expect(parseExpression("exp(x)").slopeAt(0)).toBeCloseTo(1);
  });

  it("writes parameters as variables, not units", () => {
    const { tex } = parseExpression("sin(pi*x - h)", ["h"]);
    expect(tex).toContain("\\pi");
    expect(tex).not.toContain("mathrm");
  });

  it("returns NaN where there is no real value", () => {
    expect(parseExpression("sqrt(x)").at(-1)).toBeNaN();
    expect(parseExpression("log(x)").at(-1)).toBeNaN();
  });

  it.each([
    "import('fs')",
    "x = 5",
    "f(t) = t",
    "x; 2",
    "[1,2]",
    "'text'",
    "y + 1",
    "x.constructor",
    "parse('x')",
    "x > 2",
    "x!",
    "2 +",
    "",
    "x+".repeat(150) + "1",
  ])("rejects %j", (source) => {
    expect(() => parseExpression(source)).toThrow(ExpressionError);
  });
});

describe("descend", () => {
  const f = parseExpression("(x - 3)^2 + 1");
  it("matches the worked example", () => {
    const xs = descend(f, [pointAt(f, 1)], 0.1, 2).map((p) => p.x);
    expect(xs[1]).toBeCloseTo(1.4);
    expect(xs[2]).toBeCloseTo(1.72);
  });
  it("stops once the run blows up", () => {
    const run = descend(f, [pointAt(f, -1)], 1.1, 500);
    expect(run.length).toBeLessThan(500);
    expect(hasDiverged(run[run.length - 1])).toBe(true);
  });
});

describe("regression", () => {
  const points = [
    { x: 0, y: 1 },
    { x: 1, y: 3 },
    { x: 2, y: 5 },
  ];
  it("agrees with the closed-form answer", () => {
    expect(leastSquares(points)).toEqual({ slope: 2, intercept: 1 });
    let line = { slope: 0, intercept: 0 };
    for (let i = 0; i < 2000; i++) line = fitStep(points, line, 0.1);
    expect(line.slope).toBeCloseTo(2);
    expect(line.intercept).toBeCloseTo(1);
    expect(meanSquaredError(points, line)).toBeCloseTo(0);
  });
});
