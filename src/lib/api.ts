import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodTypeAny, type z } from "zod";
import { Prisma } from "@prisma/client";
import { currentUserId } from "./auth";
import { logger } from "./logger";
import { AIRequestError, AIUnavailableError } from "./ai/provider";

export class HttpError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

type Ctx<P> = { userId: string; params: P; req: Request };

/**
 * Wraps an authenticated route handler with auth, consistent JSON errors and logging.
 * Every handler receives a verified userId; all queries must be scoped by it.
 */
export function authed<P = Record<string, string>>(handler: (ctx: Ctx<P>) => Promise<unknown>) {
  return async (req: Request, route: { params: Promise<P> }) => {
    const started = Date.now();
    const reqId = crypto.randomUUID();
    try {
      const userId = await currentUserId();
      if (!userId) throw new HttpError(401, "Not authenticated");
      const params = (await route?.params) ?? ({} as P);
      const result = await handler({ userId, params, req });
      if (result instanceof Response) return result;
      return NextResponse.json(result ?? { ok: true });
    } catch (err) {
      return toErrorResponse(err, reqId, req);
    } finally {
      logger.debug("api", { reqId, method: req.method, path: new URL(req.url).pathname, ms: Date.now() - started });
    }
  };
}

export function toErrorResponse(err: unknown, reqId: string, req: Request) {
  if (err instanceof HttpError) return NextResponse.json({ error: err.message, details: err.details }, { status: err.status });
  if (err instanceof AIUnavailableError) return NextResponse.json({ error: err.message }, { status: 503 });
  if (err instanceof AIRequestError) return NextResponse.json({ error: err.message }, { status: err.status === 429 ? 429 : 502 });
  if (err instanceof ZodError) return NextResponse.json({ error: "Validation failed", details: err.flatten() }, { status: 422 });
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2025") return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (err.code === "P2002") return NextResponse.json({ error: "Already exists" }, { status: 409 });
  }
  logger.error("unhandled api error", { reqId, path: new URL(req.url).pathname, error: err instanceof Error ? err.message : String(err) });
  return NextResponse.json({ error: "Internal server error", reqId }, { status: 500 });
}

export async function parseBody<S extends ZodTypeAny>(req: Request, schema: S): Promise<z.infer<S>> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw new HttpError(400, "Invalid JSON body");
  }
  return schema.parse(json);
}
