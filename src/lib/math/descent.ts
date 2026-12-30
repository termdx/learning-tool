import type { Expression } from "./expression";

export interface DescentPoint {
  x: number;
  y: number;
  slope: number;
}

/** Past this distance the run has clearly blown up, so we stop drawing it. */
const DIVERGED_AT = 1000;

export function pointAt(f: Expression, x: number): DescentPoint {
  return { x, y: f.at(x), slope: f.slopeAt(x) };
}

export function hasDiverged(point: DescentPoint) {
  return (
    ![point.x, point.y, point.slope].every(Number.isFinite) || Math.abs(point.x) > DIVERGED_AT
  );
}

export function descentStep(f: Expression, from: DescentPoint, learningRate: number) {
  return pointAt(f, from.x - learningRate * from.slope);
}

/** Appends up to `steps` points, stopping early if the run diverges. */
export function descend(
  f: Expression,
  history: DescentPoint[],
  learningRate: number,
  steps: number,
): DescentPoint[] {
  const next = [...history];
  for (let i = 0; i < steps; i++) {
    const last = next[next.length - 1];
    if (hasDiverged(last)) break;
    next.push(descentStep(f, last, learningRate));
  }
  return next;
}
