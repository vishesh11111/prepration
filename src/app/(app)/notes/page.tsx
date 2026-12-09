"use client";
import { useState } from "react";
import { api, useApi } from "@/lib/client";
import { Badge, Button, Card, Empty, ErrorText, Field, Input, Loading, PageHeader, Textarea } from "@/components/ui";
import { Markdown } from "@/components/Markdown";
import { getTopic } from "@/content/curriculum";
import Link from "next/link";
import { parseNotebook, questionHeadline } from "@/lib/notebook";

type Note = { id: string; title: string; body: string; tags: string[]; url: string; topicId: string | null; pinned: boolean; bookmark: boolean; updatedAt: string };
const blank = { title: "", body: "", tags: "", url: "", pinned: false, bookmark: false };

export default function NotesPage() {
  const { data, mutate } = useApi<Note[]>("/api/resources/notes");
  const [q, setQ] = useState("");
  const [form, setForm] = useState<typeof blank & { id?: string }>(blank);
  const [editing, setEditing] = useState(false);
  const [err, setErr] = useState<unknown>();
  const [onlyBookmarks, setOnlyBookmarks] = useState(false);
  const [onlyNotebook, setOnlyNotebook] = useState(false);
  const list = (data ?? []).filter((n) => (!onlyBookmarks || n.bookmark) && (!onlyNotebook || n.tags.includes("notebook")) && (!q || `${n.title} ${n.body} ${n.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase())));

  async function save() {
    setErr(undefined);
    const body = { title: form.title, body: form.body, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean), url: form.url, pinned: form.pinned, bookmark: form.bookmark || !!form.url };
    try {
      if (form.id) await api(`/api/resources/notes/${form.id}`, { method: "PATCH", body });
      else await api("/api/resources/notes", { body });
      setForm(blank); setEditing(false); mutate();
    } catch (e) { setErr(e); }
  }

  return (
    <div>
      <PageHeader title="Notes & bookmarks" subtitle="Lesson notes, assignment answers (saved automatically from lessons) and bookmarked resources." actions={<Button onClick={() => { setForm(blank); setEditing(true); }}>+ New note</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input className="max-w-sm" placeholder="Search notes…" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={onlyBookmarks} onChange={(e) => setOnlyBookmarks(e.target.checked)} /> Bookmarks only</label>
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={onlyNotebook} onChange={(e) => setOnlyNotebook(e.target.checked)} /> 📓 AI notebook only</label>
      </div>
      {editing && (
        <Card className="mb-4" title={form.id ? "Edit note" : "New note"}>
          <div className="space-y-2">
            <Field label="Title"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="Body (Markdown)"><Textarea className="min-h-40" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Field>
            <div className="grid gap-2 sm:grid-cols-2">
              <Field label="Tags (comma separated)"><Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} /></Field>
              <Field label="Bookmark URL (optional)"><Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://…" /></Field>
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} /> Pin</label>
            <ErrorText error={err} />
            <div className="flex gap-2"><Button onClick={save} disabled={!form.title.trim()}>Save</Button><Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button></div>
          </div>
        </Card>
      )}
      {!data ? <Loading /> : !list.length ? <Empty>{q || onlyBookmarks || onlyNotebook ? "No notes match." : "No notes yet."}</Empty> : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((n) => (
            <Card key={n.id} title={<Link href={`/notes/${n.id}`} className="hover:underline">{n.pinned && "📌 "}{n.title}</Link>} actions={
              <>
                <Link href={`/notes/${n.id}`} className="inline-flex h-8 items-center rounded-md border border-accent/40 bg-accent/10 px-2.5 text-xs font-medium text-accent hover:bg-accent/20">⛶ Open</Link>
                <Button size="sm" variant="ghost" onClick={() => { setForm({ id: n.id, title: n.title, body: n.body, tags: n.tags.join(", "), url: n.url, pinned: n.pinned, bookmark: n.bookmark }); setEditing(true); window.scrollTo({ top: 0 }); }}>Edit</Button>
                <Button size="sm" variant="ghost" className="text-bad" onClick={async () => { if (confirm("Delete note?")) { await api(`/api/resources/notes/${n.id}`, { method: "DELETE" }); mutate(); } }}>Delete</Button>
              </>
            }>
              <div className="mb-1 flex flex-wrap gap-1">{n.tags.map((t) => <Badge key={t}>{t}</Badge>)}{n.topicId && <Badge tone="accent">{getTopic(n.topicId)?.title ?? n.topicId}</Badge>}</div>
              {n.url && <a className="text-sm text-accent underline" href={n.url} target="_blank" rel="noopener noreferrer">{n.url}</a>}
              <NotePreview body={n.body} />
              <div className="text-xs text-muted">{new Date(n.updatedAt).toLocaleString()}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

/** Card preview: saved AI chats look like a mini chat (first question + start of the answer). */
function NotePreview({ body }: { body: string }) {
  const nb = parseNotebook(body);
  if (!nb) return <div className="max-h-48 overflow-hidden"><Markdown text={body} /></div>;
  const first = nb.items[0]!;
  const plain = first.a.replace(/(```|~~~)[ \t]*(\w*)[\s\S]*?(\1|$)/g, (_m, _f, lang: string) => (lang === "flashcards" ? "\n🃏 Flashcards\n" : lang === "quiz" ? "\n📝 Quiz\n" : "\n[code]\n"))
    .split("\n").filter((l) => !/^\s*\|/.test(l))                 // tables are skipped in the preview
    .join(" ").replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim();
  return (
    <div className="space-y-2 text-sm">
      {first.q && <div className="flex justify-end"><div className="max-w-[90%] truncate rounded-2xl rounded-tr-md bg-panel-2 px-3 py-1.5">{questionHeadline(first.q, 90)}</div></div>}
      <div className="flex gap-2"><span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] text-accent-fg">✨</span><p className="line-clamp-3 text-muted">{plain}</p></div>
      <div className="text-[11px] text-muted">💬 {nb.items.length} {nb.items.length === 1 ? "question" : "questions"}{nb.section ? ` · ${nb.section}` : ""}</div>
    </div>
  );
}
