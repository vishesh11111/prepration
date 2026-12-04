"use client";
import { useState } from "react";
import { api, useApi } from "@/lib/client";
import { Button, Card, ErrorText, Input, Textarea } from "./ui";
import { Markdown } from "./Markdown";

type Doc = { id: string; kind: string; title: string; content: string; updatedAt: string };

/** Edit + preview + save + print for career documents (stored in CareerDocument). */
export function DocEditor({ kind, initialTitle, generate }: { kind: string; initialTitle: string; generate: () => string }) {
  const { data: docs, mutate } = useApi<Doc[]>("/api/resources/documents");
  const mine = (docs ?? []).filter((d) => d.kind === kind);
  const [current, setCurrent] = useState<Doc | null>(null);
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState("");
  const [err, setErr] = useState<unknown>();
  const [msg, setMsg] = useState("");

  async function save() {
    setErr(undefined); setMsg("");
    try {
      if (current) await api(`/api/resources/documents/${current.id}`, { method: "PATCH", body: { title, content } });
      else setCurrent(await api<Doc>("/api/resources/documents", { body: { kind, title, content } }));
      setMsg("Saved."); mutate();
    } catch (e) { setErr(e); }
  }

  return (
    <div className="space-y-4">
      <div className="no-print flex flex-wrap items-center gap-2">
        <Button onClick={() => { setContent(generate()); setCurrent(null); setTitle(initialTitle); }}>Generate from profile</Button>
        {mine.map((d) => <Button key={d.id} size="sm" variant={current?.id === d.id ? "primary" : "secondary"} onClick={() => { setCurrent(d); setTitle(d.title); setContent(d.content); }}>{d.title}</Button>)}
      </div>
      {content ? (
        <div className="grid gap-4 xl:grid-cols-2">
          <Card className="no-print" title="Edit (Markdown)">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} className="mb-2" />
            <Textarea className="min-h-[520px] font-mono text-xs" value={content} onChange={(e) => setContent(e.target.value)} />
            <ErrorText error={err} />
            <div className="mt-2 flex items-center gap-2">
              <Button onClick={save}>Save</Button>
              <Button variant="secondary" onClick={() => window.print()}>Print / save as PDF</Button>
              <Button variant="secondary" onClick={() => navigator.clipboard.writeText(content).then(() => setMsg("Copied."))}>Copy</Button>
              {current && <Button variant="danger" onClick={async () => { if (confirm("Delete this document?")) { await api(`/api/resources/documents/${current.id}`, { method: "DELETE" }); setCurrent(null); setContent(""); mutate(); } }}>Delete</Button>}
              {msg && <span className="text-xs text-ok">{msg}</span>}
            </div>
          </Card>
          <Card className="print-area" title={<span className="no-print">Preview</span>}><Markdown text={content} /></Card>
        </div>
      ) : <p className="text-sm text-muted">Generate a draft from your profile or open a saved version.</p>}
    </div>
  );
}
