import { prisma } from "@/lib/db";
import { authed } from "@/lib/api";
import { getLivePlan, masteryMap } from "@/lib/services/plan";
import { ALL_TOPICS, MONTHS } from "@/content/curriculum";
import { MASTERY_LABEL } from "@/lib/mastery";
import { getProvider } from "@/lib/ai/provider";
import { buildSystemPrompt } from "@/lib/ai/prompts";
import { uiLangFrom } from "@/lib/ai/lang";
import { aiReply } from "@/lib/ai/respond";

/** Aggregated progress: time (scheduled vs actual), mastery, scores, career readiness. */
export const GET = authed(async ({ userId, req }) => {
  const wantAi = new URL(req.url).searchParams.get("ai") === "1";
  const [plan, mastery, logs, sessions, quizzes, interviews, apps, docs, projects, speaking, flash] = await Promise.all([
    getLivePlan(userId), masteryMap(userId),
    prisma.taskLog.findMany({ where: { userId } }),
    prisma.studySession.findMany({ where: { userId } }),
    prisma.quizAttempt.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    prisma.interviewResult.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    prisma.jobApplication.findMany({ where: { userId } }),
    prisma.careerDocument.findMany({ where: { userId }, select: { kind: true } }),
    prisma.project.findMany({ where: { userId } }),
    prisma.speakingExercise.count({ where: { userId } }),
    prisma.flashcardState.count({ where: { userId } }),
  ]);

  const byDate = new Map<string, { date: string; scheduled: number; actual: number; timer: number; tasks: number }>();
  for (const l of logs) {
    const r = byDate.get(l.date) ?? { date: l.date, scheduled: 0, actual: 0, timer: 0, tasks: 0 };
    r.scheduled += l.scheduledMinutes; r.actual += l.actualMinutes; r.tasks++;
    byDate.set(l.date, r);
  }
  for (const s of sessions) {
    if (s.kind === "break") continue;
    const r = byDate.get(s.date) ?? { date: s.date, scheduled: 0, actual: 0, timer: 0, tasks: 0 };
    r.timer += s.minutes;
    byDate.set(s.date, r);
  }
  const daily = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));

  const levelCounts: Record<string, number> = {};
  const perMonth = MONTHS.map((m) => ({ month: m.n, title: m.title, total: 0, competent: 0, interviewReady: 0, needsRevision: 0 }));
  for (const t of ALL_TOPICS) {
    const m = mastery.get(t.id)!;
    levelCounts[m.level] = (levelCounts[m.level] ?? 0) + 1;
    const pm = perMonth[t.month - 1]!;
    pm.total++;
    if (m.level === "competent") pm.competent++;
    if (m.level === "interview_ready") { pm.interviewReady++; pm.competent++; }
    if (m.level === "needs_revision") pm.needsRevision++;
  }
  const weak = ALL_TOPICS.filter((t) => mastery.get(t.id)!.level === "needs_revision").map((t) => ({ id: t.id, title: t.title, score: mastery.get(t.id)!.score }));

  const doneMilestones = projects.reduce((a, p) => a + Object.values((p.milestones as Record<string, { done: boolean }>) ?? {}).filter((m) => m.done).length, 0);
  const career = {
    cvEn: docs.some((d) => d.kind === "cv_en"), linkedin: docs.some((d) => d.kind === "linkedin"), coverLetters: docs.filter((d) => d.kind === "cover_letter").length,
    applications: apps.length, interviewsStage: apps.filter((a) => ["recruiter_screen", "technical_interview", "final_interview", "offer"].includes(a.status)).length,
    offers: apps.filter((a) => a.status === "offer").length, mockInterviews: interviews.length,
  };
  // Readiness score: transparent weighted checklist (not a prediction of hiring outcomes).
  const techTopics = ALL_TOPICS.filter((t) => t.month <= 6);
  const techCompetent = techTopics.filter((t) => ["competent", "interview_ready"].includes(mastery.get(t.id)!.level)).length / techTopics.length;
  const enTopics = ALL_TOPICS.filter((t) => t.kind === "language");
  const enCompetent = enTopics.filter((t) => ["competent", "interview_ready"].includes(mastery.get(t.id)!.level)).length / enTopics.length;
  const readiness = Math.round(
    techCompetent * 40 + enCompetent * 20 + Math.min(1, doneMilestones / 30) * 15 +
    Math.min(1, interviews.length / 10) * 10 + ((career.cvEn ? 1 : 0) + (career.linkedin ? 1 : 0) + Math.min(1, career.coverLetters)) / 3 * 10 + Math.min(1, apps.length / 15) * 5,
  );

  const report = {
    today: plan.today, progressPercent: plan.progressPercent, behind: plan.behind, programmeEnd: plan.programmeEnd, lastDay: plan.days.at(-1)?.date ?? null,
    extensionDays: plan.days.filter((d) => d.isExtension).length,
    totals: {
      scheduledDone: logs.reduce((a, l) => a + l.scheduledMinutes, 0), actualLogged: logs.reduce((a, l) => a + l.actualMinutes, 0),
      timer: sessions.filter((s) => s.kind !== "break").reduce((a, s) => a + s.minutes, 0), breaks: sessions.filter((s) => s.kind === "break").reduce((a, s) => a + s.minutes, 0),
      studyDays: daily.filter((d) => d.tasks > 0).length, tasks: logs.length,
    },
    daily, levelCounts, levelLabels: MASTERY_LABEL, perMonth, weak,
    quizzes: quizzes.map((q) => ({ date: q.createdAt, quizId: q.quizId, kind: q.kind, percent: q.percent })),
    interviews: interviews.map((i) => ({ date: i.createdAt, kind: i.kind, score: i.score, title: i.title })),
    projects: { milestonesDone: doneMilestones }, career, speaking, flashcards: flash, readiness,
  };
  if (wantAi && getProvider()) {
    const lang = uiLangFrom(req);
    const text = await aiReply(buildSystemPrompt("progress", JSON.stringify({ ...report, daily: report.daily.slice(-14) }), lang), [{ role: "user", content: "Write my weekly progress report." }], lang, { maxTokens: 3000 });
    return { ...report, aiReport: text };
  }
  return report;
});
