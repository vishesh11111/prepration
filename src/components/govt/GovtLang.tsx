"use client";
import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import clsx from "clsx";
import { TOverrideProvider, usePrefs, type GovtLang } from "@/components/Prefs";
import { toHinglish } from "@/content/govt/hinglish";

type LCtx = { mode: GovtLang; L: (s: string) => string };
const Ctx = createContext<LCtx>({ mode: "en", L: (s) => s });

/**
 * Language for the whole Govt exam section, taken from the header switch: English → English;
 * हिंदी → हिंदी + English (Hindi explanations, technical terms in English).
 * Every t("English", "हिंदी") call inside the section is routed through this, and `useL()`
 * localises study content (important points, "In simple words", notebook lines).
 */
export function GovtLangProvider({ children }: { children: ReactNode }) {
  const { prefs } = usePrefs();
  const mode: GovtLang = prefs.lang === "en" ? "en" : "hinglish";
  const t = useCallback((en: string, _hi: string) => (mode === "hinglish" ? toHinglish(en) : en), [mode]);
  const L = useCallback((s: string) => (mode === "hinglish" ? toHinglish(s) : s), [mode]);
  const value = useMemo(() => ({ mode, L }), [mode, L]);
  return (
    <TOverrideProvider value={t}>
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
    </TOverrideProvider>
  );
}

/** Localise a content string for the current Govt-section language. */
export const useL = () => useContext(Ctx).L;
export const useGovtLang = () => useContext(Ctx).mode;

/** Same switch as the header (one language setting for the whole app). */
export function GovtLangSwitch() {
  const { prefs, setPrefs } = usePrefs();
  const en = prefs.lang === "en";
  const opts: { v: "en" | "hi"; label: string; title: string }[] = [
    { v: "en", label: "English", title: "The whole app in English" },
    { v: "hi", label: "हिंदी + English", title: "पूरी app में हिंदी, technical terms English में" },
  ];
  return (
    <div className="hidden items-center gap-2 text-[13px] sm:inline-flex print:hidden">
      <span className="text-muted">{en ? "Language" : "भाषा"}:</span>
      <div className="inline-flex overflow-hidden rounded-lg ring-1 ring-border">
        {opts.map((o) => {
          const on = (o.v === "en") === en;
          return <button key={o.v} title={o.title} onClick={() => setPrefs({ lang: o.v })} aria-pressed={on} className={clsx("px-2.5 py-1.5 font-medium", on ? "bg-accent text-accent-fg" : "hover:bg-panel-2")}>{o.label}</button>;
        })}
      </div>
    </div>
  );
}
