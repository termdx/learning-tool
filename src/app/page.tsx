import Link from "next/link";
import { lessons } from "@/lib/content/lessons";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="text-4xl font-bold tracking-tight">Lessons</h1>
      <ul className="mt-8 divide-y divide-rule border-y border-rule">
        {lessons.map((lesson) => (
          <li key={lesson.id} className="py-6">
            <Link
              href={`/lessons/${lesson.id}`}
              className="text-2xl font-bold underline decoration-curve decoration-2 underline-offset-4"
            >
              {lesson.title}
            </Link>
            <p className="mt-2 text-muted">{lesson.objective}</p>
            <p className="mt-1 text-base text-muted">About {lesson.minutes} minutes</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
