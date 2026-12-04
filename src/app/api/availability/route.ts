import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { availabilitySchema } from "@/lib/schemas";
import { isValidDate } from "@/lib/schedule/dates";

export const GET = authed(async ({ userId }) => prisma.availability.findMany({ where: { userId }, orderBy: { date: "asc" } }));

/** Override availability for one date: 0 = day off, 240–360 = study minutes. */
export const PUT = authed(async ({ userId, req }) => {
  const d = await parseBody(req, availabilitySchema);
  return prisma.availability.upsert({
    where: { userId_date: { userId, date: d.date } },
    create: { userId, ...d },
    update: { minutes: d.minutes, note: d.note },
  });
});

export const DELETE = authed(async ({ userId, req }) => {
  const date = new URL(req.url).searchParams.get("date") ?? "";
  if (!z.string().refine(isValidDate).safeParse(date).success) throw new HttpError(400, "date required");
  await prisma.availability.deleteMany({ where: { userId, date } });
  return { ok: true };
});
