import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody } from "@/lib/api";

const schema = z.object({
  threadId: z.string().min(1).max(100),
  mode: z.enum(["ask", "exam_doubt"]),
  message: z.string().min(1).max(20000),
  reply: z.string().min(1).max(100000),
  topicId: z.string().max(100).optional(),
});

/** POST /api/ai/chat/save — stores a finished (streamed) question + answer in the chat history. */
export const POST = authed(async ({ userId, req }) => {
  const b = await parseBody(req, schema);
  await prisma.chatMessage.createMany({
    data: [
      { userId, threadId: b.threadId, mode: b.mode, role: "user", content: b.message, topicId: b.topicId ?? null },
      { userId, threadId: b.threadId, mode: b.mode, role: "assistant", content: b.reply, topicId: b.topicId ?? null },
    ],
  });
  return { ok: true };
});
