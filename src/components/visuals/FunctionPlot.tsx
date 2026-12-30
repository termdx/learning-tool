"use client";

import { Plot, Point } from "mafs";
import { useMemo, useState } from "react";
import { Tex } from "@/components/RichText";
import { parseExpression } from "@/lib/math/expression";
import type { VisualOf } from "@/lib/schemas/visual";
import { Chart, Frame, Slider } from "./parts";

export function FunctionPlot({ visual }: { visual: VisualOf<"functionPlot"> }) {
  const { expression, sliders, view, goal } = visual;
  const f = useMemo(
    () =>
      parseExpression(
        expression,
        sliders.map((s) => s.name),
      ),
    [expression, sliders],
  );
  const [params, setParams] = useState(() =>
    Object.fromEntries(sliders.map((s) => [s.name, s.range.initial])),
  );
  const met = goal && Math.abs(f.at(goal.through.x, params) - goal.through.y) <= goal.tolerance;

  return (
    <Frame
      title={visual.title}
      task={visual.task}
      goal={goal && { label: goal.label, met: Boolean(met) }}
    >
      <Tex tex={`y = ${f.tex}`} block />
      <Chart view={view} label={`Graph of y = ${expression}`}>
        <Plot.OfX y={(x) => f.at(x, params)} color="var(--curve)" weight={2.5} />
        {goal && (
          <Point
            x={goal.through.x}
            y={goal.through.y}
            color="var(--target)"
            svgCircleProps={{ r: 7 }}
          />
        )}
      </Chart>
      {sliders.map((s) => (
        <Slider
          key={s.name}
          label={s.label}
          range={s.range}
          value={params[s.name]}
          onChange={(value) => setParams((p) => ({ ...p, [s.name]: value }))}
        />
      ))}
    </Frame>
  );
}
