"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { api, useApi } from "@/lib/client";
import { Badge, Button, ErrorText, Loading, ProgressBar } from "@/components/ui";
import { Markdown } from "@/components/Markdown";
import { ImportantNote, ListenButton } from "@/components/Speak";
import { usePrefs, useT } from "@/components/Prefs";
import { speakText, stop } from "@/lib/tts";
import { KIND_LABEL, type StudyCard } from "@/lib/studyCards";
import { LangSwitchBar, useBilingual } from "@/components/Bilingual";

type State = { cardId: string; due: string; reps: number; interval: number; lapses: number };
type Summary = { id: string; title: string; titleHi: string; total: number; learned: number; due: number };
type Resp = { today: string; cards: StudyCard[]; states: State[]; summary: Summary[]; dueTotal: number };

const NEW_PER_SESSION = 20;

export default function FlashcardsPage() {
  const params = useSearchParams();
  const router = useRouter();
  const t = useT();
  const deck = params.get("deck");
  const topics = params.get("topics");
  const due = params.get("due");
  const query = topics ? `topics=${topics}` : due ? "due=1" : deck ? `deck=${encodeURIComponent(deck)}` : "";
  const { data, error, mutate } = useApi<Resp>(`/api/cards${query ? `?${query}` : ""}`);
  const [mode, setMode] = useState<"study" | "browse">("study");

  if (error) return <ErrorText error={error} />;
  if (!data) return <Loading />;
  const selectedTitle = topics ? (data.cards[0]?.topicTitle && topics.split(",").length === 1 ? data.cards[0].topicTitle : t(`${topics.split(",").length} topics`, `${topics.split(",").length} टॉपिक`))
    : due ? t("Due for review", "आज दोहराने वाले कार्ड") : data.summary.find((s) => s.id === deck)?.[t("title", "titleHi") as "title" | "titleHi"];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("Flashcards", "फ़्लैशकार्ड")}</h1>
          <p className="text-sm text-muted">{t("Cards for every topic: concept, syntax, when to use, benefits, common mistakes, interview answer. Tap 🔊 to listen instead of reading.",
            "हर टॉपिक के कार्ड: कॉन्सेप्ट, सिंटैक्स, कब इस्तेमाल करें, फ़ायदे, आम गलतियाँ, इंटरव्यू जवाब। पढ़ना नहीं चाहते? 🔊 दबाकर सुनिए।")}</p>
        </div>
        {query && <Button variant="secondary" size="sm" onClick={() => { stop(); router.push("/flashcards"); }}>← {t("All decks", "सभी डेक")}</Button>}
      </div>

      {!query ? (
        <DeckChooser data={data} />
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{selectedTitle}</h2>
            <Badge>{data.cards.length} {t("cards", "कार्ड")}</Badge>
            <div className="ml-auto flex rounded-md border border-border p-0.5 text-sm">
              {(["study", "browse"] as const).map((m) => (
                <button key={m} onClick={() => { stop(); setMode(m); }} className={clsx("rounded px-3 py-1", mode === m ? "bg-accent text-accent-fg" : "hover:bg-panel-2")}>
                  {m === "study" ? t("Study (spaced repetition)", "पढ़ाई (दोहराव)") : t("Browse all", "सभी देखें")}
                </button>
              ))}
            </div>
          </div>
          {mode === "study" ? <StudySession data={data} onGraded={() => mutate()} allTopicCards={!!topics} /> : <BrowseList cards={data.cards} />}
        </>
      )}
    </div>
  );
}

