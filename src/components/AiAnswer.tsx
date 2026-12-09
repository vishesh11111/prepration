"use client";
import { Markdown } from "./Markdown";
import { parseCards, parseQuiz, type Card, type Question } from "./StudyBlocks";

export { parseCards, parseQuiz };

/**
 * An AI teacher answer: normal Markdown, plus two interactive blocks the exam teacher writes —
 *   ```flashcards  (one "front :: back" per line)   → tap-to-flip cards
 *   ```quiz        (Q: / A)–D) / Answer: X | reason) → tap an option, see right or wrong and why
 */
type Part = { kind: "md"; text: string } | { kind: "cards"; cards: Card[] } | { kind: "quiz"; questions: Question[] };

export function splitAnswer(text: string): Part[] {
  const parts: Part[] = [];
  const re = /```(flashcards|quiz)[^\n]*\n([\s\S]*?)(?:```|$)/gi; // an unclosed block at the end still counts
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) parts.push({ kind: "md", text: text.slice(last, m.index) });
    const kind = m[1]!.toLowerCase();
    if (kind === "flashcards") { const cards = parseCards(m[2]!); parts.push(cards.length ? { kind: "cards", cards } : { kind: "md", text: m[0] }); }
    else { const questions = parseQuiz(m[2]!); parts.push(questions.length ? { kind: "quiz", questions } : { kind: "md", text: m[0] }); }
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ kind: "md", text: text.slice(last) });
  return parts.filter((p) => p.kind !== "md" || p.text.trim());
}

const NOTEBOOK_H2 = /^##\s+.*(notebook|नोटबुक|नोट\s*बुक)/i;

/**
 * Main headings the student copies: a "# title" on top of a full lesson answer, and a page title
 * ("#### 📒 …") as the first line of the notebook section — added when the AI left them out.
 */
export function withTitles(text: string, title?: string): string {
  if (!title?.trim()) return text;
  const lines = text.split(String.fromCharCode(10));
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^\s*```/.test(lines[i]!)) inFence = !inFence;
    if (inFence || !NOTEBOOK_H2.test(lines[i]!)) continue;
    const next = lines.slice(i + 1).find((l) => l.trim());
    if (!next || !/^####\s/.test(next)) lines.splice(i + 1, 0, "", `#### 📒 ${title}`, "");
    break;
  }
  const full = lines.filter((l) => /^##\s/.test(l)).length >= 3;
  if (full && !lines.some((l) => /^#\s/.test(l))) lines.unshift(`# ${title}`, "");
  return lines.join(String.fromCharCode(10));
}

/** An AI answer: Markdown (which also draws the flashcards and quiz) with the lesson's main headings added. */
export function AiAnswer({ text, title }: { text: string; title?: string }) {
  return <Markdown text={withTitles(text, title)} speak={false} />;
}
