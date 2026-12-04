import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { DESIGN_PROBLEMS, DESIGN_SECTIONS } from "@/content/systemDesign";
import { getProvider } from "@/lib/ai/provider";
import { buildSystemPrompt } from "@/lib/ai/prompts";
import { uiLangFrom } from "@/lib/ai/lang";
import { aiReply } from "@/lib/ai/respond";

const sectionIds = DESIGN_SECTIONS.map((s) => s.id) as [string, ...string[]];
const schema = z.object({
  problemId: z.string().max(60),
  sections: z.record(z.enum(sectionIds), z.string().max(30000)).optional(),
  selfScore: z.record(z.enum(sectionIds), z.number().int().min(0).max(5)).optional(),
  requestAiReview: z.boolean().optional(),
});

export const GET = authed(async ({ userId }) => prisma.designAttempt.findMany({ where: { userId } }));

export const PUT = authed(async ({ userId, req }) => {
  const body = await parseBody(req, schema);
  const problem = DESIGN_PROBLEMS.find((p) => p.id === body.problemId);
  if (!problem) throw new HttpError(404, "Unknown design problem");
  const existing = await prisma.designAttempt.findUnique({ where: { userId_problemId: { userId, problemId: body.problemId } } });
  const sections = { ...((existing?.sections as object) ?? {}), ...(body.sections ?? {}) } as Record<string, string>;
  const selfScore = { ...((existing?.selfScore as object) ?? {}), ...(body.selfScore ?? {}) };
  let aiReview = existing?.aiReview ?? "";
  if (body.requestAiReview) {
    if (!getProvider()) throw new HttpError(503, "AI review needs an AI provider. Use the self-assessment rubric meanwhile.");
    const doc = DESIGN_SECTIONS.map((s) => `## ${s.title}\n${sections[s.id] || "(empty)"}`).join("\n\n");
    const lang = uiLangFrom(req);
    aiReview = await aiReply(buildSystemPrompt("system_design", "Review a written system design.", lang), [
      { role: "user", content: `Review my design for "${problem.title}". For each section give strengths, gaps and one probing interview follow-up question. End with an overall score 0–100.\n\n${doc}` },
    ], lang, { maxTokens: 6000 });
  }
  return prisma.designAttempt.upsert({
    where: { userId_problemId: { userId, problemId: body.problemId } },
    create: { userId, problemId: body.problemId, sections, selfScore, aiReview },
    update: { sections, selfScore, aiReview },
  });
});
