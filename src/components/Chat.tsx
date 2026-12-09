"use client";
import { useEffect, useRef, useState } from "react";
import { api, useApi } from "@/lib/client";
import { Button, Card, ErrorText, Textarea } from "./ui";
import { Markdown } from "./Markdown";
import { Dictation } from "./Speech";
import { ListenButton } from "./Speak";
import { usePrefs, useT } from "./Prefs";
import { speakText } from "@/lib/tts";
import { SaveToNotebook } from "./SaveToNotebook";
import { pairChat } from "@/lib/notebook";

const SECTION: Record<string, [string, string]> = {
  lesson: ["AI instructor · Live lesson", "AI इंस्ट्रक्टर · लाइव लेसन"], quiz: ["AI instructor · Quiz", "AI इंस्ट्रक्टर · क्विज़"],
  code_review: ["AI instructor · Code review", "AI इंस्ट्रक्टर · कोड रिव्यू"], mock_technical: ["Technical mock interview", "टेक्निकल मॉक इंटरव्यू"],
  mock_hr: ["HR mock interview", "HR मॉक इंटरव्यू"], system_design: ["System design interview", "सिस्टम डिज़ाइन इंटरव्यू"],
  english: ["English coach", "इंग्लिश कोच"], progress: ["Progress report", "प्रगति रिपोर्ट"],
};

type Msg = { id?: string; role: "user" | "assistant"; content: string };

export function Chat({ threadId, mode, topicId, starter, speechLang, height = 460, section }: { threadId: string; mode: string; topicId?: string; starter?: string; speechLang?: string; height?: number; section?: string }) {
  const { prefs, setPrefs, speakOpts } = usePrefs();
  const t = useT();
  const { data: status } = useApi<{ enabled: boolean; model: string | null }>("/api/ai/status");
  const { data: history, mutate } = useApi<Msg[]>(`/api/ai/chat?threadId=${encodeURIComponent(threadId)}`);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>();
  const end = useRef<HTMLDivElement>(null);
  const msgs = [...(history ?? []), ...pending];
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs.length]);

  async function send(text: string) {
    if (!text.trim()) return;
    setBusy(true);
    setErr(undefined);
    setPending([{ role: "user", content: text }]);
    setInput("");
    try {
      const r = await api<{ reply: string }>("/api/ai/chat", { body: { threadId, mode, topicId, message: text } });
      await mutate();
      if (prefs.autoSpeak && r?.reply) void speakText(r.reply, speakOpts, `reply-${threadId}`); // instructor talks back
    } catch (e) {
      setErr(e);
      setInput(text);
    } finally {
      setPending([]);
      setBusy(false);
    }
  }

  if (status && !status.enabled) {
    return (
      <Card title="AI instructor not configured">
        <p className="text-sm">No AI provider is configured on the server, so live conversations are unavailable. Everything else works without AI: static lessons, quizzes, coding tests with automated review, flashcards, mock interview question sets with self-scoring, and progress tracking.</p>
        <p className="mt-2 text-sm text-muted">To enable: set <code>OPENAI_API_KEY</code> in the server <code>.env</code> and restart. The key never reaches the browser.</p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="overflow-y-auto pr-1" style={{ height }}>
        {msgs.length === 0 && starter && (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-muted">
            <p>Start the session. The instructor explains, gives an assignment and waits for your answer.</p>
            <Button onClick={() => send(starter)} disabled={busy}>{starter.length > 60 ? "Start" : starter}</Button>
          </div>
        )}
        <div className="space-y-3">
          {msgs.map((m, i) => (
            <div key={m.id ?? `p${i}`} data-msg className={m.role === "user" ? "ml-8 rounded-lg bg-accent/10 p-3" : "mr-8 rounded-lg border border-border bg-panel-2 p-3"}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <span data-no-read className="text-[11px] font-semibold uppercase text-muted">{m.role === "user" ? t("You", "आप") : t("Instructor", "इंस्ट्रक्टर")}</span>
                {m.role === "assistant" && <ListenButton text={m.content} readClosest="[data-msg]" size="xs" />}
              </div>
              {m.role === "assistant" ? <Markdown text={m.content} /> : <p className="whitespace-pre-wrap text-sm">{m.content}</p>}
            </div>
          ))}
          {busy && <div className="mr-8 animate-pulse rounded-lg border border-border p-3 text-sm text-muted">{t("Instructor is thinking…", "इंस्ट्रक्टर सोच रहे हैं…")}</div>}
          <div ref={end} />
        </div>
      </div>
      <ErrorText error={err} />
      <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={t("Your answer or question… (Ctrl+Enter to send)", "अपना जवाब या सवाल लिखें या बोलें… (भेजने के लिए Ctrl+Enter)")} className="min-h-20"
          onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); send(input); } }} />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" disabled={busy || !input.trim()}>{t("Send", "भेजें")}</Button>
          {speechLang && <Dictation lang={speechLang} onText={(said) => setInput((v) => (v ? v + " " : "") + said)} />}
          {(history ?? []).some((m) => m.role === "assistant") && (
            <SaveToNotebook
              section={section ?? (SECTION[mode] ? t(SECTION[mode]![0], SECTION[mode]![1]) : t("AI chat", "AI चैट"))}
              items={() => pairChat(history ?? [])}
              saveKey={`chat:${threadId}`}
              tags={[mode]}
              topicId={topicId ?? null}
            />
          )}
          <label className="inline-flex items-center gap-1.5 text-xs">
            <input type="checkbox" checked={prefs.autoSpeak} onChange={(e) => setPrefs({ autoSpeak: e.target.checked })} />
            {t("Auto-speak replies", "जवाब अपने-आप सुनाएँ")}
          </label>
          {status?.model && <span className="text-xs text-muted">Model: {status.model}</span>}
        </div>
      </form>
    </Card>
  );
}
