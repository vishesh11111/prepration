"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { api, streamText, useApi } from "@/lib/client";
import { keepsBlocks, NL, sectionsToRewrite, splitTopSections, unwrapFence } from "@/lib/ai/langCheck";
import { fenceLooseBlocks, isFullLesson, LESSON_SECTIONS, onlySection } from "@/lib/ai/lessonParts";
import { shownQuestion } from "@/lib/ai/thread-title";
import { AiAnswer, withTitles } from "./AiAnswer";
import { speakText, ttsSupported } from "@/lib/tts";
import { Markdown } from "./Markdown";
import { ListenButton } from "./Speak";
import { usePrefs, useT } from "./Prefs";
import { Dictation } from "./Speech";
import { SaveToNotebook } from "./SaveToNotebook";

/* ======================================================================================
 * Text selection tools: select any text → toolbar with
 *   🔊 Listen · 🌐 Translate · ✨ Ask AI · 🖍 Highlight · 📋 Copy · 📝 Save to notes
 * "Ask AI" opens a right-side drawer with the selected text attached and suggested questions.
 * ==================================================================================== */

/** askPanel: the Ask AI panel element (or null). The Shell places it as the right-hand column of the page grid. */
/**
 * Extra context for the panel: a lesson doubt sends the chapter, lesson and lesson text with every first question,
 * uses the exam-teacher mode and can start with an automatic first question.
 */
export type AskSuggestion = { icon: string; en: string; hi: string; prompt: string };
export type AskOpts = {
  title?: string; subtitle?: string; mode?: "ask" | "exam_doubt"; context?: string; autoSend?: string; suggestions?: AskSuggestion[]; topicId?: string;
  /** conversations for the same lesson share this prefix: opening again reloads the last one instead of asking again */
  threadPrefix?: string;
};
type Thread = {
  threadId: string; mode: string; last: string; messages: number; title: string; lastQuestion: string; topicId: string | null;
  /** where the chat started: a lesson (subject, chapter, lesson) or a page */
  subject?: string | null; chapter?: string | null; lessonNo?: number | null; lessonTitle?: string | null; page?: string | null; path?: string | null;
};
/** "Chapter · Lesson 3: Joins" / "📎 Syllabus page" — what a chat is about. */
const threadWhere = (th: Thread) => th.chapter ? `${th.chapter}${th.lessonNo ? ` · Lesson ${th.lessonNo}${th.lessonTitle ? `: ${th.lessonTitle}` : ""}` : ""}` : th.page ? `📎 ${th.page}` : th.title;

