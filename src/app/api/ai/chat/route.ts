import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { chatSchema } from "@/lib/schemas";
import { getProvider, type ChatTurn } from "@/lib/ai/provider";
import { aiReply } from "@/lib/ai/respond";
import { buildSystemPrompt } from "@/lib/ai/prompts";
import { uiLangFrom } from "@/lib/ai/lang";
import { masteryMap } from "@/lib/services/plan";
import { TOPIC_MAP } from "@/content/curriculum";
import { MASTERY_LABEL } from "@/lib/mastery";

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
  const threadId = new URL(req.url).searchParams.get("threadId");
  if (!threadId) {
    const threads = await prisma.chatMessage.groupBy({ by: ["threadId", "mode"], where: { userId }, _max: { createdAt: true }, orderBy: { _max: { createdAt: "desc" } }, take: 30 });
    return threads.map((t) => ({ threadId: t.threadId, mode: t.mode, last: t._max.createdAt }));
  }
  return prisma.chatMessage.findMany({ where: { userId, threadId }, orderBy: { createdAt: "asc" } });
});

export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, chatSchema);
  if (!getProvider()) throw new HttpError(503, "The AI instructor needs an AI provider (set OPENAI_API_KEY in the server .env and restart). Static lessons, quizzes and reviews work without it.");
  const history = await prisma.chatMessage.findMany({ where: { userId, threadId: body.threadId }, orderBy: { createdAt: "asc" }, take: 40 });
  const messages: ChatTurn[] = [...history.map((m) => ({ role: m.role as ChatTurn["role"], content: m.content })), { role: "user", content: body.message }];
  const lang = body.lang ?? uiLangFrom(req);
  const system = buildSystemPrompt(body.mode, await studentContext(userId, body.topicId), lang);
  const reply = await aiReply(system, messages, lang, { mode: body.mode });
  await prisma.chatMessage.createMany({
    data: [
      { userId, threadId: body.threadId, mode: body.mode, role: "user", content: body.message, topicId: body.topicId ?? null },
      { userId, threadId: body.threadId, mode: body.mode, role: "assistant", content: reply, topicId: body.topicId ?? null },
    ],
  });
  return { reply };
});
