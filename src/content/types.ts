export type QuizQuestion = {
  id: string;
  q: string;
  options: string[];
  answer: number;
  explain: string;
};

export type TopicKind = "concept" | "dsa" | "project" | "design" | "language" | "career";

export type Topic = {
  id: string;
  title: string;
  /** Relative effort weight; the scheduler scales weights to the month's real capacity. */
  weight: number;
  kind: TopicKind;
  /** Simple Hindi/Hinglish explanation. */
  hi: string;
  /** Professional English terminology. */
  terms: string[];
  /** Key points in English. */
  points: string[];
  example?: { lang: string; code: string };
  realWorld: string;
  assignment: string;
  /** Coding exercises (from the exercise bank) attached to this topic. */
  exerciseIds?: string[];
  quiz: QuizQuestion[];
  /** Prerequisite topic ids. Must appear earlier in the programme. */
  deps?: string[];
};

export type Module = { id: string; title: string; topics: Topic[] };

export type ProjectMilestone = { id: string; title: string; weight: number; criteria: string };

export type ProjectDef = {
  key: string;
  title: string;
  month: number;
  description: string;
  stack: string[];
  milestones: ProjectMilestone[];
  note?: string;
};

export type Phase = "technical" | "language";

export type Month = {
  n: number;
  title: string;
  phase: Phase;
  goal: string;
  modules: Module[];
  deliverables: string[];
  /** Technical maintenance focus for the language-phase months (7–10). */
  techMaintenance?: string[];
  career?: string[];
};

type TopicInput = Omit<Topic, "quiz" | "kind" | "weight"> & {
  kind?: TopicKind;
  weight?: number;
  quiz: [string, string[], number, string][];
};

/** Compact topic builder: quiz tuples are [question, options, answerIndex, explanation]. */
export function T(input: TopicInput): Topic {
  return {
    ...input,
    kind: input.kind ?? "concept",
    weight: input.weight ?? 3,
    quiz: input.quiz.map(([q, options, answer, explain], i) => ({
      id: `${input.id}-q${i + 1}`,
      q,
      options,
      answer,
      explain,
    })),
  };
}
