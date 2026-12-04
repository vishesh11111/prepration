import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { aiChat, getProvider } from "@/lib/ai/provider";
import { logger } from "@/lib/logger";

const schema = z.object({ text: z.string().min(1).max(4000), to: z.enum(["hi", "en"]) });
const GOOGLE = "https://clients5.google.com/translate_a/t?client=dict-chrome-ex";

/**
 * POST /api/translate {text, to} – translates text the learner selected (on their click).
 * Personal details from the profile (name, email, phone, city) are masked before anything leaves
 * the server and restored afterwards. Google Translate first; OpenAI as fallback if configured.
 */
export const POST = authed(async ({ userId, req }) => {
  const { text, to } = await parseBody(req, schema);
  const from = to === "hi" ? "en" : "hi";

  const profile = await prisma.profile.findUnique({ where: { userId }, select: { fullName: true, email: true, phone: true, location: true } });
  const secrets = [profile?.email, profile?.phone, profile?.fullName, ...(profile?.fullName ?? "").split(/\s+/), ...(profile?.location ?? "").split(/[\s,]+/)]
    .filter((s): s is string => !!s && s.length >= 3)
    .sort((a, b) => b.length - a.length);
  const parts: string[] = [];
  let masked = text;
  for (const s of secrets) {
    masked = masked.replace(new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (m) => { parts.push(m); return `[[${parts.length}]]`; });
  }
  const unmask = (s: string) => s.replace(/\[\s*\[\s*(\d+)\s*\]\s*\]/g, (_, n: string) => parts[Number(n) - 1] ?? "");

  try {
    const body = new URLSearchParams({ sl: from, tl: to, q: masked });
    const res = await fetch(GOOGLE, { method: "POST", body, headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(15_000) });
    if (res.ok) {
      const data = (await res.json()) as unknown;
      const out = Array.isArray(data) ? data.map((x) => (Array.isArray(x) ? String(x[0]) : String(x))).join(" ") : "";
      if (out.trim()) return { text: unmask(out), engine: "google" };
    }
    logger.warn("translate google failed", { status: res.status });
  } catch (err) {
    logger.warn("translate google error", { error: err instanceof Error ? err.message : String(err) });
  }

  if (getProvider()) {
    const instruction = to === "hi"
      ? "Translate the user's text into simple, natural Hindi (Devanagari). Keep technical terms, code, product names and placeholders like [[1]] unchanged. Reply with the translation only."
      : "Translate the user's text into clear English. Keep code, product names and placeholders like [[1]] unchanged. Reply with the translation only.";
    const out = await aiChat(instruction, [{ role: "user", content: masked }], { maxTokens: 2000 });
    return { text: unmask(out), engine: "openai" };
  }
  throw new HttpError(502, "Translation service is not reachable right now. Try again later.");
});
