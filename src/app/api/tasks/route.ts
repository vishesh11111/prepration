import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { taskCompleteSchema } from "@/lib/schemas";
import { getLivePlan } from "@/lib/services/plan";

/** Tick/untick a task of today's plan. A snapshot is stored so history never changes when the plan re-flows. */
export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, taskCompleteSchema);
  const plan = await getLivePlan(userId);
  if (body.date !== plan.today) throw new HttpError(400, "Only today's tasks can be completed. Unfinished work is moved forward automatically.");
  const day = plan.days.find((d) => d.date === plan.today);
  const task = day?.items.find((i) => i.kind === "task" && i.key === body.taskKey);
  if (!task || task.kind !== "task") throw new HttpError(404, "Task not found in today's plan");

  if (!body.done) {
    await prisma.taskLog.deleteMany({ where: { userId, date: body.date, taskKey: body.taskKey } });
    return { ok: true, done: false };
  }
  const data = {
    unitId: task.unitId ?? null, topicId: task.topicId ?? null, title: task.title, category: task.category,
    mandatory: task.mandatory, scheduledMinutes: task.minutes, actualMinutes: body.actualMinutes ?? task.minutes, notes: body.notes ?? "",
  };
  const log = await prisma.taskLog.upsert({
    where: { userId_date_taskKey: { userId, date: body.date, taskKey: body.taskKey } },
    create: { userId, date: body.date, taskKey: body.taskKey, ...data },
    update: data,
  });
  if (task.topicId && (task.stage === "learn" || task.stage === "fasttrack")) {
    await prisma.lessonProgress.upsert({
      where: { userId_topicId: { userId, topicId: task.topicId } },
      create: { userId, topicId: task.topicId, status: "in_progress" },
      update: {},
    });
  }
  return { ok: true, done: true, log };
});

export const GET = authed(async ({ userId, req }) => {
  const sp = new URL(req.url).searchParams;
  const from = sp.get("from") ?? "0000-00-00";
  const to = sp.get("to") ?? "9999-99-99";
  return prisma.taskLog.findMany({ where: { userId, date: { gte: from, lte: to } }, orderBy: [{ date: "desc" }, { completedAt: "asc" }] });
});
