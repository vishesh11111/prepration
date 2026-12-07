"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Gender, SpeakLang, SpeakOptions } from "@/lib/tts";

/**
 * Per-device learner preferences: interface language (English / हिंदी), voice (female / male),
 * speaking speed and optional exact voices. Stored in localStorage only (no account data).
 */
export type Prefs = {
  lang: SpeakLang;
  gender: Gender;
  rate: number;
  voiceEn?: string;
  voiceHi?: string;
  /** Flashcards: read each card aloud automatically. */
  autoRead: boolean;
  /** "ai" = natural OpenAI voice (falls back to the device voice), "device" = browser voices only. */
  engine: "ai" | "device";
  /** AI instructor: read every new reply aloud. */
  autoSpeak: boolean;
  /** Govt exam section language: Hinglish (default), English or हिंदी. */
  govtLang: GovtLang;
};
export type GovtLang = "hinglish" | "en" | "hi";
const DEFAULTS: Prefs = { lang: "en", gender: "female", rate: 1, autoRead: false, engine: "ai", autoSpeak: false, govtLang: "hinglish" };
const KEY = "gita-prefs";

type Ctx = { prefs: Prefs; setPrefs: (p: Partial<Prefs>) => void; speakOpts: SpeakOptions };
const PrefsContext = createContext<Ctx>({ prefs: DEFAULTS, setPrefs: () => {}, speakOpts: { ...DEFAULTS, uiLang: "en", engine: "ai" } });

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setState] = useState<Prefs>(DEFAULTS);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...DEFAULTS, ...(JSON.parse(raw) as Partial<Prefs>) });
    } catch { /* private mode: keep defaults */ }
  }, []);
  useEffect(() => { document.documentElement.lang = prefs.lang === "hi" ? "hi" : "en"; }, [prefs.lang]);
  const setPrefs = useCallback((p: Partial<Prefs>) => {
    setState((old) => {
      const next = { ...old, ...p };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);
  const value = useMemo<Ctx>(() => ({
    prefs, setPrefs,
    speakOpts: { gender: prefs.gender, rate: prefs.rate, voiceEn: prefs.voiceEn, voiceHi: prefs.voiceHi, uiLang: prefs.lang, engine: prefs.engine },
  }), [prefs, setPrefs]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export const usePrefs = () => useContext(PrefsContext);

/** A section can override how `t()` picks text (the Govt exam section adds Hinglish). */
export type TFn = (en: string, hi: string) => string;
const TOverride = createContext<TFn | null>(null);
export const TOverrideProvider = TOverride.Provider;

/** `t("English text", "हिंदी टेक्स्ट")` – returns the text for the chosen interface language. */
export function useT() {
  const { prefs } = usePrefs();
  const override = useContext(TOverride);
  return useCallback((en: string, hi: string) => (override ? override(en, hi) : prefs.lang === "hi" ? hi : en), [prefs.lang, override]);
}
