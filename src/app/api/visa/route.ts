import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { OFFICIAL_SOURCES, VISA_CHECKLIST } from "@/content/career";
import { isValidDate } from "@/lib/schedule/dates";

const schema = z.object({
  itemId: z.string().max(60),
  done: z.boolean().optional(),
  notes: z.string().max(10000).optional(),
  verifiedAt: z.union([z.literal(""), z.string().refine(isValidDate)]).optional(),
});

// govt-exam prep rows ("govt:…") share this table — keep them out of the visa checklist
export const GET = authed(async ({ userId }) => prisma.visaItem.findMany({ where: { userId, NOT: { itemId: { startsWith: "govt:" } } } }));

/** Checklist items and official-source verification records share this table (ids are unique). */
export const PUT = authed(async ({ userId, req }) => {
  const body = await parseBody(req, schema);
  const known = VISA_CHECKLIST.some((v) => v.id === body.itemId) || OFFICIAL_SOURCES.some((s) => `src:${s.id}` === body.itemId);
  if (!known) throw new HttpError(404, "Unknown item");
  const { itemId, ...data } = body;
  return prisma.visaItem.upsert({ where: { userId_itemId: { userId, itemId } }, create: { userId, itemId, ...data }, update: data });
});
