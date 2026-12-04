/**
 * Evidence-based mastery levels. A skill is never "competent" without assessment evidence.
 *
 *  not_started     – no evidence at all
 *  learning        – lesson started/completed or practice done, but not yet assessed
 *  needs_revision  – latest quiz < 70 %, or failing practical work
 *  competent       – quiz ≥ 70 % (or diagnostic ≥ 85) AND practical evidence
 *  interview_ready – competent AND quiz ≥ 85 % AND (code review ≥ 80 or interview ≥ 75 or two quiz attempts ≥ 85 %)
 */
export type MasteryLevel = "not_started" | "learning" | "needs_revision" | "competent" | "interview_ready";

export const MASTERY_LABEL: Record<MasteryLevel, string> = {
  not_started: "Not started",
  learning: "Learning",
  needs_revision: "Needs revision",
  competent: "Competent",
  interview_ready: "Interview ready",
};

export type TopicEvidence = {
  lessonStatus?: "in_progress" | "completed";
  quizPercents: number[]; // chronological
  diagnostic?: number;
  practicalPassed: boolean; // an exercise with all tests passing, or assignment/milestone logged
  practicalFailed: boolean;
  reviewBest?: number;
  interviewBest?: number;
  hasExercises: boolean;
};

export type MasteryResult = { level: MasteryLevel; reasons: string[]; score: number };

export function evaluateMastery(e: TopicEvidence): MasteryResult {
  const reasons: string[] = [];
  const any = e.lessonStatus || e.quizPercents.length || e.diagnostic !== undefined || e.practicalPassed || e.practicalFailed;
  if (!any) return { level: "not_started", reasons: ["No evidence yet"], score: 0 };

  const latest = e.quizPercents.at(-1);
  const best = Math.max(-1, ...e.quizPercents, e.diagnostic ?? -1);
  const high = e.quizPercents.filter((p) => p >= 85).length;

  if (latest !== undefined && latest < 70) {
    reasons.push(`Latest quiz ${latest}% (< 70%)`);
    return { level: "needs_revision", reasons, score: latest };
  }
  if (e.practicalFailed && !e.practicalPassed) {
    reasons.push("Practical work submitted but tests not passing");
    return { level: "needs_revision", reasons, score: Math.max(0, best) };
  }

  const assessed = best >= 70 && (e.quizPercents.length > 0 || (e.diagnostic ?? 0) >= 85);
  const practical = e.practicalPassed || (!e.hasExercises && e.lessonStatus === "completed");
  if (assessed) reasons.push(`Best assessment ${best}%`);
  else reasons.push("No passing assessment yet");
  if (practical) reasons.push("Practical evidence present");
  else reasons.push("Practical evidence missing (exercise tests / assignment)");

  if (assessed && practical) {
    const extra = (e.reviewBest ?? 0) >= 80 || (e.interviewBest ?? 0) >= 75 || high >= 2;
    if (best >= 85 && extra) {
      reasons.push("Strong score plus review/interview/repeat evidence");
      return { level: "interview_ready", reasons, score: best };
    }
    return { level: "competent", reasons, score: best };
  }
  return { level: "learning", reasons, score: Math.max(0, best) };
}

/** Diagnostic score → time factor for the scheduler. */
export function factorFromDiagnostic(score: number): number {
  if (score >= 85) return 0.4;
  if (score >= 70) return 0.7;
  return 1;
}
