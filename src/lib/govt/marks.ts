/** Questions and marks per topic / subject, and negative marking, for every exam stage. */
import { EXAM, type ExamId } from "@/content/govt/exams";
import { TOPIC, type SubjectId } from "@/content/govt/topics";

export type TopicMarks = {
  stage: string;
  /** typical number of questions (null when the exam publishes marks only, e.g. GATE) */
  questions: number | null;
  /** marks per question (null for GATE: 1 or 2) */
  perQ: number | null;
  /** typical marks from this topic in this stage */
  marks: number;
};

const round = (x: number) => Math.round(x * 100) / 100;

/** How many questions and marks a topic usually brings in each stage of an exam. */
export function topicMarks(examId: ExamId, topicId: string): TopicMarks[] {
  const e = EXAM[examId];
  return e.weights.filter((w) => w.topics[topicId]).map((w) => {
    const n = w.topics[topicId]!;
    if (e.unit === "marks") return { stage: w.stage, questions: null, perQ: null, marks: n };
    const perQ = w.perQ ?? 1;
    return { stage: w.stage, questions: n, perQ, marks: round(n * perQ) };
  });
}

export type SubjectMarks = { subject: SubjectId; questions: number | null; marks: number };

/** Totals per subject inside one weightage stage. */
export function subjectMarks(examId: ExamId, stage: string): SubjectMarks[] {
  const e = EXAM[examId];
  const w = e.weights.find((x) => x.stage === stage);
  if (!w) return [];
  const m = new Map<SubjectId, SubjectMarks>();
  for (const [id, n] of Object.entries(w.topics)) {
    const t = TOPIC[id];
    if (!t) continue;
    const cur = m.get(t.subject) ?? { subject: t.subject, questions: e.unit === "marks" ? null : 0, marks: 0 };
    if (cur.questions !== null) cur.questions += n;
    cur.marks = round(cur.marks + (e.unit === "marks" ? n : n * (w.perQ ?? 1)));
    m.set(t.subject, cur);
  }
  return [...m.values()].sort((a, b) => b.marks - a.marks);
}

/** Marks lost for a wrong answer to a question worth `perQ` (0 when there is no negative marking). */
export const wrongPenalty = (examId: ExamId, perQ: number, negative?: number) => round(perQ * (negative ?? EXAM[examId].negative));
