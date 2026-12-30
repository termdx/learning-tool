"use client";

import { Coordinates, Mafs } from "mafs";
import { useId, type ReactNode } from "react";
import type { SliderRange, View } from "@/lib/schemas/visual";

/** Formats a number for reading: short, with a real minus sign. */
export function show(value: number, digits = 2) {
  if (!Number.isFinite(value)) return "undefined";
  const rounded = Number(value.toFixed(digits));
  const text =
    Math.abs(rounded) >= 1e5 ? rounded.toExponential(1) : String(rounded === 0 ? 0 : rounded);
  return text.replace("-", "−");
}

export function Frame({
  title,
  task,
  goal,
  children,
}: {
  title: string;
  task: string;
  goal?: { label: string; met: boolean };
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="rounded-lg border border-rule p-4 sm:p-6">
      <h3 id={id} className="text-xl font-bold">
        {title}
      </h3>
      <p className="mt-1">{task}</p>
      <div className="mt-4 space-y-4">{children}</div>
      {goal && (
        <p
          role="status"
          className={`mt-4 border-t border-rule pt-4 font-bold ${goal.met ? "text-good" : ""}`}
        >
          {goal.met ? "✓ Done: " : "Goal: "}
          {goal.label}
        </p>
      )}
    </section>
  );
}

/** Roughly six gridlines, on round numbers. */
function gridSpacing({ min, max }: { min: number; max: number }) {
  const raw = (max - min) / 6;
  const size = 10 ** Math.floor(Math.log10(raw));
  return size * ([1, 2, 5, 10].find((m) => m * size >= raw) ?? 10);
}

/** Labels gridlines, skipping zero and any so close to the edge that they'd be cut off. */
function axisLabel({ min, max }: { min: number; max: number }) {
  const margin = (max - min) * 0.04;
  return (n: number) => (n === 0 || n < min + margin || n > max - margin ? "" : show(n));
}

export function Chart({
  view,
  label,
  children,
}: {
  view: View;
  label: string;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className="overflow-hidden rounded-md border border-rule">
      <Mafs
        height={340}
        pan={false}
        zoom={false}
        preserveAspectRatio={false}
        viewBox={{ x: [view.x.min, view.x.max], y: [view.y.min, view.y.max], padding: 0 }}
      >
        <Coordinates.Cartesian
          subdivisions={false}
          xAxis={{ lines: gridSpacing(view.x), labels: axisLabel(view.x) }}
          yAxis={{ lines: gridSpacing(view.y), labels: axisLabel(view.y) }}
        />
        {children}
      </Mafs>
    </div>
  );
}

export function Slider({
  label,
  range,
  value,
  onChange,
}: {
  label: string;
  range: Omit<SliderRange, "initial">;
  value: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex justify-between gap-4 text-base">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="font-bold tabular-nums">
          {show(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={range.min}
        max={range.max}
        step={range.step}
        value={value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
        className="h-8 w-full cursor-pointer"
      />
    </div>
  );
}

export function Readouts({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-2">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-base text-muted">{item.label}</dt>
          <dd className="text-xl font-bold tabular-nums">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DataTable({
  summary,
  head,
  rows,
}: {
  summary: string;
  head: string[];
  rows: string[][];
}) {
  return (
    <details className="text-base">
      <summary className="cursor-pointer py-1 text-muted">{summary}</summary>
      <div className="mt-2 max-h-64 overflow-auto" tabIndex={0} role="group" aria-label={summary}>
        <table className="w-full text-left tabular-nums">
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col" className="border-b border-rule py-1 pr-4">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j} className="border-b border-rule py-1 pr-4">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
