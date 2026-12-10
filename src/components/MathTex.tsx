"use client";
import katex from "katex";
import "katex/dist/katex.min.css";
import { texToSpeech } from "@/lib/mathSpeech";

/**
 * A LaTeX formula drawn with KaTeX (no raw HTML from the AI is used — KaTeX builds the markup itself,
 * with `trust: false`). Listen reads the hidden spoken version ("250 minus 200, divided by 200, times 100").
 */
export function MathTex({ tex, display = false }: { tex: string; display?: boolean }) {
  let html = "";
  try {
    html = katex.renderToString(tex.trim(), { displayMode: display, throwOnError: false, output: "html", strict: "ignore", trust: false });
  } catch { html = ""; }
  if (!html) return <code className="inline-code">{tex}</code>;
  const spoken = texToSpeech(tex);
  return display ? (
    <div data-read className="math-block my-2 overflow-x-auto rounded-lg border border-border/60 bg-panel-2/60 px-3 py-2">
      <span aria-hidden="true" data-no-read dangerouslySetInnerHTML={{ __html: html }} />
      <span className="sr-only">{spoken}</span>
    </div>
  ) : (
    <span className="math-inline">
      <span aria-hidden="true" data-no-read dangerouslySetInnerHTML={{ __html: html }} />
      <span className="sr-only">{spoken}</span>
    </span>
  );
}
