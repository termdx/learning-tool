"use client";

import { Line, MovablePoint, Plot, Point } from "mafs";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui";
import { descend, hasDiverged, pointAt } from "@/lib/math/descent";
import { parseExpression } from "@/lib/math/expression";
import type { VisualOf } from "@/lib/schemas/visual";
import { Chart, DataTable, Frame, Readouts, show, Slider } from "./parts";

export function GradientDescent({ visual }: { visual: VisualOf<"gradientDescent"> }) {
  const { view, goal } = visual;
  const f = useMemo(() => parseExpression(visual.expression), [visual.expression]);
  const [rate, setRate] = useState(visual.learningRate.initial);
  const [history, setHistory] = useState(() => [pointAt(f, visual.initialX)]);

  const start = history[0];
  const now = history[history.length - 1];
  const steps = history.length - 1;
  const diverged = hasDiverged(now);
  const offChart =
    now.x < view.x.min || now.x > view.x.max || now.y < view.y.min || now.y > view.y.max;

  const clamp = (x: number) => Math.min(view.x.max, Math.max(view.x.min, x));
  const startAt = (x: number) => setHistory([pointAt(f, clamp(x))]);
  const run = (count: number) => setHistory((h) => descend(f, h, rate, count));

  // The goal has to be reached by descending, not by dropping the point on the answer.
  const met =
    goal &&
    Math.abs(start.x - goal.x) > goal.tolerance * 3 &&
    history.some((p, i) => i > 0 && i <= goal.maxSteps && Math.abs(p.x - goal.x) <= goal.tolerance);

  const drawn = history.filter((p) => !hasDiverged(p));

  return (
    <Frame
      title={visual.title}
      task={visual.task}
      goal={goal && { label: goal.label, met: Boolean(met) }}
    >
      <Chart view={view} label={`Gradient descent on ${visual.expression}`}>
        <Plot.OfX y={(x) => f.at(x)} color="var(--curve)" weight={2.5} />
        {drawn.slice(1).map((p, i) => (
          <Line.Segment
            key={i}
            point1={[drawn[i].x, drawn[i].y]}
            point2={[p.x, p.y]}
            color="var(--mover)"
            weight={1.5}
            opacity={0.6}
          />
        ))}
        {drawn.slice(0, -1).map((p, i) => (
          <Point key={i} x={p.x} y={p.y} color="var(--mover)" svgCircleProps={{ r: 4 }} />
        ))}
        {!diverged && (
          <MovablePoint
            point={[now.x, now.y]}
            color="var(--mover)"
            constrain={([x]) => [clamp(x), f.at(clamp(x))]}
            onMove={([x]) => startAt(x)}
          />
        )}
      </Chart>
      <div className="flex flex-wrap gap-2">
        <Button primary onClick={() => run(1)} disabled={diverged}>
          Take a step
        </Button>
        <Button onClick={() => run(10)} disabled={diverged}>
          Take 10 steps
        </Button>
        <Button onClick={() => startAt(start.x)} disabled={steps === 0}>
          Back to start
        </Button>
      </div>
      <Slider
        label="Learning rate"
        range={visual.learningRate}
        value={rate}
        onChange={(value) => {
          setRate(value);
          startAt(start.x);
        }}
      />
      <Slider
        label="Starting point"
        range={{ ...view.x, step: (view.x.max - view.x.min) / 240 }}
        value={start.x}
        onChange={startAt}
      />
      <Readouts
        items={[
          { label: "Steps", value: String(steps) },
          { label: "x", value: show(now.x) },
          { label: "Slope", value: show(now.slope) },
          { label: "Loss", value: show(now.y) },
        ]}
      />
      {(diverged || offChart) && (
        <p role="status" className="font-bold text-bad">
          {diverged
            ? "It blew up: each step landed further away than the last. Lower the learning rate."
            : "It overshot so far that it left the chart."}
        </p>
      )}
      <DataTable
        summary="Show every step as a table"
        head={["Step", "x", "Slope", "Loss"]}
        rows={history.map((p, i) => [String(i), show(p.x, 3), show(p.slope, 3), show(p.y, 3)])}
      />
    </Frame>
  );
}
