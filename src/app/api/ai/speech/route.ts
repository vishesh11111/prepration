import { z } from "zod";
import { authed, parseBody } from "@/lib/api";
import { MAX_TTS_CHARS, synthesize } from "@/lib/ai/speech";

const schema = z.object({
  text: z.string().min(1).max(MAX_TTS_CHARS),
  lang: z.enum(["en", "hi"]).default("en"),
  gender: z.enum(["female", "male"]).default("female"),
});

/** POST /api/ai/speech {text, lang, gender} → MP3 (natural OpenAI voice for Hindi / English). */
export const POST = authed(async ({ req }) => {
  const b = await parseBody(req, schema);
  const audio = await synthesize(b.text, b.lang, b.gender);
  return new Response(new Uint8Array(audio), { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=86400" } });
});
