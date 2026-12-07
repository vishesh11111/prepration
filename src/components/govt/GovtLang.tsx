"use client";
import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import clsx from "clsx";
import { TOverrideProvider, usePrefs, type GovtLang } from "@/components/Prefs";
import { toHinglish } from "@/content/govt/hinglish";

type LCtx = { mode: GovtLang; L: (s: string) => string };
const Ctx = createContext<LCtx>({ mode: "en", L: (s) => s });

/**
 * Language for the whole Govt exam section: Hinglish (default), English or हिंदी.
 * Every t("English", "हिंदी") call inside the section is routed through this, and `useL()`
 * localises study content (important points, "In simple words", notebook lines).
 */
export function GovtLangProvider({ children }: { children: ReactNode }) {
  const { prefs } = usePrefs();
  const mode: GovtLang = prefs.govtLang ?? "hinglish";
  const t = useCallback((en: string, hi: string) => (mode === "hi" ? hi : mode === "hinglish" ? toHinglish(en) : en), [mode]);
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

export function GovtLangSwitch() {
  const { prefs, setPrefs } = usePrefs();
  const mode: GovtLang = prefs.govtLang ?? "hinglish";
  const opts: { v: GovtLang; label: string }[] = [{ v: "hinglish", label: "Hinglish" }, { v: "en", label: "English" }, { v: "hi", label: "हिंदी" }];
  return (
    <div className="inline-flex items-center gap-2 text-xs print:hidden">
      <span className="text-muted">{mode === "hinglish" ? "Bhasha" : mode === "hi" ? "भाषा" : "Language"}:</span>
      <div className="inline-flex overflow-hidden rounded-lg ring-1 ring-border">
        {opts.map((o) => (
          <button key={o.v} onClick={() => setPrefs({ govtLang: o.v })} aria-pressed={mode === o.v} className={clsx("px-2.5 py-1 font-medium", mode === o.v ? "bg-accent text-accent-fg" : "hover:bg-panel-2")}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}
