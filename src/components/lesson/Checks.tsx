"use client";

import { useState } from "react";
import { RichText } from "@/components/RichText";
import type { Lesson } from "@/lib/schemas/lesson";
import { QuestionCard } from "./QuestionCard";

export function Checks({ checks, takeaways }: Pick<Lesson, "checks" | "takeaways">) {
  const [solved, setSolved] = useState<string[]>([]);
  const finished = solved.length === checks.length;
  return (
    <section aria-labelledby="checks" className="border-t border-rule pt-10">
      <h2 id="checks" className="text-3xl font-bold tracking-tight">
        Check yourself
      </h2>
      <p className="mt-2 text-muted">
        {solved.length} of {checks.length} solved. You can try each one as often as you like.
      </p>
      <ol className="mt-8 space-y-10">
        {checks.map((question) => (
          <li key={question.id}>
            <QuestionCard
              question={question}
              onSolved={() =>
                setSolved((ids) => (ids.includes(question.id) ? ids : [...ids, question.id]))
              }
            />
          </li>
        ))}
      </ol>
      <div role="status">
        {finished && (
          <div className="mt-12 rounded-lg bg-sunken p-4 sm:p-6">
            <h2 className="text-2xl font-bold">Lesson complete. Keep these:</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {takeaways.map((item) => (
                <li key={item}>
                  <RichText text={item} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
