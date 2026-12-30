import type { Metadata } from "next";
import { VisualRenderer } from "@/components/visuals/VisualRenderer";
import { gallery } from "@/lib/content/gallery";
import { lessons } from "@/lib/content/lessons";

export const metadata: Metadata = { title: "Visual gallery", robots: { index: false } };

export default function Gallery() {
  const used = lessons.flatMap((l) =>
    l.blocks.flatMap((b) => (b.type === "visual" ? [b.visual] : [])),
  );
  return (
    <main className="mx-auto max-w-3xl space-y-12 px-5 py-16">
      <h1 className="text-4xl font-bold tracking-tight">Visual gallery</h1>
      {[...gallery, ...used].map((visual) => (
        <VisualRenderer key={visual.title} visual={visual} />
      ))}
    </main>
  );
}
