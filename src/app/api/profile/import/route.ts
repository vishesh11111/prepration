import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody } from "@/lib/api";
import { parseResume } from "@/lib/resumeParser";

/** Parses pasted resume text, stores the raw text, and returns suggestions (nothing is overwritten). */
export const POST = authed(async ({ userId, req }) => {
  const { text } = await parseBody(req, z.object({ text: z.string().min(20).max(30000) }));
  await prisma.profile.update({ where: { userId }, data: { rawResume: text } });
  return parseResume(text);
});