/** Suggestions for text selected inside the government-exam section. */
const EXAM_SEL_SUGGESTIONS: AskSuggestion[] = [
  { icon: "💡", en: "Explain simply with an example", hi: "आसान भाषा में example से समझाओ", prompt: "Explain this simply with one everyday example, then one small exam-style example." },
  { icon: "🔍", en: "Explain in depth, step by step", hi: "गहराई से, step by step समझाओ", prompt: "Explain this in depth, step by step: what it means, how it works and the details examiners test." },
  { icon: "🎯", en: "Is this important for my exam? How is it asked?", hi: "क्या यह exam के लिए ज़रूरी है? कैसे पूछा जाता है?", prompt: "How important is this for my exam and how is it usually asked? Show 2 typical question patterns." },
  { icon: "📒", en: "What should I write in my notebook?", hi: "Notebook में क्या लिखूँ?", prompt: "Give me 4–6 short notebook lines for this (definition, formula/rule, mnemonic, one solved line)." },
  { icon: "📝", en: "3 exam-style MCQs with answers", hi: "3 exam जैसे MCQs उत्तर के साथ", prompt: "Give me 3 exam-style MCQs on this, then the answers with a one-line reason each." },
  { icon: "⚠️", en: "Common mistakes and traps", hi: "आम ग़लतियाँ और traps", prompt: "What mistakes do students make here and what traps appear in exam questions?" },
  { icon: "📊", en: "Explain with a table or diagram", hi: "Table या diagram से समझाओ", prompt: "Explain this with a comparison table or a simple diagram, then walk me through it." },
];
const ago = (iso: string, hi: boolean) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return hi ? `${m} min पहले` : `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return hi ? `${h} घंटे पहले` : `${h} h ago`;
  const d = Math.round(h / 24);
  return hi ? `${d} दिन पहले` : `${d} day${d > 1 ? "s" : ""} ago`;
};
type AskCtx = { openAsk: (quote: string, opts?: AskOpts) => void; askPanel: ReactNode | null };
const AskContext = createContext<AskCtx>({ openAsk: () => {}, askPanel: null });
export const useAskAI = () => useContext(AskContext);

const norm = (s: string) => s.replace(/\s+/g, " ").trim();
const HL_NAME = "user-hl";
const hlKey = (path: string) => `gita-hl:${path}`;
function readHl(path: string): string[] {
  try { return JSON.parse(localStorage.getItem(hlKey(path)) ?? "[]") as string[]; } catch { return []; }
}
function writeHl(path: string, list: string[]) {
  try { localStorage.setItem(hlKey(path), JSON.stringify(list.slice(-200))); } catch { /* storage blocked */ }
}
type HighlightRegistry = { set(name: string, h: unknown): void; delete(name: string): void };
const highlightApi = () => {
  const C = (globalThis as unknown as { CSS?: { highlights?: HighlightRegistry } }).CSS;
  const H = (globalThis as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
  return C?.highlights && H ? { reg: C.highlights, Highlight: H } : null;
};

/** Finds every occurrence of the saved snippets in <main> (whitespace-insensitive, across elements). */
function rangesFor(snippets: string[]): Range[] {
  const root = document.querySelector("main");
  if (!root || !snippets.length) return [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => ((n.parentElement?.closest("script,style,textarea,[data-no-read]") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)),
  });
  // Compare without any whitespace: a selection adds line breaks between boxes (a number badge and its text,
  // flex items, table cells) that the page text does not have, and the other way round.
  let text = "";
  const map: { node: Text; offset: number }[] = [];
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    const v = n.data;
    for (let i = 0; i < v.length; i++) {
      if (/\s/.test(v[i]!)) continue;
      text += v[i]!.toLowerCase();
      map.push({ node: n, offset: i });
    }
  }
  const out: Range[] = [];
  for (const raw of snippets) {
    const s = raw.replace(/\s+/g, "").toLowerCase();
    if (s.length < 2) continue;
    let from = 0;
    for (let idx = text.indexOf(s, from); idx >= 0 && out.length < 500; idx = text.indexOf(s, from)) {
      const a = map[idx], b = map[idx + s.length - 1];
      if (a && b) {
        const r = document.createRange();
        try { r.setStart(a.node, a.offset); r.setEnd(b.node, Math.min(b.offset + 1, b.node.data.length)); out.push(r); } catch { /* node changed */ }
      }
      from = idx + s.length;
    }
  }
  return out;
}

function useHighlights(path: string) {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => { setList(readHl(path)); }, [path]);
  useEffect(() => {
    const h = highlightApi();
    if (!h) return;
    const apply = () => {
      const ranges = rangesFor(list);
      if (ranges.length) h.reg.set(HL_NAME, new h.Highlight(...ranges)); else h.reg.delete(HL_NAME);
    };
    apply();
    const main = document.querySelector("main");
    let t: ReturnType<typeof setTimeout> | undefined;
    const obs = new MutationObserver(() => { clearTimeout(t); t = setTimeout(apply, 250); });
    if (main) obs.observe(main, { childList: true, subtree: true, characterData: true });
    return () => { obs.disconnect(); clearTimeout(t); };
  }, [list]);
  const isHighlighted = (s: string) => { const n = norm(s).toLowerCase(); return list.some((x) => { const y = norm(x).toLowerCase(); return y.includes(n) || n.includes(y); }); };
  const toggle = (s: string) => {
    const n = norm(s);
    const next = isHighlighted(n) ? list.filter((x) => { const y = norm(x).toLowerCase(), m = n.toLowerCase(); return !(y.includes(m) || m.includes(y)); }) : [...list, n];
    setList(next);
    writeHl(path, next);
  };
  return { isHighlighted, toggle, supported: !!highlightApi(), count: list.length, clear: () => { setList([]); writeHl(path, []); } };
}

type Sel = { text: string; x: number; y: number; below: boolean };

/** The answer being written: streams in live; a full lesson shows its ten sections as each one arrives. */
function LiveAnswer({ live, title, busy, onRetry, onKeep }: { live: { parts: LivePart[] | null; text: string; fixing: boolean }; title?: string; busy: boolean; onRetry: (i: number) => void; onKeep: () => void }) {
  const t = useT();
  if (!live.parts) {
    return live.text ? (
      <article className="rounded-xl border border-accent/40 bg-panel">
        <div className="flex items-center gap-2 border-b border-border px-3 py-1.5 text-[11px] font-semibold text-accent"><span className="loader-ring !h-3 !w-3" aria-hidden />{live.fixing ? t("Checking the language…", "भाषा जाँच रहा है…") : t("Writing…", "लिख रहा है…")}</div>
        <div className="px-3 py-2.5"><AiAnswer text={live.text} title={title} /></div>
      </article>
    ) : <ThinkingCard deep={false} />;
  }
  const parts = live.parts;
  const done = parts.filter((p) => p.state === "done").length;
  const failed = parts.filter((p) => p.state === "error").length;
  return (
    <article className="rounded-xl border border-accent/40 bg-panel" aria-busy={busy}>
      <div className="sticky top-0 z-10 rounded-t-xl border-b border-border bg-panel/95 px-3 py-2 backdrop-blur">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-accent">
          {busy && <span className="loader-ring !h-3.5 !w-3.5" aria-hidden />}
          {failed && !busy ? t(`${done} of ${parts.length} sections ready — ${failed} could not be written`, `${parts.length} में से ${done} sections तैयार — ${failed} नहीं लिखे जा सके`) : t(`Writing your full lesson — ${done} of ${parts.length} sections ready`, `आपका पूरा lesson लिखा जा रहा है — ${parts.length} में से ${done} sections तैयार`)}
        </div>
        <div className="mt-1.5 flex gap-1" aria-hidden>{parts.map((p) => <span key={p.n} title={LESSON_SECTIONS[p.n - 1]!.en} className={clsx("h-1.5 flex-1 rounded-full transition-colors", p.state === "done" ? "bg-accent" : p.state === "error" ? "bg-bad" : p.state === "wait" ? "bg-panel-2" : "animate-pulse bg-accent/50")} />)}</div>
      </div>
      <div className="space-y-1 px-3 py-2.5">
        {parts.map((p, i) => {
          const sec = LESSON_SECTIONS[i]!;
          if (p.state === "error") return (
            <div key={p.n} role="alert" className="my-2 rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-[13px] text-bad">
              <b>{sec.n}. {t(sec.en, sec.hi)}</b> — {t("could not be written", "नहीं लिखा जा सका")}: {p.err}
              <button disabled={busy} onClick={() => onRetry(i)} className="ml-2 rounded-md bg-bad px-2 py-0.5 text-[11px] font-semibold text-white disabled:opacity-50">↻ {t("Try again", "फिर से")}</button>
            </div>
          );
          if (p.text.trim()) return <div key={p.n} className={clsx(p.state !== "done" && "opacity-90")}><AiAnswer text={p.text} title={title} /></div>;
          return (
            <div key={p.n} className="my-2 rounded-lg border border-dashed border-border px-3 py-2.5">
              <div className="flex items-center gap-2 text-[12.5px] font-semibold text-muted">{p.state === "wait" ? "⏳" : <span className="loader-ring !h-3 !w-3" aria-hidden />}{sec.n}. {t(sec.en, sec.hi)} — {p.state === "wait" ? t("waiting…", "इंतज़ार…") : t("writing…", "लिखा जा रहा है…")}</div>
              <div className="mt-2 space-y-1.5" aria-hidden><div className="skeleton h-2.5 w-full" /><div className="skeleton h-2.5 w-4/6" /></div>
            </div>
          );
        })}
        {failed > 0 && !busy && done > 0 && (
          <button onClick={onKeep} className="mt-2 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:bg-panel-2">✓ {t("Keep the answer without the missing sections", "बिना छूटे sections के जवाब रखें")}</button>
        )}
      </div>
    </article>
  );
}

/** While the AI writes: what it is doing now (steps advance every few seconds) and a shimmering answer outline. */
function ThinkingCard({ deep }: { deep: boolean }) {
  const t = useT();
  const steps = deep
    ? [t("Reading your lesson…", "आपका lesson पढ़ रहा है…"), t("Explaining every idea with examples…", "हर idea को example के साथ समझा रहा है…"), t("Solving exam-style questions…", "Exam जैसे questions solve कर रहा है…"), t("Writing your notebook lines…", "Notebook की lines लिख रहा है…"), t("Making flashcards and a quiz…", "Flashcards और quiz बना रहा है…"), t("Almost ready…", "लगभग तैयार…")]
    : [t("Reading your question…", "आपका सवाल पढ़ रहा है…"), t("Thinking it through…", "सोच रहा है…"), t("Writing the answer…", "जवाब लिख रहा है…")];
  const [n, setN] = useState(0);
  const [sec, setSec] = useState(0);
  useEffect(() => { const id = setInterval(() => setSec((x) => x + 1), 1000); return () => clearInterval(id); }, []);
  useEffect(() => { setN(Math.min(steps.length - 1, Math.floor(sec / (deep ? 7 : 4)))); }, [sec, deep, steps.length]);
  return (
    <div role="status" aria-live="polite" className="rounded-2xl border border-accent/30 bg-panel p-3.5 shadow-sm">
      <div className="flex items-center gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-sm shadow-brand" aria-hidden>✨</span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-sm font-semibold text-accent"><span className="loader-ring !h-3.5 !w-3.5" aria-hidden />{steps[n]}</div>
          <div className="mt-0.5 text-[11px] text-muted">{deep ? t(`A full lesson takes about 30–60 seconds · ${sec}s`, `पूरा lesson लगभग 30–60 सेकंड लेता है · ${sec}s`) : `${sec}s`}</div>
        </div>
      </div>
      <div className="mt-3 flex gap-1" aria-hidden>{steps.map((_, i) => <span key={i} className={clsx("h-1 flex-1 rounded-full transition-colors", i <= n ? "bg-accent" : "bg-panel-2")} />)}</div>
      <div className="mt-3 space-y-2" aria-hidden>
        <div className="skeleton h-3.5 w-1/2" />
        <div className="skeleton h-2.5 w-full" />
        <div className="skeleton h-2.5 w-11/12" />
        <div className="skeleton h-2.5 w-4/6" />
      </div>
    </div>
  );
}

export function SelectionTools({ children }: { children: ReactNode }) {
  const path = usePathname();
  const t = useT();
  const { prefs, speakOpts } = usePrefs();
  const [sel, setSel] = useState<Sel | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [tr, setTr] = useState<{ x: number; y: number; src: string; text?: string; error?: string; engine?: string; to: "hi" | "en" } | null>(null);
  const [ask, setAsk] = useState<{ quote: string; key: number; opts?: AskOpts } | null>(null);
  const hl = useHighlights(path);
  const toolbarRef = useRef<HTMLDivElement>(null);

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(null), 1800); };
  const openAsk = useCallback((quote: string, opts?: AskOpts) => { setAsk({ quote, key: Date.now(), opts }); setSel(null); }, []);
  const closeAsk = useCallback(() => setAsk(null), []);
  const askPanel = ask ? <AskDrawer key={ask.key} quote={ask.quote} opts={ask.opts} onClose={closeAsk} lang={prefs.lang} /> : null;

  useEffect(() => {
    const update = (e: Event) => {
      if (toolbarRef.current?.contains(e.target as Node)) return;
      setTimeout(() => {
        const s = window.getSelection();
        const text = s?.toString().trim() ?? "";
        if (!s || s.rangeCount === 0 || text.length < 2) { setSel(null); return; }
        const anchor = s.anchorNode instanceof HTMLElement ? s.anchorNode : s.anchorNode?.parentElement;
        if (anchor?.closest("input, textarea, select, [contenteditable=true], .monaco-editor, [data-no-select-tools]")) { setSel(null); return; }
        const r = s.getRangeAt(0).getBoundingClientRect();
        if (!r.width && !r.height) { setSel(null); return; }
        const touch = e.type === "touchend";
        const below = touch || r.top < 70;
        setSel({ text: text.slice(0, 4000), x: Math.min(window.innerWidth - 8, Math.max(8, r.left + r.width / 2)), y: below ? r.bottom + 10 : r.top - 10, below });
      }, 10);
    };
    const hide = () => setSel(null);
    document.addEventListener("mouseup", update);
    document.addEventListener("touchend", update);
    document.addEventListener("keyup", update);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      document.removeEventListener("mouseup", update);
      document.removeEventListener("touchend", update);
      document.removeEventListener("keyup", update);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, []);
  useEffect(() => { setSel(null); setTr(null); }, [path]);

  async function translate(s: Sel) {
    const to: "hi" | "en" = /[ऀ-ॿ]/.test(s.text) ? "en" : "hi";
    setTr({ x: s.x, y: s.y, src: s.text, to });
    setSel(null);
    try {
      const r = await api<{ text: string; engine: string }>("/api/translate", { body: { text: s.text, to } });
      setTr((old) => (old && old.src === s.text ? { ...old, text: r.text, engine: r.engine } : old));
    } catch (e) {
      setTr((old) => (old ? { ...old, error: e instanceof Error ? e.message : String(e) } : old));
    }
  }

  async function saveNote(text: string) {
    try {
      await api("/api/resources/notes", { body: { title: `Highlight: ${norm(text).slice(0, 60)}${text.length > 60 ? "…" : ""}`, body: `> ${norm(text)}\n\nFrom: ${document.title}`, tags: ["highlight"], url: window.location.href } });
      flash(t("Saved to Notes", "नोट्स में सेव हो गया"));
    } catch { flash(t("Could not save", "सेव नहीं हुआ")); }
  }

  const btn = "flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium hover:bg-white/15";
  const highlighted = sel ? hl.isHighlighted(sel.text) : false;

  return (
    <AskContext.Provider value={{ openAsk, askPanel }}>
      {children}

      {sel && (
        <div
          ref={toolbarRef}
          data-no-read
          role="toolbar"
          aria-label={t("Selected text tools", "चुने गए टेक्स्ट के टूल")}
          onMouseDown={(e) => e.preventDefault()}
          className="no-print fixed z-[75] flex max-w-[calc(100vw-16px)] -translate-x-1/2 flex-wrap items-center gap-0.5 rounded-lg bg-[#1f2430] p-1 text-white shadow-2xl ring-1 ring-black/20"
          style={{ left: sel.x, top: sel.y, transform: `translate(-50%, ${sel.below ? "0" : "-100%"})` }}
        >
          {ttsSupported() && <button className={btn} onClick={() => { void speakText(sel.text, speakOpts, "selection"); setSel(null); }}>🔊 {t("Listen", "सुनें")}</button>}
          <button className={btn} onClick={() => translate(sel)}>🌐 {/[ऀ-ॿ]/.test(sel.text) ? "English" : "हिंदी"}</button>
          <button className={clsx(btn, "bg-accent/90 text-white hover:bg-accent")} onClick={() => openAsk(sel.text)}>✨ {t("Ask AI", "AI से पूछें")}</button>
          {hl.supported && <button className={btn} onClick={() => { hl.toggle(sel.text); window.getSelection()?.removeAllRanges(); setSel(null); flash(highlighted ? t("Highlight removed", "हाइलाइट हटाया") : t("Highlighted", "हाइलाइट किया")); }}>🖍 {highlighted ? t("Remove", "हटाएँ") : t("Highlight", "हाइलाइट")}</button>}
          <button className={btn} onClick={() => { void navigator.clipboard?.writeText(sel.text).then(() => flash(t("Copied", "कॉपी हो गया"))); setSel(null); }}>📋 {t("Copy", "कॉपी")}</button>
          <button className={btn} onClick={() => { void saveNote(sel.text); setSel(null); }}>📝 {t("Note", "नोट")}</button>
        </div>
      )}

      {tr && (
        <div data-no-read className="no-print fixed z-[74] w-[min(420px,calc(100vw-16px))] -translate-x-1/2 rounded-xl border border-border bg-panel p-3 shadow-2xl"
          style={{ left: Math.min(window.innerWidth - 220, Math.max(220, tr.x)), top: Math.min(tr.y + 8, window.innerHeight - 220) }}>
          <div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted">
            <span>🌐 {tr.to === "hi" ? "English → हिंदी" : "हिंदी → English"}{tr.engine ? ` · ${tr.engine === "google" ? "Google Translate" : "OpenAI"}` : ""}</span>
            <button onClick={() => setTr(null)} aria-label={t("Close", "बंद करें")} className="rounded px-1.5 hover:bg-panel-2">✕</button>
          </div>
          {tr.error ? <p className="text-sm text-bad">{tr.error}</p> : tr.text ? (
            <>
              <p className="max-h-60 overflow-auto text-sm leading-relaxed" lang={tr.to}>{tr.text}</p>
              <div className="mt-2 flex gap-2">
                <ListenButton text={tr.text} size="xs" />
                <button className="rounded-md border border-border px-2 py-0.5 text-[11px] hover:bg-panel-2" onClick={() => { void navigator.clipboard?.writeText(tr.text!); flash(t("Copied", "कॉपी हो गया")); }}>📋 {t("Copy", "कॉपी")}</button>
                <button className="rounded-md border border-border px-2 py-0.5 text-[11px] hover:bg-panel-2" onClick={() => { openAsk(tr.src); setTr(null); }}>✨ {t("Ask AI", "AI से पूछें")}</button>
              </div>
              <SaveToNotebook className="mt-2" size="xs" section={t("Translation", "अनुवाद")} items={[{ q: tr.src, a: tr.text }]} tags={["translation"]} label={t("Save to notebook", "नोटबुक में सेव")} />
            </>
          ) : <p className="text-sm text-muted">{t("Translating…", "अनुवाद हो रहा है…")}</p>}
        </div>
      )}


      {toast && <div className="no-print fixed bottom-20 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-[#1f2430] px-4 py-2 text-xs text-white shadow-lg">{toast}</div>}
    </AskContext.Provider>
  );
}

/* ------------------------------------------------------------------ Ask AI drawer */

const SUGGESTIONS: { icon: string; en: string; hi: string; prompt: string }[] = [
  { icon: "💡", en: "Explain simply with a practical example", hi: "आसान भाषा में practical उदाहरण से समझाओ", prompt: "Explain this simply, with one practical, real-project example." },
  { icon: "📊", en: "Explain with a diagram", hi: "डायग्राम से समझाओ", prompt: "Explain this with a diagram (Mermaid flowchart or sequence diagram), then walk me through the diagram step by step." },
  { icon: "🔍", en: "How does this work, step by step?", hi: "यह step by step कैसे काम करता है?", prompt: "How does this work internally, step by step?" },
  { icon: "📖", en: "Describe it in detail (what, why, when)", hi: "पूरा विस्तार से बताओ (क्या, क्यों, कब)", prompt: "Describe this in detail: what it is, why it exists, when to use it and when not to." },
  { icon: "💻", en: "Show a code example and explain it", hi: "कोड उदाहरण दिखाओ और समझाओ", prompt: "Show a short, runnable code example of this and explain the important lines." },
  { icon: "🏗️", en: "Where is it used in real projects?", hi: "असली प्रोजेक्ट्स में कहाँ इस्तेमाल होता है?", prompt: "Where and how is this used in real production projects (React/Next.js/Node.js/SQL)? Give 2–3 concrete scenarios." },
  { icon: "⚠️", en: "Common mistakes & interview questions", hi: "आम गलतियाँ और इंटरव्यू सवाल", prompt: "What are the common mistakes with this, and which interview questions are asked about it (with short model answers)?" },
  { icon: "⚖️", en: "Compare with alternatives", hi: "दूसरे विकल्पों से तुलना करो", prompt: "Compare this with its main alternatives in a short table, with when to choose which." },
  { icon: "❓", en: "Quiz me (3 questions)", hi: "मुझसे 3 सवाल पूछो", prompt: "Quiz me with 3 short questions about this. Give the answers at the end under a 'Answers' heading." },
  { icon: "📝", en: "Summarise in 5 bullet points", hi: "5 पॉइंट्स में सार बताओ", prompt: "Summarise this in 5 short bullet points I can revise from." },
];

type Msg = { role: "user" | "assistant"; content: string; shown?: string };
type LivePart = { n: number; text: string; state: "wait" | "write" | "fix" | "done" | "error"; err?: string };

/** Width of the Ask AI column (md+): drag its left edge; remembered on this device. */
const ASK_DEFAULT = 300;
const ASK_MIN = 300;
const ASK_MAX = 1000;
const PAGE_MIN = 360; // the page beside the box always keeps at least this much room
/** never wider than 1000 px, and always leaves at least 360 px for the page */
const askMax = () => {
  const page = window.innerWidth - (window.innerWidth >= 1024 ? 240 : 0); // the left menu is a column from 1024 px
  return Math.max(ASK_MIN, Math.min(ASK_MAX, page - PAGE_MIN));
};
const ASK_KEY = "askPanelWidth"; // new key: everyone starts again at the 300 px default
function setAskWidth(w: number, save = true) {
  const v = Math.max(ASK_MIN, Math.min(askMax(), Math.round(w)));
  document.documentElement.style.setProperty("--ask-w", `${v}px`);
  if (save) try { localStorage.setItem(ASK_KEY, String(v)); } catch {}
  return v;
}

export function AskDrawer({ quote, opts, onClose, lang, embedded = false }: { quote: string; opts?: AskOpts; onClose: () => void; lang: "en" | "hi"; embedded?: boolean }) {
  const t = useT();
  const path = usePathname();
  const { data: status } = useApi<{ enabled: boolean; provider: string; model: string | null }>("/api/ai/status");
  const [answerLang, setAnswerLang] = useState<"en" | "hi">(lang);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState<string | null>(null); // the question to send again after an error
  // the answer being written right now (streamed): one text, or the ten sections of a full lesson
  const [live, setLive] = useState<{ content: string; parts: LivePart[] | null; text: string; fixing: boolean } | null>(null);
  const liveParts = useRef<LivePart[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [showFull, setShowFull] = useState(false);
  const [savedIdx, setSavedIdx] = useState<number | null>(null);
  const newId = () => (opts?.threadPrefix ? `${opts.threadPrefix}:${Date.now()}` : `ask-${Date.now()}`);
  const threadId = useRef(newId());
  const [view, setView] = useState<"chat" | "history">("chat");
  const [loaded, setLoaded] = useState<{ title: string; last: string; resumed: boolean } | null>(null);
  const [ready, setReady] = useState(!opts?.threadPrefix);
  const history = useApi<Thread[]>("/api/ai/chat?scope=ask");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const topicId = opts?.topicId ?? /^\/lessons\/([\w-]+)/.exec(path)?.[1];
  // text selected in the government-exam section is answered by the exam teacher, with exam-focused suggestions
  const inGovt = /(^|\/)govt(\/|$)/.test(path);
  const mode = opts?.mode ?? (inGovt ? "exam_doubt" : "ask");
  const context = opts?.context ?? (inGovt ? `I am studying on the page "${document.title}". I selected this text:\n"""\n${quote}\n"""` : undefined);
  const suggestions = opts?.suggestions ?? (inGovt ? EXAM_SEL_SUGGESTIONS : SUGGESTIONS);
  const [width, setWidth] = useState(ASK_DEFAULT);
  // restore the saved width, keep it inside the screen
  useEffect(() => {
    let saved = ASK_DEFAULT;
    try { saved = Number(localStorage.getItem(ASK_KEY)) || ASK_DEFAULT; } catch {}
    setWidth(setAskWidth(saved, false));
    const onResize = () => setWidth(setAskWidth(parseInt(getComputedStyle(document.documentElement).getPropertyValue("--ask-w")) || ASK_DEFAULT, false));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const startDrag = (e: React.PointerEvent) => {
    e.preventDefault();
    const x0 = e.clientX, w0 = width;
    const move = (ev: PointerEvent) => setWidth(setAskWidth(w0 + (x0 - ev.clientX)));
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); document.body.style.userSelect = ""; };
    document.body.style.userSelect = "none";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const cycleWidth = () => { const max = askMax(); setWidth(setAskWidth(width < 480 ? 500 : width < 730 ? 750 : width < max - 10 ? max : ASK_DEFAULT)); };

  useEffect(() => {
    if (window.matchMedia("(min-width: 640px)").matches) inputRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  /** Open a saved conversation (from the history list or the last chat on this lesson). */
  async function loadThread(th: Thread, resumed = false) {
    try {
      const rows = await api<{ role: "user" | "assistant"; content: string }[]>(`/api/ai/chat?threadId=${encodeURIComponent(th.threadId)}`);
      setMsgs(rows.map((r) => (r.role === "user" ? { role: "user", content: r.content, shown: shownQuestion(r.content) } : { role: "assistant", content: r.content })));
      threadId.current = th.threadId;
      setLoaded({ title: threadWhere(th), last: th.last, resumed });
      setView("chat"); setErr(null);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  }
  function newChat() {
    setMsgs([]); setLoaded(null); setView("chat"); setErr(null);
    threadId.current = newId();
  }
  async function removeThread(th: Thread) {
    if (!window.confirm(t("Delete this chat from your history?", "यह chat history से हटाएँ?"))) return;
    try {
      await api(`/api/ai/chat?threadId=${encodeURIComponent(th.threadId)}`, { method: "DELETE" });
      if (th.threadId === threadId.current) newChat();
      await history.mutate();
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  }
  // the same lesson again: reopen its last chat instead of asking (and paying) for the same explanation again
  useEffect(() => {
    if (!opts?.threadPrefix) return;
    let off = false;
    (async () => {
      try {
        const list = await api<Thread[]>("/api/ai/chat?scope=ask");
        const prev = list.find((x) => x.threadId.startsWith(`${opts.threadPrefix}:`));
        if (prev && !off) { await loadThread(prev, true); return; }
      } catch { /* no history yet */ }
      if (!off) setReady(true);
    })();
    return () => { off = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // a new lesson doubt starts with its full explanation right away
  const autoSent = useRef(false);
  useEffect(() => {
    if (ready && opts?.autoSend && !autoSent.current && status?.enabled) { autoSent.current = true; void send(opts.autoSend); }
  }, [status?.enabled, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  // follow the conversation; on open (no messages yet) stay at the top so the selected text is visible
  // a new question scrolls down to it; a long answer is NOT jumped to its end (you read it from the top as it streams)
  useEffect(() => { if (msgs[msgs.length - 1]?.role === "user") endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs]);


  const langInstr = answerLang === "hi"
    ? "Answer in हिंदी + English: simple Hindi sentences in Devanagari script, with every technical/exam term, formula and name in English letters."
    : "Answer in clear, simple English.";

  async function send(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const first = msgs.length === 0;
    const content = first
      ? context
        ? `${context}\n\nMy doubt: ${q}\n\n${langInstr}`
        : quote.trim()
          ? `I selected this text on the page "${document.title}" (${path}):\n"""\n${quote}\n"""\n\nMy question: ${q}\n\n${langInstr}`
          : `My question: ${q}\n\n${langInstr}`
      : `${q}\n\n${langInstr}`;
    setMsgs((m) => [...m, { role: "user", content, shown: q }]);
    setInput(""); setView("chat");
    await ask(content);
  }

  /** Sends one question to the AI; the answer streams in live. Any problem is shown with "Try again" (never an empty answer). */
  async function ask(content: string) {
    setBusy(true); setErr(null); setRetry(null);
    try {
      const reply = mode === "exam_doubt" && isFullLesson(content) ? await runLesson(content) : await runSingle(content);
      if (reply !== null) await finish(content, reply);
    } catch (e) {
      setLive(null);
      setErr(e instanceof Error ? e.message : String(e));
      setRetry(content);
    } finally { setBusy(false); }
  }

  const baseBody = (content: string) => ({ threadId: threadId.current, mode: mode as "ask" | "exam_doubt", message: content, topicId, lang: answerLang });

  /** Rewrites the sections that came out in the wrong language (each on its own; a failed rewrite keeps the original). */
  async function fixLanguage(content: string, text: string): Promise<string> {
    const sections = splitTopSections(text);
    const todo = sectionsToRewrite(sections, answerLang);
    if (!todo.length) return text;
    const fixed = await Promise.all(sections.map(async (sec, i) => {
      if (!todo.includes(i)) return sec;
      try {
        const out = unwrapFence(await streamText("/api/ai/stream", { ...baseBody(content), message: sec, rewrite: true }, () => {}));
        return keepsBlocks(sec, out) ? out : sec;
      } catch { return sec; }
    }));
    return fixed.join(NL);
  }

  /** A normal question: one streamed answer. */
  async function runSingle(content: string): Promise<string> {
    setLive({ content, parts: null, text: "", fixing: false });
    const text = await streamText("/api/ai/stream", baseBody(content), (soFar) => setLive((l) => (l ? { ...l, text: soFar } : l)));
    if (!text.trim()) throw new Error(t("The AI sent an empty answer. Please try again.", "AI ने खाली जवाब भेजा। फिर से कोशिश करें।"));
    setLive((l) => (l ? { ...l, fixing: true } : l));
    return fixLanguage(content, text);
  }

  const setPart = (i: number, p: Partial<LivePart>) => {
    liveParts.current = liveParts.current.map((x, k) => (k === i ? { ...x, ...p } : x));
    const parts = liveParts.current;
    setLive((l) => (l ? { ...l, parts } : l));
  };

  /** One section of a full lesson: streamed, cut to its own section, language checked; one automatic retry. */
  async function runPart(content: string, i: number, attempt = 1): Promise<void> {
    const n = LESSON_SECTIONS[i]!.n;
    setPart(i, { state: "write", text: "", err: undefined });
    try {
      const raw = await streamText("/api/ai/stream", { ...baseBody(content), part: n }, (soFar) => setPart(i, { text: soFar }));
      let text = fenceLooseBlocks(onlySection(raw, n));
      if (!text.trim()) throw new Error(t("Empty answer", "खाली जवाब"));
      setPart(i, { text, state: "fix" });
      const fixed = fenceLooseBlocks(onlySection(await fixLanguage(content, text), n)); // the rewrite is cut back to this section too
      if (fixed.trim()) text = fixed;
      setPart(i, { text, state: "done" });
    } catch (e) {
      if (attempt < 2) return runPart(content, i, attempt + 1);
      setPart(i, { state: "error", err: e instanceof Error ? e.message : String(e) });
    }
  }

  const lessonText = () => liveParts.current.filter((p) => p.state === "done" && p.text.trim()).map((p) => p.text.trim()).join(NL + NL);

  /** "Teach me this lesson completely": ten short section requests, five at a time, shown as they arrive. */
  async function runLesson(content: string): Promise<string | null> {
    liveParts.current = LESSON_SECTIONS.map((x) => ({ n: x.n, text: "", state: "wait" as const }));
    setLive({ content, parts: liveParts.current, text: "", fixing: false });
    let next = 0;
    const worker = async () => { while (next < LESSON_SECTIONS.length) { const i = next++; await runPart(content, i); } };
    await Promise.all(Array.from({ length: 5 }, worker));
    if (liveParts.current.every((p) => p.state === "error")) throw new Error(liveParts.current[0]?.err ?? t("The answer could not be written.", "जवाब नहीं लिखा जा सका।"));
    return liveParts.current.some((p) => p.state === "error") ? null : lessonText(); // null: some sections wait for "Try again"
  }

  async function retryPart(i: number) {
    if (!live) return;
    setBusy(true);
    try {
      await runPart(live.content, i);
      if (liveParts.current.every((p) => p.state === "done")) await finish(live.content, lessonText());
    } finally { setBusy(false); }
  }

  /** Shows the finished answer as a chat message and saves the question + answer in the history. */
  async function finish(content: string, reply: string) {
    if (!reply.trim()) throw new Error(t("The AI sent an empty answer. Please try again.", "AI ने खाली जवाब भेजा। फिर से कोशिश करें।"));
    setMsgs((m) => [...m, { role: "assistant", content: reply }]);
    setLive(null);
    try {
      await api("/api/ai/chat/save", { body: { threadId: threadId.current, mode, message: content, reply, topicId } });
      void history.mutate();
    } catch (e) {
      setErr(t(`The answer is shown, but it could not be saved in your history: ${e instanceof Error ? e.message : String(e)}`, `जवाब दिख रहा है, पर history में save नहीं हुआ: ${e instanceof Error ? e.message : String(e)}`));
    }
  }

  async function saveAnswer(answer: string, idx: number) {
    try {
      await api("/api/resources/notes", { body: { title: `AI: ${norm(quote).slice(0, 60)}`, body: `> ${norm(quote)}\n\n${answer}`, tags: ["ask-ai"], url: window.location.href, topicId: topicId ?? null } });
      setErr(null);
      setSavedIdx(idx);
      setTimeout(() => setSavedIdx(null), 1800);
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)); }
  }

  const aiOff = !!status && !status.enabled;
  const iconBtn = "flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted hover:bg-panel-2 hover:text-fg";
  const smallBtn = "inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-[11px] hover:bg-panel-2";

  /** the whole conversation as question → answer pairs for the notebook */
  const chatPairs = () => {
    const pairs: { q: string; a: string }[] = [];
    msgs.forEach((m, i) => {
      if (m.role === "user") pairs.push({ q: i === 0 && quote.trim() && !opts?.context ? `> ${norm(quote)}

