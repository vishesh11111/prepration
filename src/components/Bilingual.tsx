"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Markdown } from "./Markdown";
import { usePrefs } from "./Prefs";

/**
 * Picks the Hindi or English version of a text by the chosen interface language,
 * with a one-click switch to the other language. `render` receives the chosen text.
 */
export function useBilingual(en: string | null | undefined, hi: string | null | undefined) {
  const { prefs } = usePrefs();
  const [override, setOverride] = useState<"en" | "hi" | null>(null);
  useEffect(() => setOverride(null), [prefs.lang]);
  const hasHi = !!hi && hi.trim().length > 0;
  const lang: "en" | "hi" = override ?? (prefs.lang === "hi" && hasHi ? "hi" : "en");
  return { lang, text: (lang === "hi" ? hi : en) ?? en ?? "", hasHi, setLang: setOverride };
}

export function LangSwitchBar({ lang, hasHi, setLang }: { lang: "en" | "hi"; hasHi: boolean; setLang: (l: "en" | "hi") => void }) {
  const { prefs } = usePrefs();
  if (!hasHi) {
    return prefs.lang === "hi" ? <p className="mb-2 text-xs text-muted" data-no-read>इस हिस्से का हिंदी अनुवाद अभी उपलब्ध नहीं है — English में दिखाया जा रहा है।</p> : null;
  }
  return (
    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted" data-no-read>
      <div className="flex overflow-hidden rounded-md border border-border">
        <button className={lang === "hi" ? "bg-accent px-2 py-0.5 text-accent-fg" : "px-2 py-0.5 hover:bg-panel-2"} onClick={() => setLang("hi")} aria-pressed={lang === "hi"}>हिंदी</button>
        <button className={lang === "en" ? "bg-accent px-2 py-0.5 text-accent-fg" : "px-2 py-0.5 hover:bg-panel-2"} onClick={() => setLang("en")} aria-pressed={lang === "en"}>English</button>
      </div>
      {lang === "hi" && <span>Google Translate से अनुवाद · code और technical शब्द English में रखे गए हैं</span>}
    </div>
  );
}

/** Markdown in the chosen language with the switch bar on top. */
export function BilingualMarkdown({ en, hi, empty }: { en: string | null | undefined; hi: string | null | undefined; empty?: ReactNode }) {
  const b = useBilingual(en, hi);
  if (!b.text) return <>{empty}</>;
  return (
    <div lang={b.lang}>
      <LangSwitchBar lang={b.lang} hasHi={b.hasHi} setLang={b.setLang} />
      <Markdown text={b.text} />
    </div>
  );
}
