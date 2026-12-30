"use client";

import { useState } from "react";
import { RichText, Tex } from "@/components/RichText";
import { Button } from "@/components/ui";
import type { VisualOf } from "@/lib/schemas/visual";
import { Frame } from "./parts";

const cellLook = {
  idle: "border-control",
  active: "border-mover border-3 font-bold",
  done: "border-rule text-muted line-through",
};
const cellMeaning = { idle: "", active: " (looking here)", done: " (ruled out)" };

export function StepThrough({ visual }: { visual: VisualOf<"stepThrough"> }) {
  const [shown, setShown] = useState(1);
  const { steps } = visual;

  return (
    <Frame title={visual.title} task={visual.task}>
      <ol aria-live="polite" className="space-y-5">
        {steps.slice(0, shown).map((step, i) => (
          <li key={i} className="flex gap-4">
            <span className="w-5 shrink-0 font-bold tabular-nums text-muted">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p>
                <RichText text={step.caption} />
              </p>
              {step.tex && <Tex tex={step.tex} block />}
              {step.cells && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {step.cells.map((cell, j) => (
                    <li
                      key={j}
                      className={`grid h-12 min-w-12 place-items-center rounded-md border px-2 tabular-nums ${cellLook[cell.state]}`}
                    >
                      <span>
                        {cell.value}
                        <span className="sr-only">{cellMeaning[cell.state]}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-2">
        <Button primary onClick={() => setShown((n) => n + 1)} disabled={shown === steps.length}>
          Next step
        </Button>
        <Button onClick={() => setShown(1)} disabled={shown === 1}>
          Start again
        </Button>
        <span className="ml-2 text-base text-muted">
          {shown} of {steps.length}
        </span>
      </div>
    </Frame>
  );
}