${m.shown ?? m.content}` : m.shown ?? m.content, a: "" });
      else if (pairs.length && !pairs[pairs.length - 1]!.a) pairs[pairs.length - 1]!.a = withTitles(m.content, pageTitle);
    });
    return pairs;
  };
  const notebookSection = `${t("AI teacher", "AI teacher")} · ${loaded?.title ?? opts?.subtitle ?? opts?.title ?? document.title}`;
  const hasAnswer = msgs.some((m) => m.role === "assistant");
  // main heading of a lesson answer (and of its notebook page): chapter · subject · lesson
  const pageTitle = opts?.topicId && opts.subtitle ? `${opts.title} · ${opts.subtitle}` : loaded?.title;

  const historyList = (
    <div className="flex-1 overflow-y-auto bg-bg px-3 py-3">
      <p className="mb-2 px-1 text-xs text-muted">{t("Your saved chats — tap one to open it and continue.", "आपके saved chats — खोलने और आगे पूछने के लिए tap करें।")}</p>
      {!history.data ? <div className="space-y-2 px-1" aria-label={t("Loading…", "लोड हो रहा है…")}>{[0, 1, 2].map((i) => <div key={i} className="space-y-1.5 rounded-xl border border-border p-2.5"><div className="skeleton h-3 w-3/4" /><div className="skeleton h-2.5 w-1/2" /></div>)}</div> : history.data.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted">{t("No chats yet. Ask a doubt on any lesson or select text and press Ask AI.", "अभी कोई chat नहीं। किसी lesson पर doubt पूछें या text चुनकर Ask AI दबाएँ।")}</p>
      ) : (
        <ul className="space-y-2">
          {history.data.map((th) => (
            <li key={th.threadId} className={clsx("group flex items-start gap-2 rounded-xl border bg-panel p-2.5 transition hover:border-accent/60 hover:shadow-sm", th.threadId === threadId.current ? "border-accent ring-1 ring-accent/30" : "border-border")}>
              <button onClick={() => void loadThread(th)} className="min-w-0 flex-1 text-left">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
                  {th.subject ? <span className="rounded bg-accent/10 px-1.5 py-0.5 font-semibold text-accent">📘 {th.subject}</span> : th.page ? <span className="rounded bg-panel-2 px-1.5 py-0.5 font-semibold">📎 {th.page}</span> : <span>{th.mode === "exam_doubt" ? "📘" : "💬"}</span>}
                  <span>{ago(th.last, lang === "hi")}</span><span>· {Math.ceil(th.messages / 2)} {t("Q", "प्रश्न")}</span>
                  {th.threadId === threadId.current && <span className="font-semibold text-accent">· {t("open", "खुला")}</span>}
                </div>
                <div className="mt-1 line-clamp-2 text-sm font-semibold leading-snug">{th.chapter ?? th.title ?? t("(untitled)", "(बिना नाम)")}</div>
                {th.lessonNo && <div className="mt-0.5 line-clamp-1 text-[12px] font-medium text-fg/80">{t("Lesson", "Lesson")} {th.lessonNo}{th.lessonTitle ? `: ${th.lessonTitle}` : ""}</div>}
                {th.lastQuestion && <div className="mt-0.5 line-clamp-1 text-xs text-muted">↳ {th.lastQuestion}</div>}
              </button>
              <button onClick={() => void removeThread(th)} className="shrink-0 rounded-md p-1 text-xs text-muted opacity-60 hover:bg-bad/10 hover:text-bad group-hover:opacity-100" aria-label={t("Delete chat", "Chat हटाएँ")}>🗑</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const box = (
    <>
      {/* below lg (1024px) the panel slides in like the mobile sidebar: dim the page, tap outside to close */}
      {/* phones only (< 640 px): the panel covers the page, tap outside to close */}
      {!embedded && <div className="no-print fixed inset-0 z-[77] bg-black/30 sm:hidden" onClick={onClose} aria-hidden />}
      <aside
        role="complementary"
        aria-label={opts?.context ? t("AI teacher for this lesson", "इस lesson के लिए AI teacher") : t("Ask AI about the selected text", "चुने गए टेक्स्ट के बारे में AI से पूछें")}
        data-no-read
        className={embedded ? "flex h-[calc(100dvh-9rem)] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-border bg-panel shadow-[var(--shadow-sm)]" : clsx(
          // < lg (1024px): slides in from the right like the mobile sidebar (400px; full width on phones), full height
          "no-print ask-from-right fixed inset-y-0 right-0 z-[78] flex h-dvh w-full flex-col bg-panel shadow-[0_0_40px_rgba(0,0,0,0.25)] sm:border-l sm:border-border",
          // ≥ md (768px): fixed 400px column on the right, like the sidebar on the left (sidebar | page | AI),
          // full height, never covering the page. Only phones (< 768px) show it full-screen.
          // ≥ 640 px: its own column beside the page (never over it), 300 px by default, up to 1000 px
          "sm:sticky sm:top-0 sm:z-20 sm:h-screen sm:w-[var(--ask-w)] sm:shadow-none",
        )}
      >
        {/* drag the left edge to make the panel wider or narrower (tablet/laptop) */}
        {!embedded && <div
          role="separator" aria-orientation="vertical" aria-label={t("Drag to resize the Ask AI panel", "Ask AI panel का आकार बदलने के लिए खींचें")}
          aria-valuenow={width} aria-valuemin={ASK_MIN} tabIndex={0}
          onPointerDown={startDrag}
          onDoubleClick={() => setWidth(setAskWidth(ASK_DEFAULT))}
          onKeyDown={(e) => { if (e.key === "ArrowLeft") setWidth(setAskWidth(width + 40)); if (e.key === "ArrowRight") setWidth(setAskWidth(width - 40)); }}
          className="absolute inset-y-0 left-0 z-10 hidden w-2 -translate-x-1 cursor-col-resize touch-none sm:block group"
        >
          <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-transparent transition group-hover:bg-accent group-focus-visible:bg-accent" />
          <span className="absolute left-1/2 top-1/2 h-10 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-border group-hover:bg-accent" />
        </div>}
        {/* header */}
        <header className="shrink-0 border-b border-border bg-panel">
          <div className="flex h-14 items-center gap-2 px-3 md:h-[52px]">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand text-sm shadow-brand" aria-hidden>✨</span>
            <div className="min-w-0 flex-1 leading-tight">
              <h2 className="truncate text-sm font-semibold">{opts?.title ?? (inGovt ? t("AI teacher", "AI teacher") : t("Ask AI", "AI से पूछें"))}</h2>
              <p className="truncate text-[11px] text-muted">{loaded ? loaded.title : opts?.subtitle ?? t("About the text you selected", "आपके चुने गए टेक्स्ट के बारे में")}</p>
            </div>
            {!embedded && <button onClick={cycleWidth} className={clsx(iconBtn, "hidden sm:flex")} title={t("Wider / narrower (or drag the left edge)", "चौड़ा / पतला (या बाईं किनारी खींचें)")} aria-label={t("Change panel width", "Panel की चौड़ाई बदलें")}>⇔</button>}
            {!embedded && <button onClick={onClose} className={iconBtn} aria-label={t("Close", "बंद करें")}>✕</button>}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 px-3 pb-2 [&_button]:whitespace-nowrap">
            <div className="flex overflow-hidden rounded-lg border border-border text-xs" role="tablist" aria-label={t("Chat or history", "Chat या history")}>
              <button role="tab" aria-selected={view === "chat"} onClick={() => setView("chat")} className={clsx("px-2 py-1 font-semibold", view === "chat" ? "bg-brand" : "hover:bg-panel-2")}>💬 {t("Chat", "Chat")}</button>
              <button role="tab" aria-selected={view === "history"} onClick={() => { setView("history"); void history.mutate(); }} className={clsx("px-2 py-1 font-semibold", view === "history" ? "bg-brand" : "hover:bg-panel-2", embedded && "md:hidden")}>🕘 {t("History", "History")}{history.data?.length ? ` (${history.data.length})` : ""}</button>
            </div>
            <button onClick={newChat} className="rounded-lg border border-border px-2 py-1 text-xs font-semibold hover:border-accent hover:text-accent" title={t("Start a new chat", "नया chat शुरू करें")}>＋ {t("New", "नया")}</button>
            {hasAnswer && <SaveToNotebook section={notebookSection} saveKey={`ask:${threadId.current}`} tags={["ask-ai"]} topicId={topicId ?? null} items={chatPairs} label={t("📒 Save", "📒 Save")} size="xs" />}
            <div className="ml-auto flex overflow-hidden rounded-lg border border-border text-xs" role="group" aria-label={t("Answer language", "जवाब की भाषा")}>
              <button className={clsx("px-2 py-1 font-semibold", answerLang === "en" ? "bg-brand" : "hover:bg-panel-2")} onClick={() => setAnswerLang("en")} aria-pressed={answerLang === "en"} title="Answers in English">EN</button>
              <button className={clsx("px-2 py-1 font-semibold", answerLang === "hi" ? "bg-brand" : "hover:bg-panel-2")} onClick={() => setAnswerLang("hi")} aria-pressed={answerLang === "hi"} title="हिंदी में समझाना, technical words English में">हिंदी+EN</button>
            </div>
          </div>
        </header>

        {/* history (tab inside the box; on the AI page it is the left column instead) */}
        {view === "history" && historyList}

        {/* body */}
        <div className={clsx("flex-1 space-y-4 overflow-y-auto bg-bg px-4 py-4", view !== "chat" && "hidden")}>
          {loaded && (
            <section className="flex flex-wrap items-center gap-2 rounded-xl bg-accent/10 px-3 py-2 text-xs ring-1 ring-accent/25">
              <span>🕘 {loaded.resumed ? t("Your last chat on this lesson", "इस lesson पर आपका पिछला chat") : t("Saved chat", "Saved chat")} · {ago(loaded.last, lang === "hi")}</span>
              <button onClick={newChat} className="ml-auto rounded-md bg-panel px-2 py-0.5 font-semibold ring-1 ring-border hover:ring-accent">＋ {t("New chat", "नया chat")}</button>
            </section>
          )}
          {/* selected text / lesson */}
          {!loaded && quote.trim() !== "" && (
            <section className="important-note rounded-xl border-l-4 px-3 py-2.5">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide">📎 {opts?.context ? t("Your lesson", "आपका lesson") : t("Selected text", "चुना गया टेक्स्ट")}</span>
                <ListenButton text={quote} size="xs" variant="icon" />
              </div>
              <p className={clsx("whitespace-pre-wrap text-sm leading-relaxed", !showFull && "line-clamp-4")}>{quote}</p>
              {quote.length > 220 && <button className="mt-1 text-xs font-medium underline" onClick={() => setShowFull(!showFull)}>{showFull ? t("Show less", "कम दिखाएँ") : t("Show all", "पूरा दिखाएँ")}</button>}
            </section>
          )}

          {aiOff && (
            <section className="rounded-lg border border-warn/40 bg-warn/10 p-3 text-sm">
              <p className="font-semibold">{t("AI is not set up yet", "AI अभी सेट नहीं है")}</p>
              <p className="mt-1 text-xs leading-relaxed">{t("Add your OpenAI key to the server .env file:", "सर्वर की .env फ़ाइल में अपनी OpenAI key डालें:")} <code className="inline-code">OPENAI_API_KEY=&quot;sk-…&quot;</code> {t("and restart the app. Meanwhile you can still Listen, Translate, Highlight and Save notes.", "और ऐप दोबारा चालू करें। तब तक आप सुनें, अनुवाद, हाइलाइट और नोट्स इस्तेमाल कर सकते हैं।")}</p>
              {topicId && <a className="mt-2 inline-block text-xs text-accent underline" href={`/flashcards?topics=${topicId}`}>🃏 {t("Flashcards for this topic", "इस टॉपिक के फ़्लैशकार्ड")}</a>}
            </section>
          )}

          {/* suggested questions */}
          {msgs.length === 0 && !aiOff && (
            <section>
              <h3 className="mb-2 text-sm font-semibold">{quote.trim() ? t("What do you want to know about this?", "आप इसके बारे में क्या जानना चाहते हैं?") : t("What would you like to ask?", "आप क्या पूछना चाहते हैं?")}</h3>
              <ul className="space-y-1.5">
                {suggestions.map((s) => (
                  <li key={s.en}>
                    <button disabled={busy} onClick={() => send(s.prompt)}
                      className="group flex w-full items-center gap-3 rounded-lg border border-border bg-panel px-3 py-2.5 text-left text-sm transition hover:border-accent hover:bg-accent/5 disabled:opacity-50">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-panel-2 text-sm" aria-hidden>{s.icon}</span>
                      <span className="min-w-0 flex-1">{t(s.en, s.hi)}</span>
                      <span className="text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden>›</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* conversation */}
          {msgs.map((m, i) => m.role === "user" ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-brand px-3.5 py-2 text-sm shadow-brand">{m.shown ?? m.content}</div>
            </div>
          ) : (
            <article key={i} className="rounded-xl border border-border bg-panel">
              <div data-no-read className="flex items-center gap-1.5 border-b border-border px-3 py-1.5 text-[11px] font-semibold text-muted">✨ AI</div>
              <div className="px-3 py-2.5"><AiAnswer text={m.content} title={pageTitle} /></div>
              <div className="flex flex-wrap items-center gap-1.5 border-t border-border px-3 py-2">
                <ListenButton text={m.content} readClosest="article" size="xs" />
                <button className={smallBtn} onClick={() => void navigator.clipboard?.writeText(m.content)}>📋 {t("Copy", "कॉपी")}</button>
                <button className={smallBtn} onClick={() => saveAnswer(m.content, i)}>📝 {savedIdx === i ? t("Saved ✓", "सेव ✓") : t("Save to notes", "नोट्स में सेव")}</button>
              </div>
            </article>
          ))}
          {msgs.some((m) => m.role === "assistant") && (
            <div className="flex justify-end">
              <SaveToNotebook section={notebookSection} saveKey={`ask:${threadId.current}`} tags={["ask-ai"]} topicId={topicId ?? null} items={chatPairs} />
            </div>
          )}
          {live && <LiveAnswer live={live} title={pageTitle} busy={busy} onRetry={(i) => void retryPart(i)} onKeep={() => void finish(live.content, lessonText()).catch((e) => setErr(e instanceof Error ? e.message : String(e)))} />}
          {busy && !live && <ThinkingCard deep={mode === "exam_doubt"} />}
          {err && (
            <div role="alert" className="rounded-xl border border-bad/30 bg-bad/10 px-3 py-2.5 text-sm text-bad">
              <div className="font-semibold">⚠️ {t("The answer could not be loaded", "जवाब load नहीं हो पाया")}</div>
              <div className="mt-0.5 text-[13px] leading-snug">{err}</div>
              {retry && !busy && <button onClick={() => void ask(retry)} className="mt-2 rounded-lg bg-bad px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90">↻ {t("Try again", "फिर से कोशिश करें")}</button>}
            </div>
          )}

          {msgs.length > 0 && !busy && !aiOff && (
            <section>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">{t("Ask more", "और पूछें")}</p>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.slice(0, 6).map((s) => (
                  <button key={s.en} onClick={() => send(s.prompt)} className="inline-flex items-center gap-1 rounded-full border border-border bg-panel px-2.5 py-1 text-xs hover:border-accent hover:text-accent">
                    <span aria-hidden>{s.icon}</span>{t(s.en, s.hi)}
                  </button>
                ))}
              </div>
            </section>
          )}
          <div ref={endRef} />
        </div>

        {/* input */}
        <form className="shrink-0 border-t border-border bg-panel p-3" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
          <div className={clsx("rounded-xl border bg-bg transition focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20", aiOff ? "border-border opacity-60" : "border-border")}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(input); } }}
              rows={2}
              disabled={aiOff}
              placeholder={opts?.threadPrefix ? t("Type your doubt about this lesson…", "इस lesson के बारे में अपना doubt लिखें…") : quote.trim() ? t("Ask anything about the selected text…", "चुने गए टेक्स्ट के बारे में कुछ भी पूछें…") : t("Ask any doubt…", "कोई भी doubt पूछें…")}
              className="block w-full resize-none rounded-t-xl bg-transparent px-3 pt-2.5 text-sm outline-none"
            />
            <div className="flex items-center justify-between gap-2 px-2 pb-2">
              <Dictation lang={answerLang === "hi" ? "hi-IN" : "en-IN"} onText={(x) => setInput((v) => (v ? `${v} ${x}` : x))} />
              <div className="flex items-center gap-2">
                <span className="hidden text-[10px] text-muted sm:inline">{t("Enter to send · Shift+Enter new line", "Enter = भेजें · Shift+Enter = नई लाइन")}</span>
                <button type="submit" disabled={busy || !input.trim() || aiOff} aria-label={t("Send", "भेजें")}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-fg transition hover:opacity-90 disabled:opacity-40">➤</button>
              </div>
            </div>
          </div>
          {status?.enabled && <p className="mt-1.5 text-center text-[10px] text-muted">OpenAI · {status.model} · {t("answers can contain mistakes — check important facts", "जवाब में गलती हो सकती है — ज़रूरी बातें जाँच लें")}</p>}
        </form>
      </aside>
    </>
  );
  if (!embedded) return box;
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(240px,300px)_minmax(0,1fr)]">
      <section className="hidden h-[calc(100dvh-9rem)] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-border bg-panel shadow-[var(--shadow-sm)] md:flex" aria-label={t("Chat history", "Chat history")}>
        <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
          <h2 className="text-sm font-semibold">🕘 {t("History", "History")}{history.data?.length ? ` (${history.data.length})` : ""}</h2>
          <button onClick={newChat} className="rounded-lg bg-brand px-2.5 py-1 text-xs font-semibold shadow-brand">＋ {t("New chat", "नया chat")}</button>
        </div>
        {historyList}
      </section>
      {box}
    </div>
  );
}
