import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createSessionCookie, verifyPassword } from "@/lib/auth";
import { credentialsSchema } from "@/lib/schemas";
import { HttpError, parseBody, toErrorResponse } from "@/lib/api";
import { logger } from "@/lib/logger";

// Simple in-memory brute-force protection (per process). Use Redis in multi-instance deployments.
const attempts = new Map<string, { count: number; until: number }>();

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
    const a = attempts.get(ip);
    if (a && a.until > Date.now()) throw new HttpError(429, "Too many attempts. Try again in a few minutes.");
    const body = await parseBody(req, credentialsSchema.extend({ password: credentialsSchema.shape.password.min(1) }));
    const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
    const ok = user ? await verifyPassword(body.password, user.passwordHash) : false;
    if (!user || !ok) {
      const next = { count: (a?.count ?? 0) + 1, until: 0 };
      if (next.count >= 5) next.until = Date.now() + 5 * 60_000;
      attempts.set(ip, next);
      logger.warn("failed login", { ip });
      throw new HttpError(401, "Invalid email or password");
    }
    attempts.delete(ip);
    await createSessionCookie(user.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return toErrorResponse(err, crypto.randomUUID(), req);
  }
}
