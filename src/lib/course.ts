/**
 * Shared language-course engine: lesson format, generated quizzes and the speaking check.
 * Pure functions (no React / DB) so they are easy to test.
 */

export type Bi = { hi: string; en: string };
/** [target language, Hindi meaning, pronunciation in Devanagari ("" = not needed), usage note / English gloss] */
export type Row = [text: string, hi: string, pron: string, note: string];

export type CourseLesson = {
  id: string;
  level: string;
  title: Bi;
  goal: Bi;
  /** Simple explanation (Markdown: **bold**, lists). */
  explain: Bi;
  /** Deep points — the details that make the difference. */
  points: Bi[];
  words: Row[];
  phrases: Row[];
  dialogue?: [speaker: string, text: string, hi: string][];
  /** The one rule to remember (yellow box) + optional table (first row = header). */
  rule: Bi & { table?: string[][] };
  /** Common mistakes Hindi speakers make: [wrong, right, why (Hindi), why (English)]. */
  mistakes: [wrong: string, right: string, hi: string, en: string][];
  /** Speaking practice: Hindi prompt, English prompt, model answer. */
  speak: [hi: string, en: string, answer: string][];
  tip?: Bi;
};

export type LevelInfo = { level: string; cefr: string; title: Bi; about: Bi; hours: string };

export function neighbours<T extends { id: string }>(list: T[], id: string): { prev?: T; next?: T; index: number } {
  const i = list.findIndex((l) => l.id === id);
  return { prev: i > 0 ? list[i - 1] : undefined, next: i >= 0 ? list[i + 1] : undefined, index: i };
}

// ── quiz ──

export type QuizQ = { id: string; kind: "hi-t" | "t-hi" | "fix"; prompt: string; options: string[]; answer: number; say: string };

function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
function shuffle<T>(arr: T[], r: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}

/**
 * Quiz from the lesson's own material: Hindi → pick the English, English → pick the Hindi meaning,
 * and "which sentence is correct?" from the common-mistakes list.
 */
export function buildQuiz(lesson: CourseLesson, count = 8, seed = lesson.id): QuizQ[] {
  const r = rng(seed);
  const pools = [lesson.words, lesson.phrases].filter((p) => p.length >= 4);
  const fixes = lesson.mistakes.length >= 2 ? shuffle(lesson.mistakes, r).slice(0, 2) : [];
  const items = shuffle(pools.flatMap((pool) => pool.map((row) => ({ row, pool }))), r).slice(0, count - fixes.length);
  const qs: QuizQ[] = items.map(({ row, pool }, n) => {
    const kind: QuizQ["kind"] = n % 2 === 0 ? "hi-t" : "t-hi";
    const col = kind === "hi-t" ? 0 : 1;
    const correct = row[col];
    const others = shuffle(pool.filter((x) => x[col] !== correct).map((x) => x[col]), r).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
    const options = shuffle([correct, ...others], r);
    return { id: `${lesson.id}-${n}-${row[0]}`, kind, prompt: kind === "hi-t" ? row[1] : row[0], options, answer: options.indexOf(correct), say: row[0] };
  });
  for (const [i, [wrong, right]] of fixes.entries()) {
    const options = shuffle([right, wrong], r);
    qs.push({ id: `${lesson.id}-fix-${i}`, kind: "fix", prompt: "", options, answer: options.indexOf(right), say: right });
  }
  return shuffle(qs, r);
}

// ── speaking check ──

const CONTRACTIONS: [RegExp, string][] = [
  [/\bi'm\b/g, "i am"], [/\bwon't\b/g, "will not"], [/\bcan't\b/g, "can not"], [/\bcannot\b/g, "can not"], [/\bshan't\b/g, "shall not"],
  [/n't\b/g, " not"], [/'re\b/g, " are"], [/'ve\b/g, " have"], [/'ll\b/g, " will"], [/'d\b/g, " would"], [/\blet's\b/g, "let us"],
  [/\b(it|that|what|there|here|he|she|who|where)'s\b/g, "$1 is"],
];

/** Normalises text for comparison: lower case, contractions expanded, umlauts/punctuation removed. */
export function normalise(s: string): string {
  let t = s.toLowerCase().replace(/[’‘`]/g, "'");
  for (const [re, rep] of CONTRACTIONS) t = t.replace(re, rep);
  return t.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

/** Word-level edit distance → similarity % (order matters; case, punctuation and contractions ignored). */
export function speechScore(said: string, target: string): { percent: number; missing: string[] } {
  const a = normalise(said).split(" ").filter(Boolean);
  const b = normalise(target).split(" ").filter(Boolean);
  if (!b.length) return { percent: 0, missing: [] };
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
  const percent = Math.max(0, Math.round((1 - d[a.length]![b.length]! / Math.max(a.length, b.length)) * 100));
  const saidSet = new Set(a);
  const missing = target.replace(/[.,!?;:"“”]/g, "").split(/\s+/).filter(Boolean).filter((w) => normalise(w).split(" ").some((x) => x && !saidSet.has(x)));
  return { percent, missing };
}
