"use client";
import { Fragment, type ReactNode } from "react";
import { CodeBlock } from "./CodeBlock";
import { MermaidView } from "./MermaidView";
import { ImportantNote, ListenButton } from "./Speak";
import { usePrefs } from "./Prefs";
import { normalizeMd } from "@/lib/mdNormalize";
import { fenceLooseBlocks } from "@/lib/ai/lessonParts";
import { Flashcards, parseCards, parseQuiz, Quiz } from "./StudyBlocks";
import { MathTex } from "./MathTex";

export { normalizeMd };

/**
 * Safe Markdown renderer (no raw HTML is ever injected).
 * Supports: fenced code (``` / ~~~, indented, with language, unclosed), headings, lists
 * (ordered/unordered, nested, multi-line items, code inside items), blockquotes, tables,
 * horizontal rules, bold, italic, strikethrough, inline code, links and bare URLs.
 */

// ---------------------------------------------------------------- inline

const INLINE_RE = /(`+)([\s\S]*?[^`])\1(?!`)|\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~|\*([^*\s][^*]*?)\*|(?<![\w])_([^_\s][^_]*?)_(?![\w])|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"])/g;

/** Inline formulas: \( … \), a one-line \[ … \], or $ … $ that really is math (has \, ^, _ or {). */
const MATH_INLINE = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]|\$([^$\n]*[\\^_{][^$\n]*)\$/g;
/** A line that opens a display formula: "\[", "$$", or a lone "[" (the AI sometimes drops the backslash). */
const MATH_OPEN = /^\s*(\\\[|\$\$|\[\s*$)/;

export function renderInline(text: string, keyPrefix = "i"): ReactNode[] {
  if (!/\\\(|\\\[|\$/.test(text)) return renderPlainInline(text, keyPrefix);
  const out: ReactNode[] = [];
  let last = 0, k = 0;
  for (const m of text.matchAll(MATH_INLINE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(...renderPlainInline(text.slice(last, idx), `${keyPrefix}-t${k}`));
    out.push(<MathTex key={`${keyPrefix}-m${k++}`} tex={m[1] ?? m[2] ?? m[3] ?? ""} />);
    last = idx + m[0].length;
  }
  if (last < text.length) out.push(...renderPlainInline(text.slice(last), `${keyPrefix}-t${k}`));
  return out;
}

function renderPlainInline(text: string, keyPrefix = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(INLINE_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(text.slice(last, idx));
    const key = `${keyPrefix}-${k++}`;
    if (m[1]) out.push(<code key={key} className="inline-code">{m[2]!.trim() || m[2]}</code>);
    else if (m[3] || m[4]) out.push(<strong key={key}>{renderInline(m[3] ?? m[4]!, key)}</strong>);
    else if (m[5]) out.push(<del key={key}>{renderInline(m[5], key)}</del>);
    else if (m[6] || m[7]) out.push(<em key={key}>{renderInline(m[6] ?? m[7]!, key)}</em>);
    else if (m[8]) out.push(<a key={key} href={m[9]} target="_blank" rel="noopener noreferrer" className="text-accent underline">{renderInline(m[8], key)}</a>);
    else if (m[10]) out.push(<a key={key} href={m[10]} target="_blank" rel="noopener noreferrer" className="break-all text-accent underline">{m[10]}</a>);
    last = idx + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Inline-only Markdown for short texts (lesson explanations, bullet points, titles). */
export function InlineMd({ text, className }: { text: string; className?: string }) {
  return <span className={className}>{renderInline(text)}</span>;
}

// ---------------------------------------------------------------- blocks

const FENCE = /^(\s*)(`{3,}|~{3,})\s*([\w#+.-]*)\s*$/;
const LIST_ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const HEADING = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
const HR = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
const TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

type Ctx = { k: number; speak?: boolean };

/** Reads a display formula starting at line i; null when it is not one (then the line is normal text). */
function readMathBlock(lines: string[], i: number): { tex: string; next: number } | null {
  const first = lines[i]!.trim();
  const one = /^\\\[([\s\S]+)\\\]$/.exec(first) ?? /^\$\$([\s\S]+)\$\$$/.exec(first);
  if (one) return { tex: one[1]!, next: i + 1 };
  const kind = first.startsWith("\\[") ? "\\]" : first.startsWith("$$") ? "$$" : first === "[" ? "]" : null;
  if (!kind) return null;
  const body: string[] = [first.slice(kind === "]" ? 1 : 2)];
  for (let j = i + 1; j < lines.length && j < i + 40; j++) {
    const l = lines[j]!;
    const at = kind === "]" ? (l.trim() === "]" ? l.indexOf("]") : -1) : l.indexOf(kind);
    if (at >= 0) {
      body.push(l.slice(0, at));
      const tex = body.join("\n").trim();
      // a bare [ … ] only counts as a formula when it holds LaTeX commands
      if (!tex || (kind === "]" && !/\\[a-zA-Z]/.test(tex))) return null;
      return { tex, next: j + 1 };
    }
    body.push(l);
  }
  return null;
}

function isBlockStart(line: string): boolean {
  return FENCE.test(line) || HEADING.test(line) || HR.test(line) || /^\s*>/.test(line) || LIST_ITEM.test(line) || MATH_OPEN.test(line);
}

function splitRow(row: string): string[] {
  return row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
}

function parseBlocks(lines: string[], ctx: Ctx): ReactNode[] {
  const out: ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) { i++; continue; }
    if (/^\s*<!--.*-->\s*$/.test(line)) { i++; continue; }   // HTML comments (e.g. notebook markers) are never shown

    // fenced code (allows indentation, closes on same fence char; unclosed → rest of text)
    const fence = FENCE.exec(line);
    if (fence) {
      const indent = fence[1]!.length;
      const marker = fence[2]![0]!;
      const len = fence[2]!.length;
      const code: string[] = [];
      i++;
      while (i < lines.length) {
        const l = lines[i]!;
        const close = new RegExp(`^\\s*\\${marker}{${len},}\\s*$`).test(l);
        if (close) { i++; break; }
        code.push(indent ? l.replace(new RegExp(`^ {0,${indent}}`), "") : l);
        i++;
      }
      const body = code.join("\n").replace(/\s+$/, "");
      const lang = (fence[3] ?? "").toLowerCase();
      // the AI teacher's study blocks are interactive everywhere (AI box, notebook, notes)
      if (lang === "flashcards") { const cards = parseCards(body); if (cards.length) { out.push(<Flashcards key={ctx.k++} cards={cards} />); continue; } }
      if (lang === "quiz") { const questions = parseQuiz(body); if (questions.length) { out.push(<Quiz key={ctx.k++} questions={questions} />); continue; } }
      if (lang === "mermaid") {
        out.push(
          <div key={ctx.k++} className="my-2">
            <MermaidView source={body} />
            <details className="mt-1 text-xs text-muted"><summary className="cursor-pointer">Diagram source</summary><CodeBlock code={body} lang="mermaid" /></details>
          </div>,
        );
      } else {
        out.push(<CodeBlock key={ctx.k++} code={body} lang={fence[3]} />);
      }
      continue;
    }

    // display formula: \[ … \] or $$ … $$ (one line or several), or a bare [ … ] block holding LaTeX
    if (MATH_OPEN.test(line)) {
      const math = readMathBlock(lines, i);
      if (math) { out.push(<MathTex key={ctx.k++} tex={math.tex} display />); i = math.next; continue; }
    }

    const h = HEADING.exec(line);
    if (h) {
      const level = h[1]!.length;
      const content = renderInline(h[2]!, `h${ctx.k}`);
      const cls = level === 1 ? "md-h1" : level === 2 ? "md-h2" : level === 3 ? "md-h3" : "md-h4";
      const tag = level <= 2 ? <h2 className={cls}>{content}</h2> : level === 3 ? <h3 className={cls}>{content}</h3> : <h4 className={cls}>{content}</h4>;
      i++;
      if (level < 3 || !ctx.speak) { out.push(<Fragment key={ctx.k++}>{tag}</Fragment>); continue; }
      // a sub-heading ("### Rule 1 …") and everything under it, with its own 🔊 that reads only this part
      const start = i;
      let inFence = false;
      while (i < lines.length) {
        const l = lines[i]!;
        if (FENCE.test(l)) inFence = !inFence;
        else if (!inFence) { const hh = HEADING.exec(l); if (hh && hh[1]!.length <= level) break; }
        i++;
      }
      const inner = parseBlocks(lines.slice(start, i), ctx);
      out.push(
        <section key={ctx.k++} className="md-sub">
          <div className="flex items-center justify-between gap-2">{tag}<ListenButton readClosest="section" size="xs" variant="icon" /></div>
          {inner}
        </section>,
      );
      continue;
    }

    if (HR.test(line)) { out.push(<hr key={ctx.k++} className="my-3 border-border" />); i++; continue; }

    if (/^\s*>/.test(line)) {
      const quote: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i]!)) quote.push(lines[i++]!.replace(/^\s*>\s?/, ""));
      out.push(<blockquote key={ctx.k++} className="important-note my-2 rounded-md border-l-4 px-3 py-1">{parseBlocks(quote, ctx)}</blockquote>);
      continue;
    }

    // table: header row + separator row
    if (line.includes("|") && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1]!)) {
      const head = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i]!.includes("|") && lines[i]!.trim()) rows.push(splitRow(lines[i++]!));
      out.push(
        <div key={ctx.k++} className="my-2 overflow-x-auto">
          <table className="md-table">
            <thead><tr>{head.map((c, j) => <th key={j}>{renderInline(c, `th${j}`)}</th>)}</tr></thead>
            <tbody>{rows.map((r, ri) => <tr key={ri}>{head.map((_, j) => <td key={j}>{renderInline(r[j] ?? "", `td${ri}-${j}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
      continue;
    }

    // lists (nested by indentation; item bodies may contain code fences / paragraphs)
    const li = LIST_ITEM.exec(line);
    if (li) {
      const baseIndent = li[1]!.length;
      const ordered = /\d/.test(li[2]!);
      const start = ordered ? parseInt(li[2]!, 10) : undefined;
      const items: string[][] = [];
      while (i < lines.length) {
        const l = lines[i]!;
        const m = LIST_ITEM.exec(l);
        if (m && m[1]!.length === baseIndent && /\d/.test(m[2]!) === ordered) {
          items.push([m[3]!]);
          i++;
          continue;
        }
        if (!items.length) break;
        if (!l.trim()) {
          // blank line: continue the list only if the next non-blank line is indented or another item
          const next = lines.slice(i + 1).find((x) => x.trim());
          const nm = next ? LIST_ITEM.exec(next) : null;
          const nextIndent = next ? next.length - next.trimStart().length : 0;
          if (next && (nextIndent > baseIndent || (nm && nm[1]!.length === baseIndent && /\d/.test(nm[2]!) === ordered))) {
            items[items.length - 1]!.push("");
            i++;
            continue;
          }
          break;
        }
        const indent = l.length - l.trimStart().length;
        if (indent > baseIndent || (!isBlockStart(l) && items[items.length - 1]!.at(-1) !== "")) {
          items[items.length - 1]!.push(l.slice(Math.min(indent, baseIndent + 2)));
          i++;
          continue;
        }
        break;
      }
      const children = items.map((body, j) => {
        const simple = body.length === 1;
        return <li key={j}>{simple ? renderInline(body[0]!, `li${ctx.k}-${j}`) : parseBlocks(body, ctx)}</li>;
      });
      out.push(ordered ? <ol key={ctx.k++} start={start}>{children}</ol> : <ul key={ctx.k++}>{children}</ul>);
      continue;
    }

    // paragraph
    const para: string[] = [];
    while (i < lines.length && lines[i]!.trim() && !isBlockStart(lines[i]!) && !(lines[i]!.includes("|") && i + 1 < lines.length && TABLE_SEP.test(lines[i + 1]!))) para.push(lines[i++]!.trim());
    if (para.length) {
      out.push(<p key={ctx.k++}>{para.map((p, j) => <Fragment key={j}>{j > 0 && <br />}{renderInline(p, `p${ctx.k}-${j}`)}</Fragment>)}</p>);
    } else {
      out.push(<p key={ctx.k++}>{renderInline(lines[i]!.trim(), `p${ctx.k}`)}</p>); // a line that only looked like a block start
      i++;
    }
  }
  return out;
}

/** Sections whose heading matches this are shown in a yellow “Important” box. */
const IMPORTANT_HEADING = /common mistakes|mistakes|pitfalls?|important|remember|warning|caution|gotchas?|\bnotes?\b|\btips?\b|ध्यान|ज़रूरी/i;

/** "Write this in your notebook" (AI teacher) → a framed box in the theme colour. Checked before IMPORTANT_HEADING. */
const NOTEBOOK_HEADING = /notebook|नोटबुक|नोट\s*बुक/i;

/** Hindi labels for the standard lesson headings (shown next to the English heading). */
export const HEADING_HI: Record<string, string> = {
  "how it works": "यह कैसे काम करता है",
  syntax: "सिंटैक्स (लिखने का तरीका)",
  examples: "उदाहरण",
  "when to use": "कब इस्तेमाल करें",
  "when to use this knowledge": "कब इस्तेमाल करें",
  benefits: "फ़ायदे",
  "common mistakes": "आम गलतियाँ — ध्यान दें",
  "interview answer": "इंटरव्यू में ऐसे जवाब दें",
};

type Section = { heading: string | null; level: number; body: string[] };

/** Splits Markdown into heading sections (headings inside code fences are ignored). */
export function splitSections(text: string): Section[] {
  const lines = (text ?? "").replace(/\r\n?/g, "\n").split("\n");
  const out: Section[] = [{ heading: null, level: 0, body: [] }];
  let fence: string | null = null;
  for (const line of lines) {
    const f = FENCE.exec(line);
    if (f) fence = fence ? (line.trim().startsWith(fence) ? null : fence) : f[2]!.slice(0, 3);
    const h = !fence && !f ? /^\s{0,3}(#{2,3})\s+(.*?)\s*#*\s*$/.exec(line) : null;
    if (h) out.push({ heading: h[2]!, level: h[1]!.length, body: [] });
    else out[out.length - 1]!.body.push(line);
  }
  return out.filter((s) => s.heading || s.body.some((l) => l.trim()));
}

/** The notebook section's own "### Rule 1 …" sub-headings stay inside its box (until the next "##" heading). */
export function keepNotebookTogether(sections: Section[]): Section[] {
  const out: Section[] = [];
  let box: Section | null = null;
  for (const s of sections) {
    if (box && s.heading && s.level === 3) { box.body.push("", `### ${s.heading}`, ...s.body); continue; }
    box = null;
    const copy = { ...s, body: [...s.body] };
    if (s.heading && s.level <= 2 && NOTEBOOK_HEADING.test(s.heading)) box = copy;
    out.push(copy);
  }
  return out;
}

export function Markdown({ text: raw, speak = true }: { text: string; speak?: boolean }) {
  const { prefs } = usePrefs();
  const text = fenceLooseBlocks(normalizeMd(raw));
  const sections = keepNotebookTogether(splitSections(text));
  const hasHeadings = sections.some((s) => s.heading);
  const ctx: Ctx = { k: 0, speak };
  return (
    <div className="prose-lite text-sm">
      {sections.map((s, i) => {
        const body = parseBlocks(s.body, ctx);
        if (!s.heading) {
          return (
            <Fragment key={i}>
              {speak && !hasHeadings && text.length > 160 && <div className="float-right ml-2" data-no-read><ListenButton text={text} readClosest=".prose-lite" size="xs" /></div>}
              {body}
            </Fragment>
          );
        }
        const hi = HEADING_HI[s.heading.toLowerCase().replace(/[:.]$/, "")];
        const showHi = !!hi && prefs.lang === "hi";
        // Hindi mode: Hindi heading first, the English term small next to it
        const title = showHi
          ? <>{hi}<span className="ml-2 text-xs font-normal opacity-70">· {renderInline(s.heading, `sh${i}`)}</span></>
          : <>{renderInline(s.heading, `sh${i}`)}</>;
        const say = `${showHi ? hi : s.heading}. ${s.body.join("\n")}`;
        if (NOTEBOOK_HEADING.test(s.heading)) {
          return (
            <section key={i} className="notebook-box">
              <div className="flex items-center justify-between gap-2">
                <h2 className="md-h2">{title}</h2>
                {speak && <ListenButton text={say} readClosest="section" size="xs" variant="icon" />}
              </div>
              {body}
            </section>
          );
        }
        if (IMPORTANT_HEADING.test(s.heading)) {
          return <ImportantNote key={i} className="my-3" title={title} speakText={speak ? say : undefined}>{body}</ImportantNote>;
        }
        const H = s.level <= 2 ? "h2" : "h3";
        return (
          <section key={i}>
            <div className="flex items-center justify-between gap-2">
              <H className={s.level <= 2 ? "md-h2" : "md-h3"}>{title}</H>
              {speak && <ListenButton text={say} readClosest="section" size="xs" variant="icon" />}
            </div>
            {body}
          </section>
        );
      })}
    </div>
  );
}
