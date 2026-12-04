import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { lessonProgressSchema } from "@/lib/schemas";
import { TOPIC_MAP } from "@/content/curriculum";

export const GET = authed(async ({ userId }) => prisma.lessonProgress.findMany({ where: { userId } }));

/** Records a completed lesson step (explanation, terms, example, assignment…). */
export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, lessonProgressSchema);
  if (!TOPIC_MAP.has(body.topicId)) throw new HttpError(404, "Unknown topic");
  const existing = await prisma.lessonProgress.findUnique({ where: { userId_topicId: { userId, topicId: body.topicId } } });
  const steps = new Set<string>(Array.isArray(existing?.stepsDone) ? (existing!.stepsDone as string[]) : []);
  steps.add(body.step);
  const completed = body.completed ?? existing?.status === "completed";
  return prisma.lessonProgress.upsert({
    where: { userId_topicId: { userId, topicId: body.topicId } },
    create: { userId, topicId: body.topicId, status: completed ? "completed" : "in_progress", stepsDone: [...steps], completedAt: completed ? new Date() : null },
    update: { stepsDone: [...steps], status: completed ? "completed" : "in_progress", completedAt: completed ? existing?.completedAt ?? new Date() : null },
  });
});
