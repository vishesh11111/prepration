"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import clsx from "clsx";
import { api, useApi } from "@/lib/client";
import { EN_LEVELS, EN_COURSE_MAP } from "@/content/englishCourse";
import type { CourseProgress } from "@/app/api/english-course/route";
import type { PlanState } from "@/app/api/english-course/plan/route";
import { DEFAULT_PLAN, LEVEL_HOURS, MINUTE_OPTIONS, schedule, type PlanConfig, type PlannedSession } from "@/lib/englishPlan";
import { Badge, Button, ErrorText, Loading, ProgressBar } from "@/components/ui";
import { ImportantNote, ListenButton } from "@/components/Speak";
import { useCourseLang } from "@/components/CourseSay";

type Lang = "hi" | "en";
type Tr = (en: string, hi: string) => string;
const todayIST = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const fmt = (d: string, lang: Lang, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-GB", { ...opts, timeZone: "UTC" });
const KIND_ICON: Record<string, string> = { new: "📖", speak: "🎙", quiz: "✅", review: "🔁", revise: "📚", mock: "📝", milestone: "🏁" };
const minutesText = (m: number, lang: Lang) => (m < 60 ? `${m} ${lang === "hi" ? "मिनट" : "min"}` : `${m / 60} ${lang === "hi" ? "घंटे" : m === 60 ? "hour" : "hours"}`);
const longDate = (d: string | undefined, lang: Lang) => (d ? fmt(d, lang, { day: "numeric", month: "short", year: "numeric" }) : "—");

export default function EnglishPlanPage() {
  const [lang, setLang] = useCourseLang();
  const L: Tr = (en, hi) => (lang === "hi" ? hi : en);
  const { data: plan, mutate, error } = useApi<PlanState>("/api/english-course/plan");
  const { data: progress } = useApi<CourseProgress>("/api/english-course");
  const [editing, setEditing] = useState(false);
  const today = todayIST();
  const completed = useMemo(() => new Set(Object.entries(progress ?? {}).filter(([, v]) => v.completed).map(([k]) => k)), [progress]);

  if (error) return <ErrorText error={error} />;
  if (!plan) return <Loading />;
  const cfg = plan.cfg;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Link href="/english/course" data-same-tab className="text-accent hover:underline">← {L("Hindi → English course", "हिंदी से अंग्रेज़ी कोर्स")}</Link>
        <div className="ml-auto flex items-center gap-1 rounded-lg border border-border p-0.5 text-xs">
          {(["hi", "en"] as const).map((x) => (
            <button key={x} type="button" onClick={() => setLang(x)} aria-pressed={lang === x} className={clsx("rounded-md px-2 py-0.5", lang === x ? "bg-accent text-accent-fg" : "hover:bg-panel-2")}>{x === "hi" ? "हिंदी" : "English"}</button>
          ))}
        </div>
      </div>
      <header>
        <h1 className="text-2xl font-semibold">📅 {L("My English study plan (basic → fluent)", "मेरा अंग्रेज़ी स्टडी प्लान (बेसिक → धाराप्रवाह)")}</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">{L(
          "A day-by-day plan through all 40 lessons, with practice days and, at the end of every level, revision, speaking/listening/writing tests and an interview simulation. Tick each day when it's done — a day you miss simply moves forward.",
          "सभी 40 पाठों का दिन-ब-दिन प्लान — अभ्यास के दिन, और हर लेवल के अंत में दोहराई, बोलने/सुनने/लिखने की परीक्षा और इंटरव्यू अभ्यास। हर दिन का काम पूरा होने पर टिक करें — जो दिन छूटे वो अपने-आप आगे खिसक जाता है।")}</p>
      </header>

      {!cfg || editing ? (
        <Setup initial={cfg ?? { ...DEFAULT_PLAN, start: today }} today={today} lang={lang} L={L} onCancel={cfg ? () => setEditing(false) : undefined} onSaved={async () => { setEditing(false); await mutate(); }} />
      ) : (
        <PlanView cfg={cfg} done={plan.done} today={today} completed={completed} lang={lang} L={L} onEdit={() => setEditing(true)} onChanged={() => mutate()} />
      )}

      <ImportantNote title={L("Honest note", "ईमानदार बात")}>
        <p className="text-sm">{L(
          `The plan uses typical practice hours per level (L1 ≈ ${LEVEL_HOURS.L1} h … L5 ≈ ${LEVEL_HOURS.L5} h). If you already know the basics, finish Level 1 quickly — completed lessons are ticked automatically. Fluency comes from speaking every day; real progress differs from person to person.`,
          `प्लान हर लेवल के आम अभ्यास घंटों पर आधारित है (L1 ≈ ${LEVEL_HOURS.L1} घंटे … L5 ≈ ${LEVEL_HOURS.L5} घंटे)। अगर आपको बेसिक पहले से आता है तो Level 1 जल्दी पूरा कीजिए — पूरे हुए पाठ अपने-आप टिक हो जाते हैं। Fluency रोज़ बोलने से आती है; असली रफ़्तार हर व्यक्ति की अलग होती है।`)}</p>
      </ImportantNote>
    </div>
  );
}

