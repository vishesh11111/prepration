/**
 * Honest study time for every lesson, measured from its own content: what the student must read on the lesson page
 * (In simple words, full explanation, example, remember line, traps, solved example) at a careful study pace,
 * plus time to re-solve the solved example on paper, to write the notebook line and to watch the lesson's one
 * video at normal speed (the Hindi video, or the English one when there is no Hindi video).
 */
import { BOOK } from "@/content/govt/book";
import { EASY } from "@/content/govt/easy";
import { LESSON_STEPS } from "@/content/govt/lessons";
import { LESSON_LINKS } from "@/content/govt/links/lessons";
import { TOPIC } from "@/content/govt/topics";

/** words a minute when studying (not skimming) — slower than normal reading, many readers study in a second language */
export const STUDY_WPM = 110;
const NUMERIC = new Set(["quant", "engmath", "discrete", "toc", "algo", "digital", "coa"]);

const words = (s?: string) => (s ? s.trim().split(/\s+/).filter(Boolean).length : 0);
const round5 = (m: number) => Math.max(5, Math.ceil(m / 5) * 5);

export type LessonEffort = {
  /** read the page twice: once to follow, once to understand */
  understand: number;
  /** re-solve the solved example on paper */
  solve: number;
  /** write the notebook line */
  notes: number;
  /** the lesson's own video at normal speed when it is short enough to be part of the lesson (else 0) */
  video: number;
  /** a long full-lecture video is optional (watch only the needed part, or on a rest day) */
  longVideo: number;
  total: number;
};

/** videos longer than this are full lectures — optional, not counted in the day */
export const MAX_COUNTED_VIDEO = 35;
const cache = new Map<string, LessonEffort>();

/** Minutes for lesson i of a topic. `withVideo` = false on the fast track (video skipped). */
export function lessonEffort(topicId: string, i: number, withVideo = true): LessonEffort {
  const key = `${topicId}|${i}|${withVideo}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const e = EASY[topicId]?.[i];
  const sec = BOOK[topicId]?.sections[i];
  const w = words(e?.simple) + words(sec?.explain) + words(sec?.example) + words(sec?.use) + words(e?.remember)
    + (e?.traps ?? []).reduce((a, x) => a + words(x), 0)
    + (e?.solved ? words(e.solved.problem) + e.solved.steps.reduce((a, x) => a + words(x), 0) + words(e.solved.answer) : 0);
  const numeric = NUMERIC.has(TOPIC[topicId]?.subject ?? "");
  const understand = Math.max(6, Math.ceil((w / STUDY_WPM) * 2));
  const solve = e?.solved ? (numeric ? 8 : 5) : 3;
  const notes = 3;
  const v = LESSON_LINKS[topicId]?.[i]?.hi ?? LESSON_LINKS[topicId]?.[i]?.en;
  const vm = v ? videoMinutes(v.length) : 0;
  // counted at normal speed (1×) — the time it really takes to watch it once
  const counted = withVideo && vm > 0 && vm <= MAX_COUNTED_VIDEO ? Math.ceil(vm) : 0;
  const out = { understand, solve, notes, video: counted, longVideo: vm > MAX_COUNTED_VIDEO ? Math.round(vm) : 0, total: round5(understand + solve + notes + counted) };
  cache.set(key, out);
  return out;
}

/** Minutes for every lesson of a topic. */
export const topicEffort = (topicId: string, withVideo = true) => (LESSON_STEPS[topicId] ?? []).map((_, i) => lessonEffort(topicId, i, withVideo).total);

/** "1 h 5 min" / "24 min" */
export const fmtMin = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`);

/** "2:19:05" / "24:40" → minutes. */
export function videoMinutes(length: string) {
  const p = length.split(":").map(Number);
  if (p.some((x) => Number.isNaN(x))) return 0;
  return p.length === 3 ? p[0]! * 60 + p[1]! + p[2]! / 60 : p.length === 2 ? p[0]! + p[1]! / 60 : 0;
}
