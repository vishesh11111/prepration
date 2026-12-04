import { ALL_TOPICS, TOPIC_MAP, topicsOfMonth } from "@/content/curriculum";

export type FullQuestion = { id: string; q: string; options: string[]; answer: number; explain: string; topicId: string };
export type PublicQuestion = Omit<FullQuestion, "answer" | "explain">;

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const QUESTION_MAP = new Map<string, FullQuestion>([
  ...ALL_TOPICS.flatMap((t) => t.quiz.map((q) => [q.id, { ...q, topicId: t.id }] as [string, FullQuestion])),
]);

export const toPublic = (q: FullQuestion): PublicQuestion => ({ id: q.id, q: q.q, options: q.options, topicId: q.topicId });

export function questionsForTopics(topicIds: string[], limit = 20, seed = ""): FullQuestion[] {
  const qs = topicIds.flatMap((id) => (TOPIC_MAP.get(id)?.quiz ?? []).map((q) => QUESTION_MAP.get(q.id)!));
  return qs.sort((a, b) => hash(seed + a.id) - hash(seed + b.id)).slice(0, limit);
}

export function monthlyQuestions(month: number, seed: string): FullQuestion[] {
  return questionsForTopics(topicsOfMonth(month).map((t) => t.id), 25, seed);
}

export function diagnosticQuestions(month: number): FullQuestion[] {
  // One question per topic (first quiz item) — measures prior knowledge for fast-tracking.
  return topicsOfMonth(month).filter((t) => t.kind !== "project").map((t) => QUESTION_MAP.get(t.quiz[0]!.id)!);
}

/** English assessment: questions from the English-fluency topics (Hindi → English course), optionally per level (L1…L5). */
export function englishQuestions(seed: string, levels: string[] = [], limit = 15): FullQuestion[] {
  const topics = ALL_TOPICS.filter((t) => t.kind === "language" && (!levels.length || levels.some((l) => t.title.startsWith(`English ${l}:`))));
  return topics.flatMap((t) => t.quiz.map((q) => QUESTION_MAP.get(q.id)!)).sort((a, b) => hash(seed + a.id) - hash(seed + b.id)).slice(0, limit);
}

export type GradeResult = {
  score: number;
  total: number;
  percent: number;
  perTopic: Record<string, { correct: number; total: number }>;
  results: { id: string; correct: boolean; chosen: number; answer: number; explain: string; topicId: string }[];
};

export function grade(answers: Record<string, number>): GradeResult {
  const results: GradeResult["results"] = [];
  const perTopic: GradeResult["perTopic"] = {};
  for (const [id, chosen] of Object.entries(answers)) {
    const q = QUESTION_MAP.get(id);
    if (!q) continue;
    const correct = q.answer === chosen;
    results.push({ id, correct, chosen, answer: q.answer, explain: q.explain, topicId: q.topicId });
    const pt = (perTopic[q.topicId] ??= { correct: 0, total: 0 });
    pt.total++;
    if (correct) pt.correct++;
  }
  const score = results.filter((r) => r.correct).length;
  const total = results.length;
  return { score, total, percent: total ? Math.round((score / total) * 100) : 0, perTopic, results };
}
