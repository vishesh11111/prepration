"use client";
import { useState } from "react";
import clsx from "clsx";
import { Markdown } from "./Markdown";
import { useT } from "./Prefs";
import { fenceLooseBlocks } from "@/lib/ai/lessonParts";

/**
 * An AI teacher answer: normal Markdown, plus two interactive blocks the exam teacher writes —
 *   ```flashcards  (one "front :: back" per line)   → tap-to-flip cards
 *   ```quiz        (Q: / A)–D) / Answer: X | reason) → tap an option, see right or wrong and why
 */
type Card = { front: string; back: string };
type Question = { q: string; options: string[]; answer: number; reason: string; tag?: string };
type Part = { kind: "md"; text: string } | { kind: "cards"; cards: Card[] } | { kind: "quiz"; questions: Question[] };

export function parseCards(body: string): Card[] {
  return body.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.includes("::")).map((l) => {
    const i = l.indexOf("::");
    return { front: l.slice(0, i).replace(/^[-*\d.)\s]+/, "").trim(), back: l.slice(i + 2).trim() };
  }).filter((c) => c.front && c.back);
}

export function parseQuiz(body: string): Question[] {
  const out: Question[] = [];
  for (const chunk of body.split(/\n\s*\n/)) {
    const lines = chunk.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const qLine = lines.find((l) => /^(Q\d*[:.)]|\d+[.)])\s*/i.test(l));
    const opts = lines.filter((l) => /^[A-E][).:]\s+/.test(l)).map((l) => l.replace(/^[A-E][).:]\s+/, ""));
    const ans = lines.find((l) => /^(Answer|Ans|उत्तर)\s*[:：]/i.test(l));
    if (!qLine || opts.length < 2 || !ans) continue;
    const m = /[:：]\s*\(?([A-E])\)?\s*(?:[|—–-]\s*)?(.*)$/i.exec(ans);
    if (!m) continue;
    const answer = "ABCDE".indexOf(m[1]!.toUpperCase());
    if (answer >= opts.length) continue;
    let q = qLine.replace(/^(Q\d*[:.)]|\d+[.)])\s*/i, "");
    // "[IBPS SO · Prelims · Error spotting · Moderate · 40 s] question" → tag shown as a chip
    const tm = /^\[([^\]]{2,120})\]\s*/.exec(q);
    const tag = tm ? tm[1]!.trim() : undefined;
    if (tm) q = q.slice(tm[0].length);
    // lines between the question and the options (e.g. "(A) Each of the boys / (B) have done …") belong to the question
    const qi = lines.indexOf(qLine), oi = lines.findIndex((l) => /^[A-E][).:]\s+/.test(l));
    if (oi > qi + 1) q = [q, ...lines.slice(qi + 1, oi)].join(String.fromCharCode(10));
    out.push({ q, options: opts, answer, reason: (m[2] ?? "").replace(/^\|\s*/, "").replace(/^(reason|कारण|explanation)\s*[:：]\s*/i, "").trim(), tag });
  }
  return out;
}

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

