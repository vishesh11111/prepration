"use client";
import { useEffect, useId, useState } from "react";
import clsx from "clsx";
import { speakSegments, speakText, stop, ttsSupported } from "@/lib/tts";
import { usePlayer } from "./Speak";
import { usePrefs, useT } from "./Prefs";

/** Explanation language of the English course — Hindi by default (the course is Hindi → English). */
export function useCourseLang(): ["hi" | "en", (l: "hi" | "en") => void] {
  const [lang, setLang] = useState<"hi" | "en">("hi");
  useEffect(() => {
    try { const v = localStorage.getItem("gita-ec-lang"); if (v === "en" || v === "hi") setLang(v); } catch { /* ignore */ }
  }, []);
  return [lang, (l) => { setLang(l); try { localStorage.setItem("gita-ec-lang", l); } catch { /* ignore */ } }];
}

/** 🔊 English pronunciation (normal) + 🐢 slow, with the learner's chosen male/female voice. */
export function SayEn({ text, slow = true, size = "sm", className }: { text: string; slow?: boolean; size?: "xs" | "sm"; className?: string }) {
  const id = useId();
  const player = usePlayer();
  const { speakOpts } = usePrefs();
  const t = useT();
  const [ok, setOk] = useState(true);
  useEffect(() => setOk(ttsSupported()), []);
  if (!ok) return null;
  const btn = clsx("inline-flex shrink-0 items-center justify-center rounded-md border border-accent/30 bg-accent/10 text-accent hover:bg-accent/20", size === "xs" ? "h-6 min-w-6 px-1 text-[11px]" : "h-8 min-w-8 px-2 text-xs");
  const play = (s: boolean) => {
    const key = `${id}-${s ? "slow" : "n"}`;
    if (player.id === key) { stop(); return; }
    // English text is always read with the English voice (uiLang "en"), slow = 70 % speed
    void speakText(text, { ...speakOpts, uiLang: "en", rate: s ? Math.min(speakOpts.rate, 1) * 0.7 : speakOpts.rate }, key);
  };
  return (
    <span className={clsx("inline-flex gap-1", className)} data-no-read>
      <button type="button" className={clsx(btn, player.id === `${id}-n` && "animate-pulse ring-2 ring-accent/40")} onClick={() => play(false)} aria-label={t(`Listen: ${text}`, `सुनें: ${text}`)} title={t("Listen", "सुनें")}>{player.id === `${id}-n` ? "■" : "🔊"}</button>
      {slow && <button type="button" className={clsx(btn, player.id === `${id}-slow` && "animate-pulse ring-2 ring-accent/40")} onClick={() => play(true)} aria-label={t(`Listen slowly: ${text}`, `धीरे सुनें: ${text}`)} title={t("Slow", "धीरे")}>{player.id === `${id}-slow` ? "■" : "🐢"}</button>}
    </span>
  );
}

/** Plays a list of English lines one after another. Click again — or any other 🔊 — to stop. */
export function PlayAllEn({ lines, label, labelHi, slow = false }: { lines: string[]; label: string; labelHi: string; slow?: boolean }) {
  const id = useId();
  const player = usePlayer();
  const { speakOpts } = usePrefs();
  const t = useT();
  const active = player.id === id;
  return (
    <button type="button" data-no-read
      onClick={() => {
        if (active) { stop(); return; }
        void speakSegments(lines.map((text) => ({ text })), { ...speakOpts, uiLang: "en", rate: slow ? Math.min(speakOpts.rate, 1) * 0.7 : speakOpts.rate }, id);
      }}
      className={clsx("inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium", active ? "animate-pulse bg-accent text-accent-fg" : "border border-accent/30 bg-accent/10 text-accent hover:bg-accent/20")}>
      {active ? "■" : "▶"} {active ? t("Stop", "रोकें") : t(label, labelHi)}
    </button>
  );
}
