import "server-only";
import crypto from "node:crypto";
import { logger } from "@/lib/logger";
import { AIRequestError, AIUnavailableError } from "./provider";

/**
 * OpenAI voice (text-to-speech) and transcription (speech-to-text), server-side only.
 *  - TTS: OPENAI_TTS_MODEL (default gpt-4o-mini-tts, falls back to tts-1) — natural Hindi + English.
 *  - STT: OPENAI_STT_MODEL (default gpt-4o-transcribe, falls back to whisper-1) — understands
 *    Hindi, Hinglish and English far better than the browser's built-in recognition.
 * The API key never reaches the browser.
 */
const BASE = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
const key = () => {
  const k = (process.env.OPENAI_API_KEY ?? "").trim();
  if (!k) throw new AIUnavailableError();
  return k;
};

export type VoiceLang = "en" | "hi";
export type VoiceGender = "female" | "male";
export const MAX_TTS_CHARS = 4000;

const VOICE: Record<VoiceGender, string> = { female: "nova", male: "onyx" };
const STYLE: Record<VoiceLang, string> = {
  hi: "Speak natural, warm Hindi like a friendly Indian teacher. Pronounce English technical words (JavaScript, function, call stack, API) the way Indian developers say them. Clear and calm, moderate pace.",
  en: "Speak clear, friendly English with a light neutral Indian accent, like a patient teacher. Moderate pace, natural pauses.",
};

// Small in-memory cache: repeated "Listen" / "Read page" on the same text costs nothing.
const cache = new Map<string, Buffer>();
let cacheBytes = 0;
function remember(k: string, b: Buffer) {
  cache.set(k, b);
  cacheBytes += b.length;
  while (cacheBytes > 30 * 1024 * 1024 || cache.size > 300) {
    const first = cache.keys().next().value as string;
    cacheBytes -= cache.get(first)?.length ?? 0;
    cache.delete(first);
  }
}

async function postSpeech(model: string, text: string, lang: VoiceLang, gender: VoiceGender): Promise<Response> {
  const body: Record<string, unknown> = { model, voice: VOICE[gender], input: text, response_format: "mp3" };
  if (!/^tts-1/.test(model)) body.instructions = STYLE[lang]; // only the gpt-4o TTS models take a speaking style
  return fetch(`${BASE}/audio/speech`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key()}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(60_000),
  });
}

function explain(status: number, code?: string): AIRequestError {
  if (status === 401) return new AIRequestError("The AI provider rejected the API key. Check OPENAI_API_KEY in .env.", 401);
  if (status === 429) return new AIRequestError(code === "insufficient_quota" ? "Your OpenAI account has no credit/quota left." : "AI rate limit reached — try again in a minute.", 429);
  return new AIRequestError(`AI voice error (${status}).`, status);
}

/** MP3 audio for `text` (max MAX_TTS_CHARS characters). */
export async function synthesize(text: string, lang: VoiceLang, gender: VoiceGender): Promise<Buffer> {
  const input = text.trim().slice(0, MAX_TTS_CHARS);
  if (!input) throw new AIRequestError("Nothing to read.", 400);
  key(); // not configured → AIUnavailableError (503), so the app falls back to the device voice
  const primary = process.env.OPENAI_TTS_MODEL?.trim() || "gpt-4o-mini-tts";
  const id = crypto.createHash("sha1").update(`${primary}|${gender}|${lang}|${input}`).digest("hex");
  const hit = cache.get(id);
  if (hit) return hit;
  let res: Response;
  try {
    res = await postSpeech(primary, input, lang, gender);
    if (res.status === 404 || res.status === 400) res = await postSpeech("tts-1", input, lang, gender); // older accounts/models
  } catch (err) {
    logger.warn("tts network error", { error: err instanceof Error ? err.message : String(err) });
    throw new AIRequestError("Could not reach the AI voice service. Try again.");
  }
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: { code?: string } };
    logger.warn("tts http error", { status: res.status, code: data.error?.code });
    throw explain(res.status, data.error?.code);
  }
  const audio = Buffer.from(await res.arrayBuffer());
  remember(id, audio);
  return audio;
}

// Vocabulary hints so technical words come out right in Hindi/Hinglish speech.
const PROMPT: Record<VoiceLang, string> = {
  hi: "हिंदी और English मिली हुई बातचीत (Hinglish)। Technical शब्द English में लिखें: JavaScript, React, Node.js, call stack, event loop, function, closure, API, database, interview.",
  en: "Indian English speaker talking about software: JavaScript, React, Node.js, call stack, event loop, closures, APIs, databases, system design, interviews.",
};

async function postTranscribe(model: string, audio: Blob, filename: string, lang: VoiceLang): Promise<Response> {
  const form = new FormData();
  form.append("file", audio, filename);
  form.append("model", model);
  form.append("language", lang);
  form.append("prompt", PROMPT[lang]);
  form.append("response_format", "json");
  return fetch(`${BASE}/audio/transcriptions`, { method: "POST", headers: { Authorization: `Bearer ${key()}` }, body: form, signal: AbortSignal.timeout(90_000) });
}

/** Text from a recorded audio clip (webm/ogg/mp4/wav, max 20 MB). */
export async function transcribe(audio: Blob, filename: string, lang: VoiceLang): Promise<string> {
  key(); // not configured → AIUnavailableError (503), so the app falls back to browser recognition
  if (audio.size < 800) return "";
  if (audio.size > 20 * 1024 * 1024) throw new AIRequestError("Recording is too long — keep it under a few minutes.", 413);
  // gpt-4o-transcribe keeps English words (JavaScript, closures) in English inside Hindi speech.
  const primary = process.env.OPENAI_STT_MODEL?.trim() || "gpt-4o-transcribe";
  let res: Response;
  try {
    res = await postTranscribe(primary, audio, filename, lang);
    if (res.status === 404) res = await postTranscribe("whisper-1", audio, filename, lang);
  } catch (err) {
    logger.warn("stt network error", { error: err instanceof Error ? err.message : String(err) });
    throw new AIRequestError("Could not reach the AI transcription service. Try again.");
  }
  const data = (await res.json().catch(() => ({}))) as { text?: string; error?: { code?: string } };
  if (!res.ok) {
    logger.warn("stt http error", { status: res.status, code: data.error?.code });
    throw explain(res.status, data.error?.code);
  }
  return (data.text ?? "").trim();
}
