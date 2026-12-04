import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { getLivePlan } from "@/lib/services/plan";

const schema = z.object({ topicId: z.string().min(1).max(100), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), done: z.boolean() });

/**
 * Mark a FUTURE date's topic as already learned ("done early"). The work is logged today with
 * all its remaining planned minutes; from tomorrow the planner removes it and pulls later topics forward.
 */
export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, schema);
  const plan = await getLivePlan(userId);
  if (body.date <= plan.today) throw new HttpError(400, "Use the normal check mark for today's topics.");
  const day = plan.days.find((d) => d.date === body.date);
  const unitIds = [...new Set(day?.items.flatMap((i) => (i.kind === "task" && i.mandatory && i.topicId === body.topicId && i.unitId ? [i.unitId] : [])) ?? [])];
  if (!unitIds.length) throw new HttpError(404, "Topic not planned on this date");

  if (!body.done) {
    await prisma.taskLog.deleteMany({ where: { userId, date: plan.today, taskKey: { in: unitIds.map((u) => `early:${u}`) } } });
    return { ok: true, done: false };
  }
  for (const unitId of unitIds) {
    // remaining planned minutes of this unit across all upcoming days (today's own tasks excluded – they are ticked separately)
    const minutes = plan.days.filter((d) => d.date > plan.today).flatMap((d) => d.items)
      .reduce((a, i) => a + (i.kind === "task" && i.mandatory && i.unitId === unitId ? i.minutes : 0), 0);
    const title = day!.items.find((i) => i.kind === "task" && i.unitId === unitId);
    await prisma.taskLog.upsert({
      where: { userId_date_taskKey: { userId, date: plan.today, taskKey: `early:${unitId}` } },
      create: { userId, date: plan.today, taskKey: `early:${unitId}`, unitId, topicId: body.topicId, title: `Done early: ${title?.kind === "task" ? title.title : unitId}`, category: "technical", mandatory: true, scheduledMinutes: minutes, actualMinutes: minutes },
      update: { scheduledMinutes: minutes, actualMinutes: minutes },
    });
  }
  return { ok: true, done: true };
});
