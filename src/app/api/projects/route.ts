import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { PROJECT_MAP } from "@/content/projects";

const schema = z.object({
  key: z.string().max(50),
  status: z.enum(["not_started", "in_progress", "completed"]).optional(),
  milestones: z.record(z.string(), z.object({ done: z.boolean(), evidence: z.string().max(2000) })).optional(),
  repoUrl: z.union([z.literal(""), z.string().url().max(500)]).optional(),
  demoUrl: z.union([z.literal(""), z.string().url().max(500)]).optional(),
  notes: z.string().max(20000).optional(),
  permission: z.string().max(5000).optional(),
});

export const GET = authed(async ({ userId }) => prisma.project.findMany({ where: { userId } }));

export const PUT = authed(async ({ userId, req }) => {
  const body = await parseBody(req, schema);
  const def = PROJECT_MAP.get(body.key);
  if (!def) throw new HttpError(404, "Unknown project");
  if (body.milestones) {
    for (const [id, m] of Object.entries(body.milestones)) {
      if (!def.milestones.some((x) => x.id === id)) throw new HttpError(422, `Unknown milestone ${id}`);
      if (m.done && m.evidence.trim().length < 3) throw new HttpError(422, "Evidence (link or description) is required to mark a milestone done");
    }
    if (body.key === "capstone-1" && body.milestones.improve?.done && !(body.permission ?? "").trim()) {
      const existing = await prisma.project.findUnique({ where: { userId_key: { userId, key: body.key } } });
      if (!existing?.permission.trim()) throw new HttpError(422, "Record the permission/confidentiality decision before marking improvements done");
    }
  }
  const { key, ...data } = body;
  return prisma.project.upsert({
    where: { userId_key: { userId, key } },
    create: { userId, key, title: def.title, ...data },
    update: data,
  });
});
