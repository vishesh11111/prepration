import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSessionCookie, hashPassword } from "@/lib/auth";
import { credentialsSchema } from "@/lib/schemas";
import { HttpError, parseBody, toErrorResponse } from "@/lib/api";
import { DEFAULT_PROFILE } from "@/content/profile";
import { isValidDate } from "@/lib/schedule/dates";

const setupSchema = credentialsSchema.extend({
  programStart: z.string().refine(isValidDate, "Invalid start date"),
});

/** First-run setup: creates the single student account seeded with the real resume data. */
export async function POST(req: Request) {
  try {
    const body = await parseBody(req, setupSchema);
    const existing = await prisma.user.count();
    if (existing > 0) throw new HttpError(409, "Setup already completed. Please sign in.");
    const user = await prisma.user.create({
      data: {
        email: body.email.toLowerCase(),
        passwordHash: await hashPassword(body.password),
        profile: { create: { ...DEFAULT_PROFILE, email: body.email.toLowerCase() } },
        settings: { create: { programStart: body.programStart } },
      },
    });
    await createSessionCookie(user.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return toErrorResponse(err, crypto.randomUUID(), req);
  }
}
