import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { chatSchema } from "@/lib/schemas";
import { getProvider, type ChatTurn } from "@/lib/ai/provider";
import { aiFullLesson, aiReply, BUDGET_MS, isFullLesson } from "@/lib/ai/respond";
import { buildSystemPrompt } from "@/lib/ai/prompts";
import { uiLangFrom } from "@/lib/ai/lang";
import { masteryMap } from "@/lib/services/plan";
import { TOPIC_MAP } from "@/content/curriculum";
import { MASTERY_LABEL } from "@/lib/mastery";
import { shownQuestion, threadTitle } from "@/lib/ai/thread-title";
import { SUBJECT as GOVT_SUBJECT, TOPIC as GOVT_TOPIC } from "@/content/govt/topics";
import { LESSON_STEPS as GOVT_STEPS } from "@/content/govt/lessons";
import { EXAM, type ExamId } from "@/content/govt/exams";
import { examBrief } from "@/lib/govt/examBrief";

/** The student's government exams (from their saved plan) as a pattern brief for the exam teacher. */
async function govtContext(userId: string, topicId?: string): Promise<string> {
  const row = await prisma.visaItem.findUnique({ where: { userId_itemId: { userId, itemId: "govt:settings" } } });
  type Saved = { exam?: string; also?: string[] };
  let s: Saved = {};
  try { s = row ? (JSON.parse(row.notes) as Saved) : {}; } catch { s = {}; }
  const exams = [...new Set([s.exam, ...(s.also ?? [])])].filter((e): e is ExamId => !!e && e in EXAM);
  return examBrief(exams, topicId && topicId in GOVT_TOPIC ? topicId : undefined);
}

async function studentContext(userId: string, topicId?: string): Promise<string> {
  const [profile, mastery, quizzes, english] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    masteryMap(userId),
    prisma.quizAttempt.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.quizAttempt.findFirst({ where: { userId, kind: "english" }, orderBy: { createdAt: "desc" } }),
  ]);
  const counts: Record<string, number> = {};
  const weak: string[] = [];
  for (const [id, m] of mastery) {
    counts[m.level] = (counts[m.level] ?? 0) + 1;
    if (m.level === "needs_revision") weak.push(TOPIC_MAP.get(id)?.title ?? id);
  }
  const t = topicId ? TOPIC_MAP.get(topicId) : undefined;
  const exp = (profile?.experience as { title: string; company: string; from: string; to: string }[] | undefined) ?? [];
  return [
    `Name: ${profile?.fullName}; location: ${profile?.location}; goal: ${profile?.goal}`,
    `Experience: ${exp.map((e) => `${e.title} at ${e.company} (${e.from}–${e.to})`).join("; ")}`,
    `Mastery counts: ${Object.entries(counts).map(([k, v]) => `${MASTERY_LABEL[k as keyof typeof MASTERY_LABEL]}=${v}`).join(", ")}`,
    `Weak topics: ${weak.slice(0, 10).join(", ") || "none detected yet"}`,
    `Recent quiz scores: ${quizzes.map((q) => `${q.quizId} ${q.percent}%`).join("; ") || "none"}`,
    `Latest English assessment: ${english ? `${english.percent}%` : "none yet"} (English level is not certified).`,
    t ? `Current topic: ${t.title} (Month ${t.month}). Key points: ${t.points.join(" | ")}. Assignment: ${t.assignment}` : "",
  ].filter(Boolean).join("\n");
}

