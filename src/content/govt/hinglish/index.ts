/**
 * Hinglish for the Govt exam section: interface strings + the core study content of every topic
 * (most-important points, "In simple words", notebook lines). Long explanations, solved-example steps
 * and the question bank stay in English.
 */
import { EASY } from "../easy";
import { TOPIC } from "../topics";
import { UI_HINGLISH } from "./ui";
import { HINGLISH_TOPICS } from "./topics";

export type { HinglishTopic } from "./types";
export { HINGLISH_TOPICS };

/** English text → Hinglish, built from the per-topic files (aligned by index). */
const CONTENT = new Map<string, string>();
for (const [id, h] of Object.entries(HINGLISH_TOPICS)) {
  TOPIC[id]?.notes.forEach((en, i) => { if (h.notes[i]) CONTENT.set(en, h.notes[i]!); });
  (EASY[id] ?? []).forEach((e, i) => {
    if (h.simple[i]) CONTENT.set(e.simple, h.simple[i]!);
    if (h.remember[i]) CONTENT.set(e.remember, h.remember[i]!);
  });
}

const EXACT = new Map<string, string>([...Object.entries(UI_HINGLISH).filter(([k]) => !/\{\d+\}/.test(k)), ...CONTENT]);

/** Template keys ("Day {0} of {1}") compiled to regexes; most specific (longest fixed text) first. */
const PATTERNS = Object.entries(UI_HINGLISH)
  .filter(([k]) => /\{\d+\}/.test(k))
  .map(([k, v]) => {
    const order: number[] = [];
    const src = k.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\\?\{(\d+)\\?\}/g, (_, n: string) => { order.push(Number(n)); return "([\\s\\S]+?)"; });
    return { re: new RegExp(`^${src}$`), order, out: v, fixed: k.replace(/\{\d+\}/g, "").length };
  })
  .filter((p) => p.fixed >= 2)
  .sort((a, b) => b.fixed - a.fixed);

const CONTENT_KEYS = [...CONTENT.keys()];
const memo = new Map<string, string>();

/** Hinglish for an English string: exact → pattern (filled parts translated too) → shortened "…" text → unchanged. */
export function toHinglish(s: string): string {
  if (!s) return s;
  const hit = memo.get(s);
  if (hit !== undefined) return hit;
  let out = EXACT.get(s);
  if (out === undefined) {
    for (const p of PATTERNS) {
      const m = p.re.exec(s);
      if (!m) continue;
      const parts: string[] = [];
      p.order.forEach((n, i) => { parts[n] = m[i + 1]!; });
      out = p.out.replace(/\{(\d+)\}/g, (_, n: string) => toHinglish(parts[Number(n)] ?? ""));
      break;
    }
  }
  if (out === undefined && s.endsWith("…")) {
    const base = s.slice(0, -1).trimEnd();
    const key = base.length > 20 ? CONTENT_KEYS.find((k) => k.startsWith(base)) : undefined;
    if (key) { const h = CONTENT.get(key)!; out = h.length > s.length + 20 ? `${h.slice(0, s.length + 20).trimEnd()}…` : h; }
  }
  out ??= s;
  if (memo.size < 5000) memo.set(s, out);
  return out;
}

/** True if a string has a Hinglish entry (used by the coverage tests). */
export const hasHinglish = (s: string) => toHinglish(s) !== s || EXACT.has(s);
