/**
 * A full lesson ("Teach me this lesson completely") is written section by section: one short streamed
 * request per section, several at the same time. Each request stays far below the host's time limit,
 * and the sections appear on screen as soon as they are written. Shared by the browser and the server.
 */
import { normalizeMd } from "@/lib/mdNormalize";

/** A "teach me this lesson completely" request: the full 10-section answer. */
export const isFullLesson = (message: string) => /teach me this lesson completely/i.test(message);

/** The ten sections of the exam teacher's full lesson (same order and names as the prompt). */
export const LESSON_SECTIONS = [
  { n: 1, en: "Simple explanation", hi: "आसान explanation", tokens: 1200 },
  { n: 2, en: "Deep understanding", hi: "गहराई से समझें", tokens: 3000 },
  { n: 3, en: "Solved examples", hi: "हल किए गए examples", tokens: 2200 },
  { n: 4, en: "Most important for the exam", hi: "Exam के लिए सबसे ज़रूरी", tokens: 1400 },
  { n: 5, en: "Write this in your notebook", hi: "Notebook में लिखें", tokens: 3000 },
  { n: 6, en: "Key terms (English → Hindi)", hi: "Key terms (English → हिंदी)", tokens: 1200 },
  { n: 7, en: "Memory trick", hi: "Memory trick", tokens: 700 },
  { n: 8, en: "Common mistakes", hi: "आम ग़लतियाँ", tokens: 1000 },
  { n: 9, en: "Flashcards", hi: "Flashcards", tokens: 1400 },
  { n: 10, en: "Quiz", hi: "Quiz", tokens: 2400 },
] as const;

/** Extra system instruction for one section request. */
export function partInstruction(n: number): string {
  const s = LESSON_SECTIONS.find((x) => x.n === n);
  if (!s) return "";
  const title = n === 1 ? ` Before it, write the main title line "# <Chapter> — Lesson <n>: <lesson name>" and its italic exam line.` : " Do NOT write the main title.";
  return `\n\nTHIS REQUEST writes ONLY section ${n} of the full lesson: the heading "## ${n}. ${s.en}" and its complete content, following exactly the rules above for that section.${title} No other section, no introduction, no closing line.`;
}

/** Words that name each section in a heading (to spot another section written inside this one). */
const SECTION_WORDS: [number, RegExp][] = [
  [1, /simple explanation/i], [2, /deep understanding/i], [3, /solved examples?/i], [4, /most important/i],
  [5, /write this in your notebook|notebook notes/i], [6, /key terms/i], [7, /memory trick/i], [8, /common mistakes/i],
  [9, /flashcards?/i], [10, /\bquiz\b/i],
];

/**
 * Stops at a sub-heading that is really another section ("### Solved examples" inside section 2), and drops
 * flashcards / quiz blocks outside sections 9 / 10 — so a section never repeats the rest of the lesson.
 */
function trimForeign(lines: string[], n: number): string[] {
  const out: string[] = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    if (!inFence && /^\s*```/.test(line)) {
      const kind = /^\s*```\s*(flashcards|quiz)/i.exec(line)?.[1]?.toLowerCase();
      if ((kind === "flashcards" && n !== 9) || (kind === "quiz" && n !== 10)) break;
      inFence = true; out.push(line); continue;
    }
    if (inFence) { if (/^\s*```\s*$/.test(line)) inFence = false; out.push(line); continue; }
    if (i > 0 && /^#{2,4}\s/.test(line) && SECTION_WORDS.some(([k, re]) => k !== n && re.test(line))) break;
    out.push(line);
  }
  return out;
}

/**
 * Cuts a section answer back to its own "## n." section (plus the main title for section 1).
 * Models sometimes ignore "only section n" and write the whole lesson — then only section n is kept,
 * never the rest. Returns "" when section n is not in the text (the caller asks again).
 */
export function onlySection(raw: string, n: number): string {
  const s = LESSON_SECTIONS.find((x) => x.n === n);
  // a whole answer wrapped in ```markdown … ``` would hide its headings
  const text = normalizeMd(raw.replace(/\r\n?/g, "\n").trim().replace(/^```(?:markdown|md)?\s*\n([\s\S]*?)\n```\s*$/i, "$1"));
  type Sec = { head: string | null; lines: string[] };
  const secs: Sec[] = [{ head: null, lines: [] }];
  let inFence = false;
  for (const line of text.split("\n")) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (!inFence && /^##\s/.test(line)) secs.push({ head: line, lines: [line] });
    else secs[secs.length - 1]!.lines.push(line);
  }
  const headed = secs.filter((x) => x.head);
  const num = (h: string) => { const m = /^##\s*(\d+)[.)]/.exec(h); return m ? Number(m[1]) : null; };
  const name = s ? s.en.split(" (")[0]!.toLowerCase() : "";
  const pick = headed.find((x) => num(x.head!) === n) ?? headed.find((x) => num(x.head!) === null && !!name && x.head!.toLowerCase().includes(name));
  const pre = secs[0]!.lines.join("\n").trim();
  const title = n === 1 ? (/^#\s/m.test(pre) ? pre.split("\n").filter((l) => !/^```/.test(l)).join("\n").trim() : "") : "";
  if (pick) return [title, trimForeign(pick.lines, n).join("\n").trim()].filter(Boolean).join("\n\n");
  if (!headed.length && pre && s) {
    // no headings at all: the content itself, with its heading on top (a main title stays only in section 1)
    const body = n === 1 ? pre : pre.replace(/^#\s.*\n?/, "").trim();
    return n === 1 && /^#\s/.test(body) ? body.replace(/^(#\s.*)\n?/, `$1\n\n## 1. ${s.en}\n`) : `## ${n}. ${s.en}\n\n${body}`;
  }
  return "";
}

/**
 * The model sometimes writes the quiz / flashcards without their ```quiz / ```flashcards fence — then they
 * would show as plain text. Under a Quiz / Flashcards heading, such loose lines are wrapped in the fence.
 */
export function fenceLooseBlocks(text: string): string {
  const NLc = String.fromCharCode(10);
  const lines = text.split(NLc);
  const heads: number[] = [];
  let inFence = false;
  lines.forEach((l, i) => { if (/^\s*```/.test(l)) inFence = !inFence; if (!inFence && /^##\s/.test(l)) heads.push(i); });
  const out = [...lines];
  // work from the last section up, so earlier line numbers stay valid
  for (let h = heads.length - 1; h >= 0; h--) {
    const start = heads[h]!, end = h + 1 < heads.length ? heads[h + 1]! : lines.length;
    const head = lines[start]!;
    const kind = /flashcards?/i.test(head) ? "flashcards" : /\bquiz\b|क्विज़/i.test(head) ? "quiz" : null;
    if (!kind) continue;
    const body = lines.slice(start + 1, end);
    if (body.some((l) => /^\s*```/.test(l))) continue; // already fenced (or code)
    const isStart = kind === "flashcards" ? (l: string) => l.includes("::") : (l: string) => /^\s*(Q\d*[:.)]|\d+[.)])\s/i.test(l);
    const isEnd = kind === "flashcards" ? (l: string) => l.includes("::") : (l: string) => /^\s*(Answer|Ans|उत्तर)\s*[:：]/i.test(l);
    const first = body.findIndex(isStart);
    let last = -1;
    body.forEach((l, i) => { if (isEnd(l)) last = i; });
    if (first < 0 || last < first) continue;
    const block = ["```" + kind, ...body.slice(first, last + 1).map((l) => l.trim()), "```"];
    out.splice(start + 1 + first, last - first + 1, ...block);
  }
  return out.join(NLc);
}