function Setup({ initial, today, lang, L, onSaved, onCancel }: { initial: PlanConfig; today: string; lang: Lang; L: Tr; onSaved: () => void; onCancel?: () => void }) {
  const [cfg, setCfg] = useState<PlanConfig>({ ...initial, start: initial.start || today });
  const [err, setErr] = useState<unknown>();
  const [busy, setBusy] = useState(false);
  const preview = useMemo(() => schedule(cfg, {}, cfg.start > today ? cfg.start : today), [cfg, today]);
  const save = async () => {
    setBusy(true); setErr(undefined);
    try { await api("/api/english-course/plan", { method: "PUT", body: cfg }); onSaved(); } catch (e) { setErr(e); } finally { setBusy(false); }
  };
  return (
    <section className="rounded-2xl border border-border bg-panel p-5">
      <h2 className="text-lg font-semibold">{L("Set up your plan", "अपना प्लान बनाइए")}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <label className="block text-sm">
          <span className="font-medium">{L("Start date", "शुरुआत की तारीख़")}</span>
          <input type="date" value={cfg.start} onChange={(e) => setCfg({ ...cfg, start: e.target.value || today })} className="mt-1 w-full rounded-md border border-border bg-bg px-2 py-1.5" />
        </label>
        <div className="text-sm">
          <span className="font-medium">{L("Study time per day", "रोज़ पढ़ाई का समय")}</span>
          <div className="mt-1 flex flex-wrap gap-1">
            {MINUTE_OPTIONS.map((m) => (
              <button key={m} type="button" onClick={() => setCfg({ ...cfg, minutes: m })} aria-pressed={cfg.minutes === m} className={clsx("rounded-md border px-2.5 py-1 text-xs", cfg.minutes === m ? "border-accent bg-accent text-accent-fg" : "border-border hover:bg-panel-2")}>{minutesText(m, lang)}</button>
            ))}
          </div>
        </div>
        <div className="text-sm">
          <span className="font-medium">{L("Study days per week", "हफ़्ते में पढ़ाई के दिन")}</span>
          <div className="mt-1 flex flex-wrap gap-1">
            {([5, 6, 7] as const).map((d) => (
              <button key={d} type="button" onClick={() => setCfg({ ...cfg, daysPerWeek: d })} aria-pressed={cfg.daysPerWeek === d} className={clsx("rounded-md border px-2.5 py-1 text-xs", cfg.daysPerWeek === d ? "border-accent bg-accent text-accent-fg" : "border-border hover:bg-panel-2")}>
                {d} {d === 5 ? L("(Mon–Fri)", "(सोम–शुक्र)") : d === 6 ? L("(Sun off)", "(रविवार छुट्टी)") : L("(every day)", "(रोज़)")}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-5 rounded-xl bg-panel-2 p-4">
        <div className="text-sm font-semibold">{L("With this plan you would finish…", "इस प्लान से आप पूरा करेंगे…")}</div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {EN_LEVELS.map((lv) => (
            <div key={lv.level} className="rounded-lg border border-border bg-panel p-2.5">
              <div className="text-xs text-muted">{lv.level} · {lv.cefr}</div>
              <div className="text-sm font-semibold">{longDate(preview.finish[lv.level], lang)}</div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">{L(`${preview.sessions.length} study days · about ${preview.totalHours} hours in total.`, `${preview.sessions.length} पढ़ाई के दिन · कुल लगभग ${preview.totalHours} घंटे।`)} {cfg.minutes < 60 && L("Tip: 60+ minutes a day makes progress much faster.", "सुझाव: रोज़ 60+ मिनट से प्रगति बहुत तेज़ होती है।")}</p>
      </div>
      <ErrorText error={err} />
      <div className="mt-4 flex gap-2">
        <Button onClick={save} disabled={busy}>{busy ? L("Saving…", "सेव हो रहा है…") : L("Save my plan", "मेरा प्लान सेव करें")}</Button>
        {onCancel && <Button variant="secondary" onClick={onCancel}>{L("Cancel", "रद्द करें")}</Button>}
      </div>
    </section>
  );
}

function PlanView({ cfg, done, today, completed, lang, L, onEdit, onChanged }: {
  cfg: PlanConfig; done: Record<string, string>; today: string; completed: Set<string>; lang: Lang; L: Tr; onEdit: () => void; onChanged: () => unknown;
}) {
  const s = useMemo(() => schedule(cfg, done, today, completed), [cfg, done, today, completed]);
  const [weeks, setWeeks] = useState(4);
  const [showDone, setShowDone] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const tick = async (id: string, value: boolean) => {
    setBusy(id);
    try { await api("/api/english-course/plan", { body: { sessionId: id, done: value, date: today } }); await onChanged(); } finally { setBusy(null); }
  };
  const upcoming = s.sessions.filter((x) => !x.done);
  const doneList = s.sessions.filter((x) => x.done);
  const next = upcoming[0] ?? null;
  const limit = new Date(`${today}T00:00:00Z`);
  limit.setUTCDate(limit.getUTCDate() + weeks * 7);
  const limitDate = limit.toISOString().slice(0, 10);
  const shown = upcoming.filter((x) => x.date! < limitDate);
  const byWeek = new Map<string, PlannedSession[]>();
  for (const x of shown) {
    const d = new Date(`${x.date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    const k = d.toISOString().slice(0, 10);
    byWeek.set(k, [...(byWeek.get(k) ?? []), x]);
  }
  const pct = Math.round((s.doneCount / s.sessions.length) * 100);
  const currentLevel = next?.level ?? "L5";

  return (
    <>
      <section className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="rounded-xl border border-border bg-panel p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>{L("Plan progress", "प्लान की प्रगति")}: <strong>{s.doneCount}</strong> / {s.sessions.length} {L("days", "दिन")} ({pct}%)</span>
            <span className="text-xs text-muted">{minutesText(cfg.minutes, lang)} × {cfg.daysPerWeek} {L("days/week", "दिन/हफ़्ता")} · {L("now", "अभी")}: <Badge tone="accent">{currentLevel}</Badge></span>
          </div>
          <div className="mt-2"><ProgressBar value={pct} tone="ok" /></div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {EN_LEVELS.map((lv) => (
              <div key={lv.level} className={clsx("rounded-lg border p-2", lv.level === currentLevel ? "border-accent/50 bg-accent/5" : "border-border")}>
                <div className="text-[11px] text-muted">{lv.level} · {lv.cefr} {L("finishes", "पूरा")}</div>
                <div className="text-sm font-semibold">{s.finish[lv.level] ? longDate(s.finish[lv.level], lang) : `✓ ${L("done", "पूरा")}`}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <Button variant="secondary" size="sm" onClick={onEdit}>⚙ {L("Change plan", "प्लान बदलें")}</Button>
          <Link href="/english/course" data-same-tab className="rounded-md border border-border px-3 py-1.5 text-center text-sm hover:bg-panel-2">{L("All lessons", "सभी पाठ")}</Link>
        </div>
      </section>

      {s.behind > 0 && (
        <div className="rounded-xl border border-warn/40 bg-warn/10 p-3 text-sm" role="status">
          ⏩ {L(`${s.behind} planned day(s) were not ticked, so the plan moved forward — it continues from today and the finish dates were updated. No stress: just do today's session.`,
            `${s.behind} दिन का काम टिक नहीं हुआ, इसलिए प्लान आगे खिसक गया — अब आज से चलेगा और पूरा होने की तारीख़ें बदल गई हैं। चिंता नहीं: बस आज का काम कीजिए।`)}
        </div>
      )}

      {next ? <TodayCard session={next} isToday={next.date === today} doneToday={s.doneToday} lang={lang} L={L} busy={busy === next.id} onDone={() => tick(next.id, true)} />
        : <div className="rounded-xl border border-ok/40 bg-ok/10 p-4 text-sm">🎉 {L("Every session of the plan is done. Keep speaking English every day!", "प्लान का हर दिन पूरा! रोज़ अंग्रेज़ी बोलते रहिए!")}</div>}

      <section className="rounded-xl border border-border bg-panel p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold">{L("Coming up", "आगे का प्लान")}</h2>
          <span className="text-xs text-muted">{upcoming.length} {L("days left", "दिन बाक़ी")}</span>
        </div>
        <div className="space-y-4">
          {[...byWeek.entries()].map(([wk, list]) => (
            <div key={wk}>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">{L("Week of", "हफ़्ता")} {fmt(wk, lang, { day: "numeric", month: "short" })}</div>
              <ul className="divide-y divide-border rounded-lg border border-border">
                {list.map((x) => <Row key={x.id} x={x} lang={lang} L={L} busy={busy === x.id} onToggle={(v) => tick(x.id, v)} />)}
              </ul>
            </div>
          ))}
        </div>
        {shown.length < upcoming.length && (
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setWeeks(weeks + 4)}>{L("Show 4 more weeks", "4 हफ़्ते और दिखाएँ")}</Button>
            <Button size="sm" variant="ghost" onClick={() => setWeeks(1000)}>{L("Show the whole plan", "पूरा प्लान दिखाएँ")}</Button>
          </div>
        )}
      </section>

      {doneList.length > 0 && (
        <section className="rounded-xl border border-border bg-panel p-4">
          <button type="button" className="text-sm font-semibold" onClick={() => setShowDone(!showDone)} aria-expanded={showDone}>{showDone ? "▾" : "▸"} {L("Completed", "पूरे हुए")} ({doneList.length})</button>
          {showDone && <ul className="mt-2 divide-y divide-border rounded-lg border border-border">{doneList.map((x) => <Row key={x.id} x={x} lang={lang} L={L} busy={busy === x.id} onToggle={(v) => tick(x.id, v)} />)}</ul>}
        </section>
      )}
    </>
  );
}

function TodayCard({ session, isToday, doneToday, lang, L, busy, onDone }: { session: PlannedSession; isToday: boolean; doneToday: boolean; lang: Lang; L: Tr; busy: boolean; onDone: () => void }) {
  const total = session.blocks.reduce((a, b) => a + b.minutes, 0);
  const speech = lang === "hi"
    ? `आज की अंग्रेज़ी पढ़ाई: ${session.title.hi}. ${session.blocks.map((b, i) => `${i + 1}. ${b.hi}, ${b.minutes} मिनट`).join(". ")}`
    : `Today's English study: ${session.title.en}. ${session.blocks.map((b, i) => `${i + 1}. ${b.en}, ${b.minutes} minutes`).join(". ")}`;
  const lesson = session.lessonId ? EN_COURSE_MAP.get(session.lessonId) : undefined;
  return (
    <section className="rounded-2xl border-2 border-accent/40 bg-panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-wide text-accent">{isToday ? L("Today", "आज") : `${L("Next study day", "अगला पढ़ाई का दिन")} · ${fmt(session.date!, lang)}`}</div>
          <h2 className="mt-1 text-lg font-semibold">{KIND_ICON[session.kind]} {lang === "hi" ? session.title.hi : session.title.en}</h2>
          <div className="mt-1 flex flex-wrap gap-1.5 text-xs"><Badge tone="accent">{session.level}</Badge><Badge>{minutesText(total, lang)}</Badge>{lesson && lang === "hi" && <span className="italic text-muted">{lesson.title.en}</span>}</div>
        </div>
        <ListenButton getText={() => speech} label={L("Listen to the plan", "प्लान सुनें")} labelHi={L("Listen to the plan", "प्लान सुनें")} variant="solid" />
      </div>
      {!isToday && <p className="mt-2 text-sm text-muted">{doneToday
        ? L("🎉 Today's session is done. This is the next one — you can start it early if you still have energy.", "🎉 आज का काम पूरा हो गया। यह अगला काम है — ऊर्जा बची हो तो अभी भी शुरू कर सकते हैं।")
        : L("Today is a rest day — you can still do this session early if you like.", "आज छुट्टी का दिन है — चाहें तो यह काम पहले भी कर सकते हैं।")}</p>}
      <ol className="mt-4 space-y-2">
        {session.blocks.map((b, i) => (
          <li key={b.key} className="flex items-start gap-3 rounded-lg border border-border bg-bg p-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-semibold text-accent">{i + 1}</span>
            <div className="min-w-0 flex-1 text-sm">{lang === "hi" ? b.hi : b.en}</div>
            <span className="shrink-0 text-xs text-muted">{b.minutes} {L("min", "मिनट")}</span>
            {b.href && <Link href={b.href} className="shrink-0 rounded-md border border-accent/40 bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent hover:bg-accent/20">{L("Open", "खोलें")} →</Link>}
          </li>
        ))}
      </ol>
      <Button className="mt-4" onClick={onDone} disabled={busy}>✓ {isToday ? L("Today's session is done", "आज का काम पूरा हुआ") : L("Mark this session done", "यह काम पूरा मार्क करें")}</Button>
    </section>
  );
}

function Row({ x, lang, L, busy, onToggle }: { x: PlannedSession; lang: Lang; L: Tr; busy: boolean; onToggle: (v: boolean) => void }) {
  const milestone = x.kind === "mock" || x.kind === "milestone" || x.kind === "revise";
  return (
    <li className={clsx("flex items-center gap-3 px-3 py-2 text-sm", x.isToday && "bg-accent/5", x.kind === "milestone" && "bg-ok/5")}>
      <input type="checkbox" checked={x.done} disabled={busy || x.auto} onChange={(e) => onToggle(e.target.checked)} aria-label={`${L("Done", "पूरा")}: ${lang === "hi" ? x.title.hi : x.title.en}`} className="h-4 w-4 shrink-0" />
      <span className="w-24 shrink-0 text-xs text-muted">{x.date ? fmt(x.date, lang) : x.auto ? L("via lesson", "पाठ से") : ""}{x.isToday && <strong className="ml-1 text-accent">• {L("today", "आज")}</strong>}</span>
      <span className={clsx("min-w-0 flex-1", x.done && "text-muted line-through", milestone && "font-medium")}>{KIND_ICON[x.kind]} {lang === "hi" ? x.title.hi : x.title.en}</span>
      <Badge>{x.level}</Badge>
    </li>
  );
}
