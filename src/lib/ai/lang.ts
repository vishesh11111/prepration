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
    ? `LANGUAGE (mandatory): Reply in "हिंदी + English" — the way a good Indian coaching teacher speaks: explain in simple Hindi sentences written in Devanagari script, and keep EVERY technical or exam term, formula, abbreviation, product name and code in English letters (for example: "Cloze test में पहले पूरा passage पढ़ो", "subject–verb agreement", "Repo rate", "call stack"). Section headings may stay in English. Do NOT write pure/shuddh Hindi for technical words, do NOT use Roman-script Hinglish, and do NOT answer fully in English. This applies to EVERY section from the first to the last — including the notebook notes (label them like **नियम (Rule):**, **क्यों / कैसे सोचें:**, **✓ सही Example:**, **✗ ग़लत:**, **Exam trap:**), the quick revision list, flashcard answers and quiz reasons. When the lesson is about the English language (grammar, vocabulary), keep the English example sentences in English but explain them in Hindi. ${UNDERSTAND}`
    : `LANGUAGE (mandatory): Reply in clear, simple English. Do not switch to Hindi or Hinglish even if the student writes in Hindi. ${UNDERSTAND}`;
}