function DeckChooser({ data }: { data: Resp }) {
  const t = useT();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-accent/30 bg-accent/5 p-4">
        <div className="flex-1">
          <div className="text-sm font-semibold">{t("Due for review today", "आज दोहराने वाले कार्ड")}: {data.dueTotal}</div>
          <div className="text-xs text-muted">{t("Cards you studied come back on the right day (SM-2). Do these first.", "जो कार्ड आपने पढ़े हैं वो सही दिन पर वापस आते हैं। पहले ये कीजिए।")}</div>
        </div>
        <Link href="/flashcards?due=1" data-same-tab className={clsx("rounded-md px-4 py-2 text-sm font-medium", data.dueTotal ? "bg-accent text-accent-fg" : "pointer-events-none border border-border text-muted")}>{t("Review now", "अभी दोहराएँ")}</Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 @3xl:grid-cols-3">
        {data.summary.map((d) => (
          <Link key={d.id} href={`/flashcards?deck=${encodeURIComponent(d.id)}`} data-same-tab className="rounded-xl border border-border bg-panel p-4 transition hover:border-accent hover:shadow-md">
            <div className="flex items-start justify-between gap-2">
              <div className="text-sm font-semibold">{t(d.title, d.titleHi)}</div>
              {d.due > 0 && <Badge tone="warn">{d.due} {t("due", "बाकी")}</Badge>}
            </div>
            <div className="mt-3"><ProgressBar value={d.total ? (d.learned / d.total) * 100 : 0} tone="ok" /></div>
            <div className="mt-1 text-xs text-muted">{d.learned} / {d.total} {t("learned", "सीखे")}</div>
          </Link>
        ))}
        <Link href="/english/course" className="rounded-xl border border-dashed border-border bg-panel p-4 hover:border-accent">
          <div className="text-sm font-semibold">{t("Hindi → English course", "हिंदी से अंग्रेज़ी कोर्स")}</div>
          <div className="mt-1 text-xs text-muted">{t("40 lessons: words, sentences and common mistakes with audio", "40 पाठ: शब्द, वाक्य और आम ग़लतियाँ, आवाज़ के साथ")}</div>
        </Link>
      </div>
    </div>
  );
}

function answerSpeech(card: StudyCard, lang: "en" | "hi") {
  if (lang !== "hi") return card.back;
  return `${card.hi ? `आसान भाषा में: ${card.hi}. ` : ""}${card.backHi ?? card.back}`;
}

function CardFace({ card, flipped }: { card: StudyCard; flipped: boolean }) {
  const { prefs } = usePrefs();
  const t = useT();
  const front = prefs.lang === "hi" ? card.frontHi : card.front;
  const ans = useBilingual(card.back, card.backHi);
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-1.5 text-xs">
        <Badge tone={card.important ? "warn" : "accent"}>{t(KIND_LABEL[card.kind].en, KIND_LABEL[card.kind].hi)}</Badge>
        {card.topicTitle && <Link href={`/lessons/${card.topicId}`} className="text-muted underline">{card.topicTitle}</Link>}
        {card.module && !card.topicTitle && <span className="text-muted">{card.module}</span>}
      </div>
      <div className="flex items-start gap-2">
        <p className="flex-1 text-lg font-semibold leading-snug">{front}</p>
        <ListenButton text={front} label="Question" labelHi="सवाल सुनें" />
      </div>
      {flipped && (
        <div className="mt-4 space-y-3 border-t border-border pt-4">
          <div className="flex justify-end"><ListenButton text={answerSpeech(card, ans.lang)} label="Listen to answer" labelHi="जवाब सुनें" variant="solid" /></div>
          {card.hi && prefs.lang === "hi" && (
            <div className="rounded-lg border border-info/30 bg-info/5 p-3 text-sm"><div className="mb-1 text-xs font-semibold text-info">आसान भाषा में</div>{card.hi}</div>
          )}
          <LangSwitchBar lang={ans.lang} hasHi={ans.hasHi} setLang={ans.setLang} />
          <div lang={ans.lang}>
            {card.important ? (
              <ImportantNote title={t("Important — remember this", "ज़रूरी — इसे याद रखें")}><Markdown text={ans.text} speak={false} /></ImportantNote>
            ) : <Markdown text={ans.text} speak={false} />}
          </div>
          {card.hi && prefs.lang === "en" && (
            <details className="text-sm"><summary className="cursor-pointer text-muted">Simple explanation (Hinglish)</summary><p className="mt-1">{card.hi}</p></details>
          )}
        </div>
      )}
    </div>
  );
}

