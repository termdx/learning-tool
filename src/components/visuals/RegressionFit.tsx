"use client";

import { Line, Plot, Point } from "mafs";
import { useState } from "react";
import { Button } from "@/components/ui";
import { fitStep, meanSquaredError, predict, type FitLine } from "@/lib/math/regression";
import type { VisualOf } from "@/lib/schemas/visual";
import { Chart, DataTable, Frame, Readouts, show, Slider } from "./parts";

export function RegressionFit({ visual }: { visual: VisualOf<"regressionFit"> }) {
  const { points, view, goal } = visual;
  const initial = { slope: visual.slope.initial, intercept: visual.intercept.initial };
  const [line, setLine] = useState<FitLine>(initial);
  const [steps, setSteps] = useState(0);
  const error = meanSquaredError(points, line);

  const move = (change: Partial<FitLine>) => {
    setLine((l) => ({ ...l, ...change }));
    setSteps(0);
  };
  const learn = (count: number) => {
    setLine((l) => {
      let next = l;
      for (let i = 0; i < count; i++) next = fitStep(points, next, visual.learningRate);
      return next;
    });
    setSteps((s) => s + count);
  };

  return (
    <Frame
      title={visual.title}
      task={visual.task}
      goal={goal && { label: goal.label, met: error < goal.errorBelow }}
    >
      <div>
        <p className="mb-1 text-base text-muted">{visual.yLabel}</p>
        <Chart view={view} label={`${visual.yLabel} against ${visual.xLabel}, with a line to fit`}>
          {points.map((p, i) => (
            <Line.Segment
              key={i}
              point1={[p.x, p.y]}
              point2={[p.x, predict(line, p.x)]}
              color="var(--mover)"
              weight={2}
              style="dashed"
            />
          ))}
          <Plot.OfX y={(x) => predict(line, x)} color="var(--curve)" weight={2.5} />
          {points.map((p, i) => (
            <Point key={i} x={p.x} y={p.y} color="var(--ink)" svgCircleProps={{ r: 5 }} />
          ))}
        </Chart>
        <p className="mt-1 text-right text-base text-muted">{visual.xLabel}</p>
        <p className="text-base text-muted">
          Dots are data, the solid line is the prediction, and dashed lines are the gaps.{" "}
          {visual.dataNote}
        </p>
      </div>
      <Slider
        label="Slope"
        range={visual.slope}
        value={line.slope}
        onChange={(slope) => move({ slope })}
      />
      <Slider
        label="Intercept"
        range={visual.intercept}
        value={line.intercept}
        onChange={(intercept) => move({ intercept })}
      />
      <div className="flex flex-wrap gap-2">
        <Button primary onClick={() => learn(1)}>
          One descent step
        </Button>
        <Button onClick={() => learn(50)}>50 descent steps</Button>
        <Button onClick={() => move(initial)}>Reset</Button>
      </div>
      <Readouts
        items={[
          { label: "Average squared error", value: show(error) },
          { label: "Descent steps", value: String(steps) },
        ]}
      />
      <DataTable
        summary="Show the data as a table"
        head={[visual.xLabel, visual.yLabel, "Predicted", "Gap"]}
        rows={points.map((p) => [
          show(p.x),
          show(p.y),
          show(predict(line, p.x)),
          show(p.y - predict(line, p.x)),
        ])}
      />
    </Frame>
  );
}
