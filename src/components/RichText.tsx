import katex from "katex";
import { Fragment } from "react";

/** Renders **bold** and $inline maths$. Everything else stays plain text. */
export function RichText({ text }: { text: string }) {
  return text.split("$").map((part, i) =>
    i % 2 === 1 ? (
      <Tex key={i} tex={part} />
    ) : (
      <Fragment key={i}>
        {part
          .split("**")
          .map((piece, j) => (j % 2 === 1 ? <strong key={j}>{piece}</strong> : piece))}
      </Fragment>
    ),
  );
}

export function Tex({ tex, block = false }: { tex: string; block?: boolean }) {
  // KaTeX escapes its input, and `trust` is off by default, so this HTML is safe.
  const html = katex.renderToString(tex, { displayMode: block, throwOnError: false });
  const Tag = block ? "div" : "span";
  return <Tag dangerouslySetInnerHTML={{ __html: html }} />;
}
