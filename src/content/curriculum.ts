import type { Month, Topic } from "./types";
import { month1 } from "./months/month1";
import { month2 } from "./months/month2";
import { month3 } from "./months/month3";
import { month4 } from "./months/month4";
import { month5 } from "./months/month5";
import { month6 } from "./months/month6";
import { month7, month8, month9, month10 } from "./months/english-months";

export const MONTHS: Month[] = [month1, month2, month3, month4, month5, month6, month7, month8, month9, month10];

export type TopicRef = Topic & { month: number; moduleId: string; moduleTitle: string; order: number };

/** All topics in programme order. */
export const ALL_TOPICS: TopicRef[] = (() => {
  const out: TopicRef[] = [];
  let order = 0;
  for (const m of MONTHS) {
    for (const mod of m.modules) {
      for (const t of mod.topics) {
        out.push({ ...t, month: m.n, moduleId: mod.id, moduleTitle: mod.title, order: order++ });
      }
    }
  }
  return out;
})();

export const TOPIC_MAP = new Map(ALL_TOPICS.map((t) => [t.id, t]));

export function getTopic(id: string): TopicRef | undefined {
  return TOPIC_MAP.get(id);
}

export function getMonth(n: number): Month | undefined {
  return MONTHS.find((m) => m.n === n);
}

export function topicsOfMonth(n: number): TopicRef[] {
  return ALL_TOPICS.filter((t) => t.month === n);
}

/** Technical topics (months 1–6), used for diagnostics, revision and interview banks. */
export const TECH_TOPICS = ALL_TOPICS.filter((t) => t.month <= 6);
/** English-fluency topics (months 7–10), generated from the Hindi → English course. */
export const LANGUAGE_TOPICS = ALL_TOPICS.filter((t) => t.kind === "language");

/**
 * Validates the curriculum graph: unique ids, existing prerequisites, and that every
 * prerequisite appears earlier in programme order (so the linear schedule respects it).
 */
export function validateCurriculum(): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const t of ALL_TOPICS) {
    if (seen.has(t.id)) errors.push(`Duplicate topic id ${t.id}`);
    seen.add(t.id);
  }
  for (const t of ALL_TOPICS) {
    for (const d of t.deps ?? []) {
      const dep = TOPIC_MAP.get(d);
      if (!dep) errors.push(`${t.id} depends on unknown ${d}`);
      else if (dep.order >= t.order) errors.push(`${t.id} depends on later topic ${d}`);
    }
    if (t.quiz.length === 0) errors.push(`${t.id} has no quiz`);
    for (const q of t.quiz) if (q.answer < 0 || q.answer >= q.options.length) errors.push(`${q.id} answer out of range`);
  }
  return errors;
}
