"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import clsx from "clsx";
import { api, useApi } from "@/lib/client";
import { Badge, Button, ErrorText, Input, Loading, Textarea } from "@/components/ui";
import { Markdown } from "@/components/Markdown";
import { ListenButton } from "@/components/Speak";
import { useT } from "@/components/Prefs";
import { parseNotebook, questionHeadline, type QA } from "@/lib/notebook";
import { getTopic } from "@/content/curriculum";

type Note = { id: string; title: string; body: string; tags: string[]; url: string; topicId: string | null; pinned: boolean; bookmark: boolean; updatedAt: string };

/** Full-screen note reader. Saved AI chats are shown like ChatGPT (question bubbles, formatted answers, code blocks with copy). */
export default function NotePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const t = useT();
  const { data: note, error, mutate } = useApi<Note>(`/api/resources/notes/${id}`);
  const [full, setFull] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: "", body: "" });
  const [err, setErr] = useState<unknown>();
  const [copied, setCopied] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const nb = useMemo(() => (note ? parseNotebook(note.body) : null), [note]);

  // leaving browser full screen (Esc / F11) also leaves the reader's full-screen view
  useEffect(() => {
    const onChange = () => { if (!document.fullscreenElement) setFull(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && full && !document.fullscreenElement) setFull(false); };
    document.addEventListener("fullscreenchange", onChange);
    window.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("fullscreenchange", onChange); window.removeEventListener("keydown", onKey); };
  }, [full]);

  if (error) return <ErrorText error={error} />;
  if (!note) return <Loading />;

  const toggleFull = async () => {
    if (!full) {
      setFull(true);
      try { await wrap.current?.requestFullscreen?.(); } catch { /* the overlay alone still covers the window */ }
    } else {
      setFull(false);
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
    }
  };
  const copy = async (text: string, key: string) => {
    await navigator.clipboard?.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };
  const download = () => {
    const blob = new Blob([`# ${note.title}\n\n${note.body}`], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${note.title.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60) || "note"}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const remove = async () => {
    if (!confirm(t("Delete this note?", "यह नोट हटाएँ?"))) return;
    await api(`/api/resources/notes/${note.id}`, { method: "DELETE" });
    router.push("/notes");
  };
  const saveEdit = async () => {
    setErr(undefined);
    try {
      await api(`/api/resources/notes/${note.id}`, { method: "PATCH", body: { title: draft.title, body: draft.body } });
      setEditing(false);
      await mutate();
    } catch (e) { setErr(e); }
  };
  const speakAll = nb ? nb.items.map((x, i) => `${t("Question", "सवाल")} ${i + 1}. ${x.q}. ${t("Answer", "जवाब")}. ${x.a}`).join("\n\n") : note.body;
  const iconBtn = "inline-flex h-8 items-center gap-1 rounded-md border border-border bg-panel px-2.5 text-xs font-medium hover:bg-panel-2";

  return (
    <div ref={wrap} className={clsx(full ? "fixed inset-0 z-[85] overflow-y-auto bg-bg" : "-mx-4 -my-6 min-h-[calc(100vh-45px)] bg-bg")}>
      {/* toolbar */}
      <div className="sticky top-0 z-10 border-b border-border bg-bg/95 backdrop-blur" data-no-read>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-4 py-2">
          {!full && <Link href="/notes" data-same-tab className={iconBtn}>← {t("Notes", "नोट्स")}</Link>}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold" title={note.title}>{note.pinned && "📌 "}{note.title}</h1>
            <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-muted">
              {nb?.section && <span>{nb.section}</span>}
              <span>{nb?.saved ?? new Date(note.updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
              {nb && <span>· {nb.items.length} {t(nb.items.length === 1 ? "question" : "questions", "सवाल")}</span>}
            </div>
          </div>
          <ListenButton text={speakAll} getTarget={() => document.querySelector<HTMLElement>("main")} label="Listen" labelHi="सुनें" />
          <button className={iconBtn} onClick={() => copy(note.body, "all")}>📋 {copied === "all" ? t("Copied", "कॉपी हुआ") : t("Copy", "कॉपी")}</button>
          <button className={iconBtn} onClick={download}>⬇ .md</button>
          {!full && <button className={iconBtn} onClick={() => { setDraft({ title: note.title, body: note.body }); setEditing(true); }}>✏️ {t("Edit", "बदलें")}</button>}
          {!full && <button className={clsx(iconBtn, "text-bad")} onClick={remove}>🗑</button>}
          <button className={clsx(iconBtn, "border-accent/40 bg-accent/10 text-accent")} onClick={toggleFull} aria-pressed={full}>
            {full ? `✕ ${t("Exit full screen", "फ़ुल स्क्रीन बंद")}` : `⛶ ${t("Full screen", "फ़ुल स्क्रीन")}`}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6">
        {editing ? (
          <div className="mx-auto max-w-3xl space-y-2">
            <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            <Textarea className="min-h-[60vh] font-mono text-xs" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
            <ErrorText error={err} />
            <div className="flex gap-2"><Button onClick={saveEdit} disabled={!draft.title.trim()}>{t("Save", "सेव")}</Button><Button variant="secondary" onClick={() => setEditing(false)}>{t("Cancel", "रद्द")}</Button></div>
          </div>
        ) : nb ? (
          <div className="grid gap-8 @4xl:grid-cols-[220px_minmax(0,1fr)]">
            <Outline items={nb.items} />
            <article className="mx-auto w-full max-w-3xl space-y-8">
              <Meta note={note} page={nb.page} />
              {nb.items.map((x, i) => <Exchange key={i} n={i + 1} qa={x} copied={copied} onCopy={copy} />)}
            </article>
          </div>
        ) : (
          <article className="mx-auto max-w-3xl">
            <h1 className="mb-2 text-2xl font-semibold">{note.title}</h1>
            <Meta note={note} page={note.url} />
            <div className="mt-4 rounded-xl border border-border bg-panel p-6 text-[15px] leading-7"><Markdown text={note.body} /></div>
          </article>
        )}
      </div>
    </div>
  );
}

function Meta({ note, page }: { note: Note; page?: string }) {
  const t = useT();
  if (!note.tags.length && !note.topicId && !page) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      {note.tags.map((x) => <Badge key={x}>{x}</Badge>)}
      {note.topicId && <Badge tone="accent">{getTopic(note.topicId)?.title ?? note.topicId}</Badge>}
      {page && <a href={page} target="_blank" rel="noopener noreferrer" className="ml-1 text-accent underline">↗ {t("Open the page it came from", "जिस पेज से आया, वो खोलें")}</a>}
    </div>
  );
}

/** Outline of all questions (like the VS Code outline / ChatGPT history), jumps to each exchange. */
function Outline({ items }: { items: QA[] }) {
  const t = useT();
  if (items.length < 2) return <div className="hidden @4xl:block" />;
  return (
    <nav className="hidden @4xl:block" aria-label={t("Questions in this note", "इस नोट के सवाल")} data-no-read>
      <div className="sticky top-16 max-h-[calc(100vh-6rem)] overflow-y-auto">
        <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">{t("Questions", "सवाल")}</div>
        <ol className="space-y-0.5 text-sm">
          {items.map((x, i) => (
            <li key={i}>
              <a href={`#qa-${i + 1}`} data-same-tab className="flex gap-2 rounded-md px-2 py-1.5 text-muted hover:bg-panel-2 hover:text-fg">
                <span className="shrink-0 tabular-nums">{i + 1}.</span>
                <span className="line-clamp-2">{questionHeadline(x.q, 70) || t("Answer", "जवाब")}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

/** One question (right, bubble) + answer (left, avatar, full Markdown) — ChatGPT style. */
function Exchange({ n, qa, copied, onCopy }: { n: number; qa: QA; copied: string | null; onCopy: (text: string, key: string) => void }) {
  const t = useT();
  const act = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted hover:bg-panel-2 hover:text-fg";
  return (
    <section id={`qa-${n}`} className="scroll-mt-20 space-y-4">
      {qa.q && (
        <div className="flex justify-end">
          <div className="max-w-[85%]">
            <div data-no-read className="mb-1 text-right text-[11px] font-medium text-muted">{t("You", "आप")}</div>
            <div className="rounded-3xl rounded-tr-md bg-panel-2 px-4 py-2.5 text-[15px] leading-7"><Markdown text={qa.q} speak={false} /></div>
          </div>
        </div>
      )}
      <div className="flex gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm text-accent-fg" aria-hidden>✨</span>
        <div className="min-w-0 flex-1">
          <div data-no-read className="mb-1 text-[11px] font-medium text-muted">AI</div>
          <div className="text-[15px] leading-7">{qa.a ? <Markdown text={qa.a} /> : <p className="text-muted">{t("(no answer)", "(जवाब नहीं)")}</p>}</div>
          <div className="mt-2 flex flex-wrap items-center gap-1" data-no-read>
            <button className={act} onClick={() => onCopy(qa.a, `a${n}`)}>📋 {copied === `a${n}` ? t("Copied", "कॉपी हुआ") : t("Copy answer", "जवाब कॉपी")}</button>
            <ListenButton text={qa.a} readClosest="section" size="xs" variant="icon" />
            {qa.q && <button className={act} onClick={() => onCopy(`Q: ${qa.q}\n\nA: ${qa.a}`, `qa${n}`)}>{copied === `qa${n}` ? t("Copied", "कॉपी हुआ") : t("Copy Q&A", "सवाल-जवाब कॉपी")}</button>}
          </div>
        </div>
      </div>
    </section>
  );
}