export const GET = authed(async ({ userId, req }) => {
  const url = new URL(req.url);
  const threadId = url.searchParams.get("threadId");
  // Ask-AI history: recent "ask" / "exam_doubt" conversations with a title and the student's last question
  if (!threadId && url.searchParams.get("scope") === "ask") {
    const groups = await prisma.chatMessage.groupBy({ by: ["threadId", "mode"], where: { userId, mode: { in: ["ask", "exam_doubt"] } }, _max: { createdAt: true }, _count: { _all: true }, orderBy: { _max: { createdAt: "desc" } }, take: 40 });
    const ids = groups.map((g) => g.threadId);
    const firsts = ids.length ? await prisma.chatMessage.findMany({ where: { userId, threadId: { in: ids }, role: "user" }, orderBy: { createdAt: "asc" }, select: { threadId: true, content: true, topicId: true } }) : [];
    const first = new Map<string, { content: string; topicId: string | null }>();
    const last = new Map<string, string>();
    for (const m of firsts) { if (!first.has(m.threadId)) first.set(m.threadId, { content: m.content, topicId: m.topicId }); last.set(m.threadId, m.content); }
    return groups.map((g) => {
      const f = first.get(g.threadId)?.content ?? "";
      // lesson chats are named "doubt:<topic>:<lesson>:<time>" — chapter and lesson come from the course data
      const dm = /^doubt\d*:([\w-]+):(\d+):/.exec(g.threadId);
      const topicId = dm?.[1] ?? first.get(g.threadId)?.topicId ?? null;
      const topic = topicId ? GOVT_TOPIC[topicId] : undefined;
      const lessonNo = dm ? Number(dm[2]) + 1 : Number(/^Lesson (\d+) of/m.exec(f)?.[1]) || null;
      const page = /on the page "([^"]+)" \(([^)]+)\)/.exec(f);
      return {
        threadId: g.threadId, mode: g.mode, last: g._max.createdAt, messages: g._count._all,
        title: threadTitle(f), lastQuestion: shownQuestion(last.get(g.threadId) ?? "").slice(0, 160), topicId,
        chapter: topic?.name ?? /^Chapter: (.+?) \(subject/m.exec(f)?.[1] ?? null,
        subject: topic ? GOVT_SUBJECT[topic.subject]?.name ?? null : /\(subject: ([^)]+)\)/.exec(f)?.[1] ?? null,
        lessonNo, lessonTitle: topicId && lessonNo ? GOVT_STEPS[topicId]?.[lessonNo - 1] ?? null : /^Lesson \d+ of \d+: (.+?)\.?$/m.exec(f)?.[1] ?? null,
        page: page?.[1] ?? null, path: page?.[2] ?? null,
      };
    });
  }
  if (!threadId) {
    const threads = await prisma.chatMessage.groupBy({ by: ["threadId", "mode"], where: { userId }, _max: { createdAt: true }, orderBy: { _max: { createdAt: "desc" } }, take: 30 });
    return threads.map((t) => ({ threadId: t.threadId, mode: t.mode, last: t._max.createdAt }));
  }
  return prisma.chatMessage.findMany({ where: { userId, threadId }, orderBy: { createdAt: "asc" } });
});

export const POST = authed(async ({ userId, req }) => {
  const started = Date.now(); // the live host stops a request after 60 s — the AI work is budgeted from here
  const body = await parseBody(req, chatSchema);
  if (!getProvider()) throw new HttpError(503, "The AI instructor needs an AI provider (set OPENAI_API_KEY in the server .env and restart). Static lessons, quizzes and reviews work without it.");
  const history = await prisma.chatMessage.findMany({ where: { userId, threadId: body.threadId }, orderBy: { createdAt: "asc" }, take: 40 });
  const messages: ChatTurn[] = [...history.map((m) => ({ role: m.role as ChatTurn["role"], content: m.content })), { role: "user", content: body.message }];
  const lang = body.lang ?? uiLangFrom(req);
  const system = buildSystemPrompt(body.mode, body.mode === "exam_doubt" ? await govtContext(userId, body.topicId) : await studentContext(userId, body.topicId), lang);
  const deadline = started + BUDGET_MS;
  const reply = body.mode === "exam_doubt" && isFullLesson(body.message)
    ? await aiFullLesson(system, messages, lang, deadline)
    : await aiReply(system, messages, lang, { mode: body.mode, maxTokens: body.mode === "exam_doubt" ? 6000 : undefined, deadline });
  if (!reply.trim()) throw new HttpError(502, "The AI returned an empty answer. Please try again.");
  await prisma.chatMessage.createMany({
    data: [
      { userId, threadId: body.threadId, mode: body.mode, role: "user", content: body.message, topicId: body.topicId ?? null },
      { userId, threadId: body.threadId, mode: body.mode, role: "assistant", content: reply, topicId: body.topicId ?? null },
    ],
  });
  return { reply };
});

/** Delete one Ask-AI conversation from the history. */
export const DELETE = authed(async ({ userId, req }) => {
  const threadId = new URL(req.url).searchParams.get("threadId");
  if (!threadId) throw new HttpError(400, "threadId is required");
  await prisma.chatMessage.deleteMany({ where: { userId, threadId } });
  return { ok: true };
});
export const maxDuration = 60;
