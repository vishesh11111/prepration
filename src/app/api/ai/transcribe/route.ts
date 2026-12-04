import { authed, HttpError } from "@/lib/api";
import { transcribe, type VoiceLang } from "@/lib/ai/speech";

/**
 * POST /api/ai/transcribe (multipart: audio=<recording>, lang=en|hi|de) → { text }.
 * Understands Hindi, Hinglish and English (OpenAI transcription); `lang` is a hint, from the header switch.
 */
export const POST = authed(async ({ req }) => {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    throw new HttpError(400, "Send the recording as multipart form data");
  }
  const audio = form.get("audio");
  if (!(audio instanceof Blob)) throw new HttpError(400, "No recording received");
  const raw = String(form.get("lang") ?? "en");
  const lang: VoiceLang = raw === "hi" ? "hi" : "en";
  const type = audio.type || "audio/webm";
  const ext = type.includes("ogg") ? "ogg" : type.includes("mp4") || type.includes("m4a") ? "m4a" : type.includes("wav") ? "wav" : "webm";
  return { text: await transcribe(audio, `speech.${ext}`, lang) };
});
