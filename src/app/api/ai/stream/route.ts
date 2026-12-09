import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { aiStream, getProvider, type ChatTurn } from "@/lib/ai/provider";
import { buildSystemPrompt } from "@/lib/ai/prompts";
import { uiLangFrom } from "@/lib/ai/lang";
import { REWRITE } from "@/lib/ai/langCheck";
import { LESSON_SECTIONS, partInstruction } from "@/lib/ai/lessonParts";
import { govtContext, studentContext } from "@/lib/ai/context";

const schema = z.object({
  threadId: z.string().min(1).max(100),
  mode: z.enum(["ask", "exam_doubt"]),
  message: z.string().min(1).max(20000),
  topicId: z.string().max(100).optional(),
  lang: z.enum(["en", "hi"]).optional(),
  /** one section (1–10) of a full lesson */
  part: z.number().int().min(1).max(10).optional(),
  /** rewrite this text into the selected language instead of answering */
  rewrite: z.boolean().optional(),
});

/**
 * POST /api/ai/stream → the AI answer as a plain-text stream (Ask AI box).
 * Nothing is saved here: the browser saves the finished chat with /api/ai/chat/save.
 * Short, streamed requests never hit the host's function time limit, and the text shows up live.
 */
export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, schema);
  if (!getProvider()) throw new HttpError(503, "The AI teacher needs an AI provider (set OPENAI_API_KEY on the server).");
  const lang = body.lang ?? uiLangFrom(req);
  let stream: ReadableStream<Uint8Array>;
  if (body.rewrite) {
    stream = await aiStream(REWRITE[lang], [{ role: "user", content: body.message }], { maxTokens: 4000 });
  } else {
    const history = await prisma.chatMessage.findMany({ where: { userId, threadId: body.threadId }, orderBy: { createdAt: "asc" }, take: 40 });
    const messages: ChatTurn[] = [...history.map((m) => ({ role: m.role as ChatTurn["role"], content: m.content })), { role: "user", content: body.message + (body.part ? partInstruction(body.part) : "") }]; // repeated last: models follow the latest words best
    const ctx = body.mode === "exam_doubt" ? await govtContext(userId, body.topicId) : await studentContext(userId, body.topicId);
    const system = buildSystemPrompt(body.mode, ctx, lang) + (body.part ? partInstruction(body.part) : "");
    const maxTokens = body.part ? LESSON_SECTIONS[body.part - 1]!.tokens : body.mode === "exam_doubt" ? 5000 : 3000;
    stream = await aiStream(system, messages, { maxTokens });
  }
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Accel-Buffering": "no" } });
});

export const maxDuration = 60;
export const dynamic = "force-dynamic";