function Flashcards({ cards }: { cards: Card[] }) {
  const t = useT();
  const [open, setOpen] = useState<Set<number>>(new Set());
  const flip = (i: number) => setOpen((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  return (
    <div className="my-3">
      <div className="mb-1.5 flex items-center justify-between text-[12px] text-muted">
        <span>🃏 {t(`${cards.length} flashcards — tap a card to see the answer`, `${cards.length} flashcards — उत्तर देखने के लिए card पर tap करें`)}</span>
        <button className="font-semibold text-accent hover:underline" onClick={() => setOpen(open.size === cards.length ? new Set() : new Set(cards.map((_, i) => i)))}>{open.size === cards.length ? t("Hide all", "सब छिपाएँ") : t("Show all", "सब दिखाएँ")}</button>
      </div>
      <div className="grid gap-2 @container sm:grid-cols-2">
        {cards.map((c, i) => (
          <button key={i} onClick={() => flip(i)} className={clsx("min-h-[78px] rounded-xl border p-3 text-left text-[13.5px] leading-snug transition", open.has(i) ? "border-ok/50 bg-ok/10" : "border-border bg-panel-2 hover:border-accent/50")}>
            <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-wide text-muted">{open.has(i) ? t("Answer", "उत्तर") : `${t("Card", "Card")} ${i + 1}`}</div>
            {open.has(i) ? c.back : c.front}
          </button>
        ))}
      </div>
    </div>
  );
}

function Quiz({ questions }: { questions: Question[] }) {
  const t = useT();
  const [picked, setPicked] = useState<Record<number, number>>({});
  const done = Object.keys(picked).length;
  const score = questions.filter((q, i) => picked[i] === q.answer).length;
  return (
    <div className="my-3 rounded-xl border border-border bg-panel-2/60 p-3">
      <div className="mb-2 flex items-center justify-between text-[12px]">
        <span className="font-semibold">📝 {t("Quiz — tap your answer", "Quiz — अपना उत्तर चुनें")}</span>
        <span className="text-muted">{done ? t(`Score ${score}/${done}`, `Score ${score}/${done}`) : `${questions.length} ${t("questions", "प्रश्न")}`}</span>
      </div>
      <ol className="space-y-3">
        {questions.map((q, i) => {
          const p = picked[i];
          return (
            <li key={i}>
              {q.tag && <div className="mb-1 flex flex-wrap gap-1">{q.tag.split(/\s*[·|]\s*/).filter(Boolean).map((x, j) => <span key={j} className={clsx("rounded-full px-2 py-0.5 text-[10.5px] font-semibold", j === 0 ? "bg-accent text-accent-fg" : "bg-accent/10 text-accent")}>{x}</span>)}</div>}
              <div className="whitespace-pre-line text-[13.5px] font-semibold leading-snug">{i + 1}. {q.q}</div>
              <div className="mt-1.5 grid gap-1.5">
                {q.options.map((o, k) => {
                  const show = p !== undefined;
                  return (
                    <button key={k} disabled={show} onClick={() => setPicked((x) => ({ ...x, [i]: k }))}
                      className={clsx("rounded-lg border px-2.5 py-1.5 text-left text-[13px] transition",
                        !show && "border-border bg-panel hover:border-accent",
                        show && k === q.answer && "border-ok bg-ok/15 font-semibold",
                        show && k === p && k !== q.answer && "border-bad bg-bad/10",
                        show && k !== p && k !== q.answer && "border-border bg-panel opacity-60")}>
                      <span className="mr-1.5 font-semibold">{"ABCDE"[k]})</span>{o}
                    </button>
                  );
                })}
              </div>
              {p !== undefined && <div className={clsx("mt-1 text-[12.5px]", p === q.answer ? "text-ok" : "text-bad")}>{p === q.answer ? "✓ " + t("Correct", "सही") : "✗ " + t(`Answer: ${"ABCDE"[q.answer]}`, `उत्तर: ${"ABCDE"[q.answer]}`)}{q.reason ? ` — ${q.reason}` : ""}</div>}
            </li>
          );
        })}
      </ol>
      {done === questions.length && done > 0 && <button className="mt-3 text-[12px] font-semibold text-accent hover:underline" onClick={() => setPicked({})}>↺ {t("Try again", "फिर से करें")}</button>}
    </div>
  );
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

export function AiAnswer({ text, title }: { text: string; title?: string }) {
  return (
    <>
      {splitAnswer(fenceLooseBlocks(withTitles(text, title))).map((p, i) =>
        p.kind === "md" ? <Markdown key={i} text={p.text} speak={false} /> : p.kind === "cards" ? <Flashcards key={i} cards={p.cards} /> : <Quiz key={i} questions={p.questions} />)}
    </>
  );
}
