/**
 * Answer language for every OpenAI call, from the header switch (English / हिंदी).
 * The browser sends it on every request as `x-ui-lang` (see src/lib/client.ts).
 * English is the default; Hindi only when the learner selected हिंदी.
 */
export type UiLang = "en" | "hi";

export function uiLangFrom(req: Request): UiLang {
  return req.headers.get("x-ui-lang")?.trim().toLowerCase() === "hi" ? "hi" : "en";
}

const UNDERSTAND =
  "The student may write or speak in English, Hindi (Devanagari) or Hinglish (Hindi in Roman letters) — understand all of them, including speech-to-text with small mistakes.";

/**
 * The language rule appended LAST to the system prompt (so it wins over older instructions).
 * English conversation practice keeps English; only explanations and corrections follow the switch.
 */
export function languageRule(lang: UiLang, mode?: string): string {
  if (mode === "english") {
    return lang === "hi"
      ? `LANGUAGE: Converse in English (this is English practice). Give the corrections and tips in simple Hindi (Devanagari), keeping the corrected English sentences in English. ${UNDERSTAND}`
      : `LANGUAGE: Converse and correct in clear, simple English. ${UNDERSTAND}`;
  }
  return lang === "hi"
    ? `LANGUAGE (mandatory): Reply in simple, natural Hindi written in Devanagari script (हिंदी), like a friendly Indian teacher. Keep technical terms, code, product names and interview phrases in English (for example: "call stack", "event loop", "function"). Do NOT reply in Roman-script Hinglish or in full English. ${UNDERSTAND}`
    : `LANGUAGE (mandatory): Reply in clear, simple English. Do not switch to Hindi or Hinglish even if the student writes in Hindi. ${UNDERSTAND}`;
}
