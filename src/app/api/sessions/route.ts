import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { sessionSchema } from "@/lib/schemas";
import { getSettings } from "@/lib/services/plan";
import { todayIn } from "@/lib/schedule/dates";

/** Timer for actual study/break time (tracked separately from scheduled time). */
export const GET = authed(async ({ userId, req }) => {
  const s = await getSettings(userId);
  const date = new URL(req.url).searchParams.get("date") ?? todayIn(s.timezone);
  const sessions = await prisma.studySession.findMany({ where: { userId, date }, orderBy: { startedAt: "asc" } });
  const totals = { study: 0, break: 0, optional: 0 };
  for (const x of sessions) totals[x.kind as keyof typeof totals] += x.minutes;
  const open = sessions.find((x) => !x.endedAt) ?? null;
  return { date, sessions, totals, open };
});

export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, sessionSchema);
  const s = await getSettings(userId);
  const date = todayIn(s.timezone);
  const open = await prisma.studySession.findFirst({ where: { userId, endedAt: null } });
  if (body.action === "start") {
    if (open) {
      const minutes = Math.max(0, Math.round((Date.now() - open.startedAt.getTime()) / 60000));
      await prisma.studySession.update({ where: { id: open.id }, data: { endedAt: new Date(), minutes } });
    }
    return prisma.studySession.create({ data: { userId, date, kind: body.kind, taskKey: body.taskKey ?? null, startedAt: new Date() } });
  }
  if (!open) throw new HttpError(400, "No running timer");
  const minutes = Math.min(600, Math.max(0, Math.round((Date.now() - open.startedAt.getTime()) / 60000)));
  return prisma.studySession.update({ where: { id: open.id }, data: { endedAt: new Date(), minutes } });
});
