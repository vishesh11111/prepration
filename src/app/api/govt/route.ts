import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { isValidDate } from "@/lib/schedule/dates";
import { EXAM } from "@/content/govt/exams";

/**
 * Government-exam preparation state.
 * Storage (no extra tables): settings and task ticks live in the per-user key/value table VisaItem
 * (itemId "govt:settings" / "govt:t:<taskId>"), test results in QuizAttempt (kind "govt-<task kind>").
 */
const SETTINGS_ID = "govt:settings";
const TASK = "govt:t:";

const settingsSchema = z.object({
  exam: z.string().refine((e) => e in EXAM, "Unknown exam"),
  also: z.array(z.string().refine((e) => e in EXAM, "Unknown exam")).max(9).optional(),
  start: z.string().refine(isValidDate),
  examDate: z.union([z.literal(""), z.string().refine(isValidDate)]).optional(),
  restDay: z.number().int().min(0).max(6).nullable(),
  pace: z.union([z.literal(1), z.literal(2)]).optional(),
  hours: z.union([z.literal(4), z.literal(5), z.literal(6)]).optional(),
  startTime: z.string().regex(/^([01]d|2[0-3]):[0-5]d$/).optional(),
  mainsDate: z.union([z.literal(""), z.string().refine(isValidDate)]).optional(),
  profile: z.object({
    degree: z.enum(["msc-cs", "mca", "mtech-cs", "btech-cs", "bsc-cs", "bca", "btech-other", "bsc-other", "ba", "bcom", "bba", "mba", "pg-other"]),
    dob: z.string().refine(isValidDate).optional(),
    percent: z.number().min(0).max(100).optional(),
    tenth: z.number().min(0).max(100).optional(),
    twelfth: z.number().min(0).max(100).optional(),
    grad: z.number().min(0).max(100).optional(),
    category: z.enum(["obc-ncl", "general", "ews", "sc", "st"]),
    finalYear: z.boolean().optional(),
    state: z.string().regex(/^[A-Z]{2}$/).optional(),
    gender: z.enum(["male", "female", "other"]).optional(),
    pwd: z.boolean().optional(),
  }).optional(),
});
const bodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("settings"), settings: settingsSchema }),
  z.object({ action: z.literal("toggle"), taskId: z.string().min(12).max(120), done: z.boolean() }),
  z.object({
    action: z.literal("attempt"), taskId: z.string().min(5).max(120), kind: z.string().max(20),
    score: z.number().int().min(0), total: z.number().int().min(1).max(500), percent: z.number().int().min(0).max(100),
    marks: z.number(), topicIds: z.array(z.string().max(40)).max(80),
    perTopic: z.record(z.object({ correct: z.number().int().min(0), total: z.number().int().min(0) })),
    given: z.record(z.number().int().min(0).max(3)),
  }),
]);

export const GET = authed(async ({ userId }) => {
  const [items, attempts] = await Promise.all([
    prisma.visaItem.findMany({ where: { userId, itemId: { startsWith: "govt:" } } }),
    prisma.quizAttempt.findMany({ where: { userId, kind: { startsWith: "govt-" } }, orderBy: { createdAt: "desc" }, take: 500 }),
  ]);
  const s = items.find((i) => i.itemId === SETTINGS_ID);
  let settings: unknown = null;
  try { settings = s ? JSON.parse(s.notes) : null; } catch { settings = null; }
  return {
    settings,
    done: items.filter((i) => i.itemId.startsWith(TASK) && i.done).map((i) => i.itemId.slice(TASK.length)),
    attempts: attempts.map((a) => ({ quizId: a.quizId, kind: a.kind, score: a.score, total: a.total, percent: a.percent, createdAt: a.createdAt, answers: a.answers })),
  };
});

export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, bodySchema);
  if (body.action === "settings") {
    const notes = JSON.stringify({ ...body.settings, examDate: body.settings.examDate || undefined, mainsDate: body.settings.mainsDate || undefined });
    await prisma.visaItem.upsert({ where: { userId_itemId: { userId, itemId: SETTINGS_ID } }, create: { userId, itemId: SETTINGS_ID, notes }, update: { notes } });
    return { ok: true };
  }
  if (body.action === "toggle") {
    const itemId = TASK + body.taskId;
    await prisma.visaItem.upsert({ where: { userId_itemId: { userId, itemId } }, create: { userId, itemId, done: body.done }, update: { done: body.done } });
    return { ok: true };
  }
  if (body.score > body.total) throw new HttpError(400, "score > total");
  await prisma.quizAttempt.create({
    data: {
      userId, quizId: `govt:${body.taskId}`, kind: `govt-${body.kind}`, score: body.score, total: body.total, percent: body.percent,
      topicIds: body.topicIds, answers: { given: body.given, perTopic: body.perTopic, marks: body.marks, max: body.total },
    },
  });
  // finishing a test also ticks the task
  const itemId = TASK + body.taskId;
  await prisma.visaItem.upsert({ where: { userId_itemId: { userId, itemId } }, create: { userId, itemId, done: true }, update: { done: true } });
  return { ok: true };
});
