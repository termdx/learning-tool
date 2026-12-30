import Link from "next/link";
import { RichText, Tex } from "@/components/RichText";
import { VisualRenderer } from "@/components/visuals/VisualRenderer";
import type { Block, Lesson } from "@/lib/schemas/lesson";
import { Checks } from "./Checks";
import { Predict } from "./Predict";

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "visual":
      return <VisualRenderer visual={block.visual} />;
    case "predict":
      return <Predict block={block} />;
    case "text":
      return (
        <section className="space-y-4">
          {block.heading && (
            <h2 className="pt-4 text-3xl font-bold tracking-tight text-balance">{block.heading}</h2>
          )}
          {block.paragraphs.map((p) => (
            <p key={p}>
              <RichText text={p} />
            </p>
          ))}
          {block.tex && <Tex tex={block.tex} block />}
        </section>
      );
  }
}

export function LessonView({ lesson }: { lesson: Lesson }) {
  return (
    <main className="mx-auto max-w-2xl px-5 pt-8 pb-24">
      <Link href="/" className="text-base text-muted underline underline-offset-4">
        All lessons
      </Link>
      <header className="mt-10">
        <h1 className="text-5xl font-bold tracking-tight text-balance">{lesson.title}</h1>
        <p className="mt-6 text-2xl leading-snug">{lesson.hook}</p>
        <p className="mt-6 text-base text-muted">
          About {lesson.minutes} minutes. Helps to know: {lesson.assumes.join("; ").toLowerCase()}.
        </p>
      </header>
      <div className="mt-10 space-y-10">
        {lesson.blocks.map((block, i) => (
          <BlockView key={i} block={block} />
        ))}
        <Checks checks={lesson.checks} takeaways={lesson.takeaways} />
      </div>
    </main>
  );
}