function StudySession({ data, onGraded, allTopicCards }: { data: Resp; onGraded: () => unknown; allTopicCards: boolean }) {
  const t = useT();
  const { prefs, setPrefs, speakOpts } = usePrefs();
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const queue = useMemo(() => {
    const st = new Map(data.states.map((s) => [s.cardId, s]));
    const dueCards = data.cards.filter((c) => st.has(c.id) && st.get(c.id)!.due <= data.today);
    const fresh = data.cards.filter((c) => !st.has(c.id));
    return [...dueCards, ...(allTopicCards ? fresh : fresh.slice(0, NEW_PER_SESSION))].filter((c) => !doneIds.has(c.id));
  }, [data, allTopicCards, doneIds]);
  const card = queue[0];
  const lastSpoken = useRef<string>("");

  // auto-read: question when a card appears, answer when it is flipped
  useEffect(() => {
    if (!prefs.autoRead || !card) return;
    const key = `${card.id}:${flipped}`;
    if (lastSpoken.current === key) return;
    lastSpoken.current = key;
    void speakText(flipped ? answerSpeech(card, prefs.lang) : prefs.lang === "hi" ? card.frontHi : card.front, speakOpts, "auto");
  }, [card, flipped, prefs.autoRead, prefs.lang, speakOpts]);
  useEffect(() => () => stop(), []);

  const grade = useCallback(async (g: number) => {
    if (!card || busy) return;
    setBusy(true);
    stop();
    try {
      await api("/api/flashcards", { body: { cardId: card.id, deck: card.deck, grade: g } });
      setDoneIds((s) => new Set(s).add(card.id));
      setFlipped(false);
      void onGraded();
    } finally { setBusy(false); }
  }, [card, busy, onGraded]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === " ") { e.preventDefault(); setFlipped((f) => !f); }
      if (flipped && ["1", "2", "3", "4"].includes(e.key)) void grade([1, 3, 4, 5][Number(e.key) - 1]!);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flipped, grade]);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-muted">{queue.length} {t("card(s) left in this session", "कार्ड इस सेशन में बाकी")} · {doneIds.size} {t("done", "पूरे")}</span>
        <label className="flex items-center gap-2"><input type="checkbox" checked={prefs.autoRead} onChange={(e) => setPrefs({ autoRead: e.target.checked })} />{t("Auto-read cards aloud", "कार्ड अपने-आप पढ़कर सुनाएँ")}</label>
      </div>
      {card ? (
        <div className="rounded-2xl border border-border bg-panel p-5 shadow-sm">
          <CardFace card={card} flipped={flipped} />
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {!flipped ? (
              <Button onClick={() => setFlipped(true)}>{t("Show answer", "जवाब देखें")} <span className="ml-1 text-xs opacity-70">(space)</span></Button>
            ) : (
              <>
                <span className="w-full text-center text-xs text-muted">{t("How well did you remember it?", "आपको कितना याद था?")}</span>
                <Button variant="danger" disabled={busy} onClick={() => grade(1)}>{t("Again", "फिर से")} (1)</Button>
                <Button variant="secondary" disabled={busy} onClick={() => grade(3)}>{t("Hard", "मुश्किल")} (2)</Button>
                <Button variant="secondary" disabled={busy} onClick={() => grade(4)}>{t("Good", "ठीक")} (3)</Button>
                <Button disabled={busy} onClick={() => grade(5)}>{t("Easy", "आसान")} (4)</Button>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-ok/40 bg-ok/5 p-8 text-center">
          <div className="text-3xl">🎉</div>
          <p className="mt-2 text-sm font-medium">{t("No more cards in this session. Cards come back on their review day.", "इस सेशन के सभी कार्ड पूरे। कार्ड अपने दोहराने वाले दिन वापस आएँगे।")}</p>
        </div>
      )}
    </div>
  );
}

function BrowseList({ cards }: { cards: StudyCard[] }) {
  const t = useT();
  const [open, setOpen] = useState<Set<string>>(new Set());
  return (
    <div className="space-y-2">
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="secondary" onClick={() => setOpen(new Set(cards.map((c) => c.id)))}>{t("Show all answers", "सभी जवाब दिखाएँ")}</Button>
        <Button size="sm" variant="secondary" onClick={() => setOpen(new Set())}>{t("Hide all", "सब छुपाएँ")}</Button>
      </div>
      {cards.map((c) => (
        <div key={c.id} className={clsx("rounded-xl border bg-panel p-4", c.important ? "border-warn/40" : "border-border")}>
          <CardFace card={c} flipped={open.has(c.id)} />
          <button className="mt-2 text-xs text-accent underline" aria-expanded={open.has(c.id)}
            onClick={() => setOpen((s) => { const n = new Set(s); if (n.has(c.id)) n.delete(c.id); else n.add(c.id); return n; })}>
            {open.has(c.id) ? t("Hide answer", "जवाब छुपाएँ") : t("Show answer", "जवाब देखें")}
          </button>
        </div>
      ))}
    </div>
  );
}
