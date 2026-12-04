import { prisma } from "@/lib/db";
import { authed, HttpError } from "@/lib/api";
import { getProvider } from "@/lib/ai/provider";
import { buildSystemPrompt } from "@/lib/ai/prompts";
import { uiLangFrom } from "@/lib/ai/lang";
import { aiReply } from "@/lib/ai/respond";
import { EXERCISE_MAP } from "@/content/exercises";

/** AI code review of a stored submission (requires a configured AI provider). */
export const POST = authed<{ id: string }>(async ({ userId, params, req }) => {
  if (!getProvider()) throw new HttpError(503, "AI review needs an AI provider. Static review and self review are available without one.");
  const sub = await prisma.submission.findFirst({ where: { id: params.id, userId } });
  if (!sub) throw new HttpError(404, "Submission not found");
  const ex = EXERCISE_MAP.get(sub.exerciseId);
  const prompt = `Exercise: ${ex?.title}\nTask: ${ex?.prompt}\nTests passed: ${sub.testsPassed}/${sub.testsTotal}\nStudent explanation: ${sub.explanation || "(none)"}\n\nCode:\n\`\`\`javascript\n${sub.code}\n\`\`\``;
  const lang = uiLangFrom(req);
  const text = await aiReply(buildSystemPrompt("code_review", "Student is a Full Stack Developer with 4+ years experience preparing for German interviews.", lang), [{ role: "user", content: prompt }], lang, { maxTokens: 4000 });
  const score = Math.max(0, Math.min(100, Number(/Score:\s*(\d{1,3})/i.exec(text)?.[1] ?? 0)));
  return prisma.codeReview.create({ data: { submissionId: sub.id, reviewer: "ai", score, summary: text, findings: [] } });
});
