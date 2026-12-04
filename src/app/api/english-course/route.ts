import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { EN_COURSE_MAP, EN_PREFIX } from "@/content/englishCourse";
import { englishTopicId } from "@/lib/englishDeep";

export type CourseProgress = Record<string, { steps: string[]; completed: boolean; best: number }>;

const STEPS = ["learn", "words", "phrases", "dialogue", "mistakes", "speak", "quiz"] as const;
const schema = z.object({
  lessonId: z.string().min(1).max(60),
  step: z.enum(STEPS),
  /** Quiz result in %, kept as the best score. */
  percent: z.number().int().min(0).max(100).optional(),
});
/** A lesson is completed once the quiz is passed (≥ 70 %) and the speaking practice is done. */
const PASS = 70;

function decode(stepsDone: unknown): { steps: string[]; best: number } {
  const all = Array.isArray(stepsDone) ? (stepsDone as string[]) : [];
  const best = Math.max(0, ...all.filter((s) => s.startsWith("best:")).map((s) => Number(s.slice(5)) || 0));
  return { steps: all.filter((s) => !s.startsWith("best:")), best };
}

/** GET → progress of every Hindi → English course lesson. */
export const GET = authed(async ({ userId }) => {
  const rows = await prisma.lessonProgress.findMany({ where: { userId, topicId: { startsWith: EN_PREFIX } } });
  const out: CourseProgress = {};
  for (const r of rows) {
    const { steps, best } = decode(r.stepsDone);
    out[r.topicId.slice(EN_PREFIX.length)] = { steps, best, completed: r.status === "completed" };
  }
  return out;
});

/** POST {lessonId, step, percent?} → records a finished step of a course lesson. */
export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, schema);
  if (!EN_COURSE_MAP.has(body.lessonId)) throw new HttpError(404, "Unknown lesson");
  const topicId = EN_PREFIX + body.lessonId;
  const existing = await prisma.lessonProgress.findUnique({ where: { userId_topicId: { userId, topicId } } });
  const { steps, best: oldBest } = decode(existing?.stepsDone);
  const set = new Set(steps);
  set.add(body.step);
  const best = Math.max(oldBest, body.percent ?? 0);
  const completed = existing?.status === "completed" || (best >= PASS && set.has("speak"));
  const stepsDone = [...set, `best:${best}`];
  const row = await prisma.lessonProgress.upsert({
    where: { userId_topicId: { userId, topicId } },
    create: { userId, topicId, status: completed ? "completed" : "in_progress", stepsDone, completedAt: completed ? new Date() : null },
    update: { stepsDone, status: completed ? "completed" : "in_progress", completedAt: completed ? existing?.completedAt ?? new Date() : null },
  });
  if (row.status === "completed" && existing?.status !== "completed") {
    // the same lesson is a curriculum topic in months 7–10: count it there too (mastery, calendar)
    const topic = englishTopicId(body.lessonId);
    await prisma.lessonProgress.upsert({
      where: { userId_topicId: { userId, topicId: topic } },
      create: { userId, topicId: topic, status: "completed", stepsDone: ["course"], completedAt: new Date() },
      update: { status: "completed", completedAt: new Date() },
    });
  }
  return { steps: [...set], best, completed: row.status === "completed" };
});
