import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/lesson/LessonView";
import { getLesson, lessons } from "@/lib/content/lessons";

export function generateStaticParams() {
  return lessons.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/lessons/[id]">): Promise<Metadata> {
  const lesson = getLesson((await params).id);
  return { title: lesson?.title, description: lesson?.objective };
}

export default async function LessonPage({ params }: PageProps<"/lessons/[id]">) {
  const lesson = getLesson((await params).id);
  if (!lesson) notFound();
  return <LessonView lesson={lesson} />;
}
