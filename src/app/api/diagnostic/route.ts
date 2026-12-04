import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { diagnosticSchema } from "@/lib/schemas";
import { diagnosticQuestions, grade, toPublic } from "@/lib/quiz";
import { topicsOfMonth } from "@/content/curriculum";
import { factorFromDiagnostic } from "@/lib/mastery";

/** GET /api/diagnostic?month=N — one question per topic + self rating; results fast-track known topics. */
export const GET = authed(async ({ userId, req }) => {
  const month = Number(new URL(req.url).searchParams.get("month") ?? 1);
  if (!(month >= 1 && month <= 10)) throw new HttpError(400, "month 1–10");
  const previous = await prisma.skillAssessment.findMany({
    where: { userId, source: "diagnostic", skillId: { in: topicsOfMonth(month).map((t) => t.id) } },
    orderBy: { createdAt: "desc" },
  });
  return {
    month,
    questions: diagnosticQuestions(month).map(toPublic),
    topics: topicsOfMonth(month).filter((t) => t.kind !== "project").map((t) => ({ id: t.id, title: t.title })),
    previous,
  };
});

export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, diagnosticSchema);
  const g = grade(body.answers);
  const topics = topicsOfMonth(body.month).filter((t) => t.kind !== "project");
  const rows = topics.map((t) => {
    const r = g.perTopic[t.id];
    const correct = r ? r.correct / r.total : 0;
    const self = (body.selfRatings[t.id] ?? 0) / 5;
    const score = Math.round(correct * 70 + self * 30);
    return { userId, skillId: t.id, score, source: "diagnostic", evidence: `Diagnostic month ${body.month}: answer ${r && r.correct ? "correct" : "incorrect"}, self-rating ${body.selfRatings[t.id] ?? 0}/5` };
  });
  await prisma.skillAssessment.createMany({ data: rows });
  await prisma.quizAttempt.create({
    data: { userId, quizId: `diagnostic:${body.month}`, kind: "diagnostic", score: g.score, total: g.total, percent: g.percent, topicIds: Object.keys(g.perTopic), answers: { given: body.answers, perTopic: g.perTopic } },
  });
  return {
    ...g,
    topics: rows.map((r) => ({ topicId: r.skillId, score: r.score, factor: factorFromDiagnostic(r.score) })),
    note: "Topics scoring ≥ 85 are fast-tracked (40% time), ≥ 70 reduced (70%). Changes apply to the schedule from tomorrow, so today's plan stays stable.",
  };
});
