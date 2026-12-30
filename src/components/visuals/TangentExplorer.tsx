"use client";

import { Line, MovablePoint, Plot } from "mafs";
import { useMemo, useState } from "react";
import { parseExpression } from "@/lib/math/expression";
import type { VisualOf } from "@/lib/schemas/visual";
import { Chart, Frame, Readouts, show, Slider } from "./parts";

export function TangentExplorer({ visual }: { visual: VisualOf<"tangentExplorer"> }) {
  const { view, goal } = visual;
  const f = useMemo(() => parseExpression(visual.expression), [visual.expression]);
  const [x, setX] = useState(visual.initialX);
  const clamp = (value: number) => Math.min(view.x.max, Math.max(view.x.min, value));
  const y = f.at(x);
  const slope = f.slopeAt(x);
  const drawable = Number.isFinite(y) && Number.isFinite(slope);
  const met = goal && Math.abs(slope - goal.slope) <= goal.tolerance;
  const flat = Math.abs(slope) <= (goal?.tolerance ?? 0.05);

  return (
    <Frame
      title={visual.title}
      task={visual.task}
      goal={goal && { label: goal.label, met: Boolean(met) }}
    >
      <Chart view={view} label={`Graph of ${visual.expression} with a movable tangent line`}>
        <Plot.OfX y={(at) => f.at(at)} color="var(--curve)" weight={2.5} />
        {drawable && (
          <>
            <Line.PointSlope point={[x, y]} slope={slope} color="var(--mover)" weight={2} />
            <MovablePoint
              point={[x, y]}
              color="var(--mover)"
              constrain={([at]) => [clamp(at), f.at(clamp(at))]}
              onMove={([at]) => setX(at)}
            />
          </>
        )}
      </Chart>
      <Slider
        label="Position x"
        range={{ ...view.x, step: (view.x.max - view.x.min) / 240 }}
        value={x}
        onChange={setX}
      />
      <Readouts
        items={[
          { label: "Slope here", value: show(slope) },
          {
            label: "The ground",
            value: !drawable
              ? "has no slope here"
              : flat
                ? "is flat"
                : slope > 0
                  ? "rises to the right"
                  : "falls to the right",
          },
        ]}
      />
    </Frame>
  );
}
