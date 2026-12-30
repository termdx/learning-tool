"use client";

import { useId, useState, type FormEvent } from "react";
import { RichText } from "@/components/RichText";
import { Button } from "@/components/ui";
import type { Question } from "@/lib/schemas/lesson";
import { computeAnswer } from "@/lib/content/validate";

interface Props<T extends Question["type"]> {
  question: Extract<Question, { type: T }>;
  onSolved: () => void;
}

function Feedback({ right, text }: { right: boolean; text: string }) {
  return (
    <p className="mt-3">
      <strong className={right ? "text-good" : "text-bad"}>
        {right ? "✓ Correct. " : "✗ Not quite. "}
      </strong>
      <RichText text={text} />
    </p>
  );
}

function ChoiceCard({ question, onSolved }: Props<"choice">) {
  const [picked, setPicked] = useState<number | null>(null);
  const name = useId();
  const choice = picked === null ? null : question.options[picked];
  return (
    <fieldset>
      <legend className="text-xl">
        <RichText text={question.prompt} />
      </legend>
      <div className="mt-3 space-y-1">
        {question.options.map((option, i) => (
          <label
            key={option.text}
            className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-2 hover:bg-sunken"
          >
            <input
              type="radio"
              name={name}
              checked={picked === i}
              onChange={() => {
                setPicked(i);
                if (option.correct) onSolved();
              }}
              className="size-5 accent-curve"
            />
            <span>
              <RichText text={option.text} />
            </span>
          </label>
        ))}
      </div>
      <div role="status">
        {choice && <Feedback right={choice.correct} text={choice.feedback} />}
      </div>
    </fieldset>
  );
}

function NumberCard({ question, onSolved }: Props<"number">) {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<"right" | "wrong" | "unreadable" | null>(null);
  const id = useId();

  const check = (event: FormEvent) => {
    event.preventDefault();
    // Accept a decimal comma and a typographic minus sign.
    const text = value.trim().replace(",", ".").replace("−", "-");
    const given = text === "" ? NaN : Number(text);
    if (!Number.isFinite(given)) return setResult("unreadable");
    const right = Math.abs(given - computeAnswer(question.answer)) <= question.tolerance;
    setResult(right ? "right" : "wrong");
    if (right) onSolved();
  };

  return (
    <form onSubmit={check}>
      <label htmlFor={id} className="text-xl">
        <RichText text={question.prompt} />
      </label>
      <div className="mt-3 flex gap-2">
        <input
          id={id}
          inputMode="text"
          autoComplete="off"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setResult(null);
          }}
          className="min-h-11 w-36 rounded-md border border-control bg-surface px-3 tabular-nums"
        />
        <Button type="submit">Check answer</Button>
      </div>
      <div role="status">
        {result === "unreadable" && <p className="mt-3">Enter a number, such as 1.5.</p>}
        {result === "right" && <Feedback right text={question.explanation} />}
        {result === "wrong" && <Feedback right={false} text={question.hint} />}
      </div>
    </form>
  );
}

export function QuestionCard({
  question,
  onSolved,
}: {
  question: Question;
  onSolved: () => void;
}) {
  return question.type === "choice" ? (
    <ChoiceCard question={question} onSolved={onSolved} />
  ) : (
    <NumberCard question={question} onSolved={onSolved} />
  );
}
