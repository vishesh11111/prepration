"use client";
import { useEffect, useId, useState, type ReactNode, type RefObject } from "react";
import clsx from "clsx";
import { pause, resume, speakSegments, speakText, stop, subscribe, ttsSupported, type PlayerState } from "@/lib/tts";
import { usePrefs, useT } from "./Prefs";

export function usePlayer() {
  const [s, setS] = useState<PlayerState>({ speaking: false, paused: false, id: null, voiceNote: null });
  useEffect(() => subscribe(setS), []);
  return s;
}

/**
 * 🔊 Listen button. Pass `text` (or `getText` for text computed on click).
 * Clicking again while it is speaking stops it.
 */
export function ListenButton({ text, getText, label, labelHi, size = "sm", className, variant = "soft" }: {
  text?: string; getText?: () => string; label?: string; labelHi?: string; size?: "xs" | "sm"; className?: string; variant?: "soft" | "solid" | "icon";
}) {
  const id = useId();
  const player = usePlayer();
  const { speakOpts } = usePrefs();
  const t = useT();
  const [ok, setOk] = useState(true);
  useEffect(() => setOk(ttsSupported()), []);
  if (!ok) return null;
  const active = player.id === id;
  const lbl = active ? t("Stop", "रोकें") : label || labelHi ? t(label ?? "Listen", labelHi ?? label ?? "सुनें") : t("Listen", "सुनें");
  return (
    <button
      type="button"
      data-no-read
      onClick={(e) => {
        e.stopPropagation();
        if (active) { stop(); return; }
        const value = getText ? getText() : text ?? "";
        if (value.trim()) void speakText(value, speakOpts, id);
      }}
      aria-label={active ? t("Stop reading", "पढ़ना रोकें") : `${lbl} 🔊`}
      title={active ? t("Stop reading", "पढ़ना रोकें") : t("Read aloud", "सुनें")}
      className={clsx(
        "inline-flex shrink-0 items-center gap-1 rounded-md font-medium transition",
        size === "xs" ? "px-1.5 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        variant === "solid" ? "bg-accent text-accent-fg hover:opacity-90" : variant === "icon" ? "text-accent hover:bg-accent/10" : "border border-accent/30 bg-accent/10 text-accent hover:bg-accent/20",
        active && "animate-pulse ring-2 ring-accent/40",
        className,
      )}
    >
      <span aria-hidden>{active ? "■" : "🔊"}</span>{variant !== "icon" && <span>{lbl}</span>}
    </button>
  );
}

/** Yellow “Important” box. Optionally readable aloud. */
export function ImportantNote({ title, children, speakText: say, className }: { title?: ReactNode; children: ReactNode; speakText?: string; className?: string }) {
  const t = useT();
  return (
    <aside className={clsx("important-note rounded-lg border-l-4 p-3", className)} role="note">
      <div className="mb-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-sm font-semibold"><span aria-hidden>⚠️</span>{title ?? t("Important", "ज़रूरी बात")}</div>
        {say && <ListenButton text={say} size="xs" />}
      </div>
      <div className="text-sm">{children}</div>
    </aside>
  );
}

const READABLE = "h1,h2,h3,h4,p,li,td,th,dt,dd,summary,label,blockquote,figcaption,[data-read]";

/** Collects the visible text blocks of the open dialog (if any) or of <main>, in reading order. */
function readableBlocks(): HTMLElement[] {
  const dialog = document.querySelector<HTMLElement>("[role=dialog]");
  const root = dialog ?? document.querySelector<HTMLElement>("main");
  if (!root) return [];
  const all = Array.from(root.querySelectorAll<HTMLElement>(READABLE));
  const set = new Set(all);
  return all.filter((el) => {
    if (el.closest("pre, .code-block, [data-no-read], [aria-hidden=true], script, style")) return false;
    if (!el.offsetParent && el.getClientRects().length === 0) return false;
    // keep only the outermost readable element (a <p> inside an <li> is read with the <li>)
    for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (set.has(p)) return false;
    return !!textOf(el).trim();
  });
}

/** 🔊 icon that reads the text content of an element (used by every Card). */
export function ListenElementButton({ target }: { target: RefObject<HTMLElement | null> }) {
  return <ListenButton size="xs" variant="icon" getText={() => (target.current ? textOf(target.current) : "")} />;
}

/** Element text without nested buttons/inputs/code blocks. */
export function textOf(el: HTMLElement): string {
  const clone = el.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("button, input, select, textarea, pre, .code-block, [data-no-read], svg").forEach((n) => n.remove());
  return (clone.innerText || clone.textContent || "").trim();
}

/** Header button: reads the current page (or open popup) aloud, highlighting each block. */
export function ReadPageButton() {
  const player = usePlayer();
  const { speakOpts } = usePrefs();
  const t = useT();
  const [ok, setOk] = useState(true);
  useEffect(() => setOk(ttsSupported()), []);
  if (!ok) return null;
  const active = player.id === "page";
  return (
    <button
      data-no-read
      className={clsx("rounded-lg border px-2.5 py-1.5 text-xs font-semibold", active ? "border-accent bg-accent text-accent-fg" : "border-accent/40 bg-accent/10 text-accent hover:bg-accent/20")}
      onClick={() => {
        if (active) { stop(); return; }
        const blocks = readableBlocks();
        let current: HTMLElement | null = null;
        void speakSegments(blocks.map((el) => ({
          text: textOf(el),
          onStart: () => {
            current?.classList.remove("tts-reading");
            current = el;
            el.classList.add("tts-reading");
            el.scrollIntoView({ block: "center", behavior: "smooth" });
          },
          onEnd: () => el.classList.remove("tts-reading"),
        })), speakOpts, "page").finally(() => current?.classList.remove("tts-reading"));
      }}
      aria-label={active ? t("Stop reading the page", "पेज पढ़ना रोकें") : t("Read this page aloud", "यह पेज सुनें")}
    >
      {active ? "■" : "🔊"}<span className="hidden @xl:inline"> {active ? t("Stop", "रोकें") : t("Read page", "पेज सुनें")}</span>
    </button>
  );
}

/** Floating mini-player while anything is being read: pause / resume / stop. */
export function MiniPlayer() {
  const player = usePlayer();
  const t = useT();
  if (!player.speaking) return null;
  return (
    <div data-no-read className="no-print fixed bottom-4 right-4 z-[60] flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-border bg-panel px-3 py-2 shadow-xl">
      <span className="flex items-end gap-0.5" aria-hidden>
        {[0, 1, 2].map((i) => <span key={i} className={clsx("w-1 rounded-sm bg-accent", player.paused ? "h-2" : "tts-bar")} style={{ animationDelay: `${i * 0.15}s` }} />)}
      </span>
      <span className="text-xs font-medium">{player.paused ? t("Paused", "रुका हुआ") : t("Reading aloud…", "पढ़कर सुना रहे हैं…")}</span>
      {player.paused
        ? <button className="rounded-full bg-accent px-2.5 py-1 text-xs text-accent-fg" onClick={resume}>▶ {t("Resume", "आगे")}</button>
        : <button className="rounded-full border border-border px-2.5 py-1 text-xs" onClick={pause}>❚❚ {t("Pause", "रोकें")}</button>}
      <button className="rounded-full border border-border px-2.5 py-1 text-xs" onClick={stop} aria-label={t("Stop", "बंद करें")}>■</button>
      {player.voiceNote && <span className="hidden max-w-56 truncate text-[10px] text-muted sm:inline" title={player.voiceNote}>{player.voiceNote}</span>}
    </div>
  );
}
