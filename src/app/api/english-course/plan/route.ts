import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { DEFAULT_PLAN, MINUTE_OPTIONS, buildSessions, type DoneMap, type PlanConfig } from "@/lib/englishPlan";

/** Plan settings + ticked days live in one LessonProgress row (no extra table needed). */
const KEY = "ecplan";
type Stored = { cfg: PlanConfig | null; done: DoneMap };
export type PlanState = Stored;

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const cfgSchema = z.object({
  start: date,
  minutes: z.number().int().refine((m) => (MINUTE_OPTIONS as readonly number[]).includes(m), "Unsupported minutes"),
  daysPerWeek: z.union([z.literal(5), z.literal(6), z.literal(7)]),
});
const tickSchema = z.object({ sessionId: z.string().min(3).max(80), done: z.boolean(), date });

async function load(userId: string): Promise<Stored> {
  const row = await prisma.lessonProgress.findUnique({ where: { userId_topicId: { userId, topicId: KEY } } });
  const v = row?.stepsDone as Partial<Stored> | null | undefined;
  const obj = v && typeof v === "object" && !Array.isArray(v) ? v : {};
  return { cfg: obj.cfg ? { ...DEFAULT_PLAN, ...obj.cfg } : null, done: obj.done ?? {} };
}
async function save(userId: string, s: Stored) {
  await prisma.lessonProgress.upsert({
    where: { userId_topicId: { userId, topicId: KEY } },
    create: { userId, topicId: KEY, status: "in_progress", stepsDone: s },
    update: { stepsDone: s },
  });
  return s;
}

export const GET = authed(async ({ userId }) => load(userId));

/** PUT {start, minutes, daysPerWeek} → saves the plan settings (ticks are kept). */
export const PUT = authed(async ({ userId, req }) => {
  const cfg = await parseBody(req, cfgSchema);
  return save(userId, { ...(await load(userId)), cfg });
});

/** POST {sessionId, done, date} → ticks / unticks one study day. */
export const POST = authed(async ({ userId, req }) => {
  const b = await parseBody(req, tickSchema);
  const s = await load(userId);
  if (!s.cfg) throw new HttpError(400, "Create the plan first");
  const known = new Set([...buildSessions(s.cfg.minutes), ...buildSessions(30)].map((x) => x.id));
  if (!known.has(b.sessionId)) throw new HttpError(404, "Unknown session");
  const done = { ...s.done };
  if (b.done) done[b.sessionId] = b.date; else delete done[b.sessionId];
  return save(userId, { ...s, done });
});
