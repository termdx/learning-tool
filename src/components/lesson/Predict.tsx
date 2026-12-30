"use client";

import { useState } from "react";
import { RichText } from "@/components/RichText";
import { Button } from "@/components/ui";
import type { Block } from "@/lib/schemas/lesson";

export function Predict({ block }: { block: Extract<Block, { type: "predict" }> }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <section aria-label="Make a prediction" className="rounded-lg bg-sunken p-4 sm:p-6">
      <p className="text-xl">
        <RichText text={block.prompt} />
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {block.options.map((option, i) => (
          <Button
            key={option}
            primary={picked === i}
            aria-pressed={picked === i}
            disabled={picked !== null && picked !== i}
            onClick={() => setPicked(i)}
          >
            {option}
          </Button>
        ))}
      </div>
      <div role="status">
        {picked !== null && (
          <p className="mt-4">
            <RichText text={block.reveal} />
          </p>
        )}
      </div>
    </section>
  );
}
