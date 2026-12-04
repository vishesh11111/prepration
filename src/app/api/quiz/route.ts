import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { quizSubmitSchema } from "@/lib/schemas";
import { grade, questionsForTopics, monthlyQuestions, englishQuestions, toPublic, QUESTION_MAP } from "@/lib/quiz";
import { getLivePlan } from "@/lib/services/plan";
import { addDays } from "@/lib/schedule/dates";
import { topicsOfMonth } from "@/content/curriculum";

/**
 * GET /api/quiz?kind=topic&topics=a,b | kind=weekly | kind=monthly&month=N | kind=english[&levels=L1,L2] | kind=revision
 * Returns questions WITHOUT answers; grading happens server-side on POST.
 */
export const GET = authed(async ({ userId, req }) => {
  const sp = new URL(req.url).searchParams;
  const kind = sp.get("kind") ?? "topic";
  const seed = `${Date.now()}`;
  if (kind === "history") {
    return prisma.quizAttempt.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 100 });
  }
  if (kind === "topic" || kind === "revision") {
    const topics = (sp.get("topics") ?? "").split(",").filter(Boolean);
    if (!topics.length) throw new HttpError(400, "topics required");
    const qs = questionsForTopics(topics, 20, seed);
    return { quizId: `${kind}:${topics.join(",")}`, kind, title: "Topic quiz", questions: qs.map(toPublic) };
  }
  if (kind === "weekly") {
    const plan = await getLivePlan(userId);
    const since = addDays(plan.today, -7);
    const logs = await prisma.taskLog.findMany({ where: { userId, date: { gte: since }, topicId: { not: null } }, select: { topicId: true } });
    let topics = [...new Set(logs.map((l) => l.topicId!))];
    if (!topics.length) topics = topicsOfMonth(Math.min(plan.currentMonth, 10)).slice(0, 6).map((t) => t.id);
    const qs = questionsForTopics(topics, 12, seed);
    return { quizId: `weekly:${plan.today}`, kind, title: "Weekly quiz — this week's topics", questions: qs.map(toPublic) };
  }
  if (kind === "monthly") {
    const month = Number(sp.get("month") ?? 1);
    if (!(month >= 1 && month <= 10)) throw new HttpError(400, "month 1–10");
    return { quizId: `monthly:${month}`, kind, title: `Month ${month} comprehensive assessment`, questions: monthlyQuestions(month, seed).map(toPublic) };
  }
  if (kind === "english") {
    const levels = (sp.get("levels") ?? "").split(",").filter(Boolean);
    return { quizId: `english:${levels.join("") || "all"}`, kind, title: "English assessment (vocabulary, grammar & common mistakes)", questions: englishQuestions(seed, levels).map(toPublic) };
  }
  throw new HttpError(400, "Unknown quiz kind");
});

export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, quizSubmitSchema);
  const valid = Object.keys(body.answers).filter((id) => QUESTION_MAP.has(id));
  if (!valid.length) throw new HttpError(400, "No valid answers");
  const g = grade(body.answers);
  await prisma.quizAttempt.create({
    data: {
      userId, quizId: body.quizId, kind: body.kind, score: g.score, total: g.total, percent: g.percent,
      topicIds: Object.keys(g.perTopic), answers: { given: body.answers, perTopic: g.perTopic },
    },
  });
  return g;
});
