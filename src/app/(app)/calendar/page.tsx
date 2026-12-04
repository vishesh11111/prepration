"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { api, useApi } from "@/lib/client";
import { GovtCalProvider, GovtCellLine, GovtDaySection, GovtListLine } from "@/components/govt/CalendarLayer";
import { Badge, Button, ErrorText, Loading, ProgressBar, minutesLabel } from "@/components/ui";
import { QuizRunner } from "@/components/QuizRunner";
import { prettyDate, parseDate } from "@/lib/schedule/dates";
import type { CalendarDayOut, CalendarTopic } from "@/app/api/calendar/route";
import { ImportantNote, ListenButton } from "@/components/Speak";
import { usePrefs, useT } from "@/components/Prefs";
import { calendarDaySpeech } from "@/lib/daySpeech";
import { openRouteLinksInNewTab } from "@/components/newTab";

type CalendarResp = {
  month: string; today: string; restDay: number; defaultMinutes: number; programStart: string; programmeEnd: string; lastPlanned: string; behind: number;
  summary: { studyDays: number; topicsPlanned: number; topicsDone: number; revisionRounds: number; missedTopics: number; carriedIntoToday: number };
  days: CalendarDayOut[];
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const STAGE_LABEL: Record<string, string> = { learn: "learn", fasttrack: "fast-track", practice: "practice", assignment: "assignment", milestone: "project" };
const HOURS = [0, 240, 270, 300, 330, 360];
const fmtH = (m: number) => (m <= 0 ? "off" : `${Math.floor(m / 60)}${m % 60 ? "½" : ""}h`);
const shortDate = (d: string) => parseDate(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const longDate = (d: string) => parseDate(d).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const monthTitle = (ym: string) => parseDate(`${ym}-01`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1 + delta, 1)).toISOString().slice(0, 7);
}

type DayState = "done" | "partial" | "missed" | "notick" | "today" | "upcoming" | "rest" | "inactive";
function dayState(d: CalendarDayOut): DayState {
  if (d.status === "before" || d.status === "after") return "inactive";
  if (d.status === "rest" || d.status === "off") return "rest";
  if (d.status === "today") return "today";
  if (d.status === "future") return "upcoming";
  if (!d.planned.length) return d.pastDone.length ? "done" : "notick";
  if (d.planned.some((t) => t.status === "moved")) return d.planned.every((t) => t.status === "moved") ? "missed" : "partial";
  return d.planned.every((t) => t.status === "done") ? "done" : "partial";
}
const STATE_STYLE: Record<DayState, { cell: string; dot: string; label: string; hi: string }> = {
  done: { cell: "bg-ok/10 border-ok/30", dot: "bg-ok", label: "Completed", hi: "पूरा हुआ" },
  partial: { cell: "bg-warn/10 border-warn/30", dot: "bg-warn", label: "Partly done — rest moved forward", hi: "आधा पूरा — बाकी आगे गया" },
  missed: { cell: "bg-bad/10 border-bad/30", dot: "bg-bad", label: "Missed — moved to next day", hi: "छूटा — अगले दिन गया" },
  notick: { cell: "bg-bad/5 border-bad/20", dot: "bg-bad/60", label: "Nothing ticked", hi: "कुछ टिक नहीं हुआ" },
  today: { cell: "bg-accent/10 border-accent", dot: "bg-accent", label: "Today", hi: "आज" },
  upcoming: { cell: "bg-panel border-border", dot: "bg-muted/40", label: "Upcoming", hi: "आने वाला" },
  rest: { cell: "bg-panel-2 border-border", dot: "bg-transparent", label: "Rest / day off", hi: "छुट्टी" },
  inactive: { cell: "bg-bg border-transparent opacity-50", dot: "bg-transparent", label: "", hi: "" },
};
const stateLabel = (st: DayState, t: (en: string, hi: string) => string) => t(STATE_STYLE[st].label, STATE_STYLE[st].hi);

/** true when the page column (not the whole screen) is wide enough for the 7-column month grid.
 *  Uses the real width of <main>, so it also adapts when the Ask AI panel is docked beside the page. */
function useIsDesktop() {
  const [desktop, setDesktop] = useState(true);
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;
    const update = () => setDesktop(main.clientWidth >= 720);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(main);
    return () => ro.disconnect();
  }, []);
  return desktop;
}

export default function CalendarPage() {
  const isDesktop = useIsDesktop();
  const [ym, setYm] = useState<string | null>(null);
  const { data, error, mutate, isLoading } = useApi<CalendarResp>(`/api/calendar${ym ? `?ym=${ym}` : ""}`);
  const [openDate, setOpenDate] = useState<string | null>(null);
  const t = useT();
  const { prefs } = usePrefs();
  useEffect(() => { if (data && !ym) setYm(data.month); }, [data, ym]);

  const navigable = useMemo(() => (data?.days ?? []).filter((d) => d.status !== "before" && d.status !== "after"), [data]);
  const openIndex = navigable.findIndex((d) => d.date === openDate);
  const close = useCallback(() => setOpenDate(null), []);
  const navigate = useCallback((dir: -1 | 1) => { const n = navigable[openIndex + dir]; if (n) setOpenDate(n.date); }, [navigable, openIndex]);

  if (error) return <ErrorText error={error} />;
  if (!data) return <Loading />;
  const todayDay = data.days.find((d) => d.status === "today");
  const todayDone = todayDay ? todayDay.topics.filter((t) => t.done).length : 0;
  const pct = data.summary.topicsPlanned ? Math.round((data.summary.topicsDone / data.summary.topicsPlanned) * 100) : 0;
  const canPrev = data.month > data.programStart.slice(0, 7);
  const canNext = data.month < data.lastPlanned.slice(0, 7);
  const openDay = openIndex >= 0 ? navigable[openIndex]! : null;

  return (
    <GovtCalProvider>
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("Study calendar", "पढ़ाई कैलेंडर")}</h1>
          <p className="text-sm text-muted">{t("Your day-by-day plan. Click any date to see everything for that day.", "आपका रोज़ का प्लान। किसी भी तारीख पर क्लिक करें और उस दिन की पूरी जानकारी देखें।")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" disabled={!canPrev || isLoading} onClick={() => setYm(shiftMonth(data.month, -1))} aria-label="Previous month">←</Button>
          <div className="min-w-32 text-center text-base font-semibold sm:min-w-40">{monthTitle(data.month)}</div>
          <Button variant="secondary" size="sm" disabled={!canNext || isLoading} onClick={() => setYm(shiftMonth(data.month, 1))} aria-label="Next month">→</Button>
          {todayDay && <ListenButton label="Listen: today" labelHi="आज का टॉपिक सुनें" getText={() => calendarDaySpeech(todayDay, prefs.lang, data.today)} />}
          <Button size="sm" onClick={() => { setYm(data.today.slice(0, 7)); setOpenDate(data.today); }}>{t("Open today", "आज खोलें")}</Button>
        </div>
      </div>

      <ol className="mb-4 grid gap-2 sm:grid-cols-3">
        {[
          ["1", t("Open a date", "तारीख खोलें"), t("Click any day to see its topics, English drill, revision, quiz and questions.", "किसी भी दिन पर क्लिक करें — टॉपिक, इंग्लिश अभ्यास, रिवीज़न, क्विज़ और सवाल देखें।")],
          ["2", t("Learn & tick ✓", "पढ़ें और टिक ✓ करें"), t("Tick each topic once you have learned it. A fully ticked day turns green.", "टॉपिक सीखने के बाद टिक लगाइए। पूरा टिक हुआ दिन हरा हो जाता है।")],
          ["3", t("Not ticked? It moves", "टिक नहीं? आगे जाएगा"), t("Anything not ticked on its day moves to the next day, and the rest of the plan shifts forward one step.", "जो उस दिन टिक नहीं हुआ, वो अगले दिन चला जाता है और बाकी प्लान एक कदम आगे खिसक जाता है।")],
        ].map(([n, title, d]) => (
          <li key={n} className="flex gap-3 rounded-lg border border-border bg-panel p-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-fg">{n}</span>
            <span><span className="block text-sm font-semibold">{title}</span><span className="block text-xs text-muted">{d}</span></span>
          </li>
        ))}
      </ol>

      <div className="mb-3 grid grid-cols-2 gap-2 @3xl:grid-cols-4">
        <StatBox label={t("Topics this month", "इस महीने के टॉपिक")} value={`${data.summary.topicsDone} / ${data.summary.topicsPlanned}`} hint={t(`${pct}% done`, `${pct}% पूरा`)} bar={pct} />
        <StatBox label={t("Today", "आज")} value={todayDay ? t(`${todayDone} / ${todayDay.topics.length} ticked`, `${todayDone} / ${todayDay.topics.length} टिक`) : t("No study today", "आज पढ़ाई नहीं")} hint={data.summary.carriedIntoToday ? t(`${data.summary.carriedIntoToday} topic(s) moved in from earlier days`, `${data.summary.carriedIntoToday} टॉपिक पिछले दिनों से आए`) : t("nothing carried over", "कुछ भी पीछे से नहीं आया")} tone={data.summary.carriedIntoToday ? "warn" : undefined} />
        <StatBox label={t("Missed & moved (this month)", "छूटे और आगे गए (इस महीने)")} value={String(data.summary.missedTopics)} hint={t("topics carried to later days", "टॉपिक बाद के दिनों में गए")} tone={data.summary.missedTopics ? "bad" : undefined} />
        <StatBox label={t("Behind original plan", "प्लान से पीछे")} value={data.behind ? minutesLabel(data.behind) : t("On track", "सही समय पर")} hint={t(`${data.summary.revisionRounds} revision rounds this month`, `इस महीने ${data.summary.revisionRounds} रिवीज़न राउंड`)} />
      </div>

      <Legend />

      {isDesktop ? <MonthGrid data={data} onOpen={setOpenDate} /> : <MonthList data={data} onOpen={setOpenDate} />}

      {openDay && (
        <DayModal day={openDay} data={data} onClose={close} onChanged={() => mutate()} onNavigate={navigate}
          hasPrev={openIndex > 0} hasNext={openIndex < navigable.length - 1} />
      )}
    </div>
    </GovtCalProvider>
  );
}

function StatBox({ label, value, hint, bar, tone }: { label: string; value: string; hint: string; bar?: number; tone?: "warn" | "bad" }) {
  return (
    <div className={clsx("rounded-lg border bg-panel p-3", tone === "bad" ? "border-bad/40" : tone === "warn" ? "border-warn/40" : "border-border")}>
      <div className="text-xs text-muted">{label}</div>
      <div className={clsx("mt-0.5 text-lg font-semibold tabular-nums", tone === "bad" && "text-bad", tone === "warn" && "text-warn")}>{value}</div>
      <div className="text-[11px] text-muted">{hint}</div>
      {bar !== undefined && <div className="mt-1.5"><ProgressBar value={bar} tone="ok" /></div>}
    </div>
  );
}

function Legend() {
  const t = useT();
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
      {(["done", "partial", "missed", "today", "upcoming"] as DayState[]).map((s) => (
        <span key={s} className="flex items-center gap-1.5"><span className={clsx("h-3 w-3 rounded-sm border", STATE_STYLE[s].cell)} />{stateLabel(s, t)}</span>
      ))}
      <span className="flex items-center gap-1"><Badge tone="accent">R1</Badge>/<Badge tone="accent">R2</Badge> {t("revision", "रिवीज़न")}</span>
      <span className="flex items-center gap-1"><Badge tone="warn">Test</Badge> {t("assessment", "टेस्ट")}</span>
      <span className="flex items-center gap-1"><Badge tone="ok">EN</Badge> {t("English drill", "इंग्लिश अभ्यास")}</span>
      <span className="flex items-center gap-1"><span className="rounded bg-violet-500/15 px-1 text-[10px] text-violet-700 ring-1 ring-violet-500/30 dark:text-violet-300">🏛</span> {t("govt exam prep", "सरकारी परीक्षा तैयारी")}</span>
      <span className="flex items-center gap-1"><span className="font-semibold text-warn">↪</span> {t("moved in from an earlier day", "पिछले दिन से आया")}</span>
    </div>
  );
}

type Line = { text: string; kind: "done" | "moved-in" | "missed" | "late" | "normal" };
function cellLines(d: CalendarDayOut): Line[] {
  if (d.status === "past") return d.planned.map((t) => ({ text: t.title, kind: t.status === "done" ? "done" : t.status === "late" ? "late" : "missed" }));
  return d.topics.map((t) => ({ text: t.title, kind: t.done ? "done" : t.movedFrom ? "moved-in" : "normal" }));
}
const LINE_ICON: Record<Line["kind"], string> = { done: "✓ ", missed: "✗ ", "moved-in": "↪ ", late: "◔ ", normal: "• " };
function counts(d: CalendarDayOut) {
  return d.status === "past"
    ? { total: d.planned.length, done: d.planned.filter((t) => t.status !== "moved").length }
    : { total: d.topics.length, done: d.topics.filter((t) => t.done).length };
}

function MonthGrid({ data, onOpen }: { data: CalendarResp; onOpen: (d: string) => void }) {
  const offset = (parseDate(`${data.month}-01`).getUTCDay() + 6) % 7;
  const cells: (CalendarDayOut | null)[] = [...Array.from({ length: offset }, () => null), ...data.days];
  while (cells.length % 7) cells.push(null);
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-panel shadow-sm">
      <div className="grid grid-cols-7 border-b border-border bg-panel-2 text-xs font-semibold uppercase tracking-wide text-muted">
        {WEEKDAYS.map((w) => <div key={w} className="px-3 py-2">{w}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-px bg-border">
        {cells.map((c, i) => c ? <Cell key={c.date} d={c} today={data.today} onOpen={onOpen} /> : <div key={`e${i}`} className="min-h-36 bg-bg" />)}
      </div>
    </div>
  );
}

function Cell({ d, today, onOpen }: { d: CalendarDayOut; today: string; onOpen: (d: string) => void }) {
  const t = useT();
  const st = dayState(d);
  const lines = cellLines(d);
  const { total, done } = counts(d);
  const test = !!d.dayType && d.dayType !== "regular";
  const clickable = st !== "inactive";
  return (
    <button
      type="button"
      disabled={!clickable}
      onClick={() => onOpen(d.date)}
      aria-label={`${prettyDate(d.date)}: ${STATE_STYLE[st].label || "outside programme"}${total ? `, ${done} of ${total} topics done` : ""}`}
      title={stateLabel(st, t)}
      className={clsx("relative flex min-h-36 min-w-0 flex-col p-2 text-left transition", STATE_STYLE[st].cell,
        clickable && "cursor-pointer hover:z-10 hover:shadow-md hover:ring-2 hover:ring-accent/50", d.date === today && "ring-2 ring-inset ring-accent")}
    >
      <div className="flex items-center justify-between gap-1">
        <span className={clsx("flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold", d.date === today && "bg-accent text-accent-fg")}>{Number(d.date.slice(8))}</span>
        <span className="flex items-center gap-1 truncate text-[10px] text-muted">
          {d.dayNumber ? `Day ${d.dayNumber}` : ""}{d.availability > 0 && (st === "today" || st === "upcoming") ? ` · ${fmtH(d.availability)}` : ""}
          <span className={clsx("ml-1 h-2 w-2 shrink-0 rounded-full", STATE_STYLE[st].dot)} />
        </span>
      </div>
      <div className="mt-1 min-w-0 flex-1 space-y-0.5">
        {st === "rest" && <div className="text-xs text-muted">{d.status === "rest" ? t("Rest day", "छुट्टी") : t("Day off", "छुट्टी")}</div>}
        {st === "notick" && <div className="text-xs text-bad">{t("Nothing ticked", "कुछ टिक नहीं हुआ")}</div>}
        {lines.slice(0, 4).map((l, i) => (
          <div key={i} className={clsx("truncate text-xs leading-snug",
            l.kind === "done" && "text-ok line-through decoration-ok/60",
            l.kind === "missed" && "text-bad",
            (l.kind === "moved-in" || l.kind === "late") && "font-medium text-warn")}>
            {LINE_ICON[l.kind]}{l.text}
          </div>
        ))}
        {lines.length > 4 && <div className="text-[10px] text-muted">+{lines.length - 4} more</div>}
        <GovtCellLine date={d.date} />
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-0.5">
        {d.revisions.some((r) => r.round === 1) && <Badge tone="accent" className="px-1 py-0 text-[9px]">R1</Badge>}
        {d.revisions.some((r) => r.round === 2) && <Badge tone="accent" className="px-1 py-0 text-[9px]">R2</Badge>}
        {test && <Badge tone="warn" className="px-1 py-0 text-[9px]">Test</Badge>}
        {d.english.length > 0 && <Badge tone="ok" className="px-1 py-0 text-[9px]">EN</Badge>}
        {total > 0 && <span className={clsx("ml-auto text-[10px] font-medium tabular-nums", done === total ? "text-ok" : "text-muted")}>{done}/{total}</span>}
      </div>
    </button>
  );
}

function MonthList({ data, onOpen }: { data: CalendarResp; onOpen: (d: string) => void }) {
  return (
    <ul className="space-y-2">
      {data.days.filter((d) => d.status !== "before" && d.status !== "after").map((d) => {
        const st = dayState(d);
        const { total, done } = counts(d);
        return (
          <li key={d.date}>
            <button onClick={() => onOpen(d.date)} className={clsx("w-full rounded-lg border p-3 text-left", STATE_STYLE[st].cell, d.date === data.today && "ring-2 ring-accent")}
              aria-label={`${prettyDate(d.date)}: ${STATE_STYLE[st].label}`}>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className={clsx("h-2.5 w-2.5 rounded-full", STATE_STYLE[st].dot)} />
                <span className="font-semibold">{prettyDate(d.date)}</span>
                {d.date === data.today && <Badge tone="accent">Today</Badge>}
                {d.revisions.some((r) => r.round === 1) && <Badge tone="accent">R1</Badge>}
                {d.revisions.some((r) => r.round === 2) && <Badge tone="accent">R2</Badge>}
                {total > 0 && <span className="ml-auto text-xs font-medium">{done}/{total} ✓</span>}
              </div>
              <div className="mt-1 text-xs text-muted">
                {st === "rest" ? (d.status === "rest" ? "Rest day" : "Day off") : cellLines(d).map((l) => `${LINE_ICON[l.kind]}${l.text}`).join("   ") || (st === "notick" ? "Nothing ticked" : "Revision / assessment day")}
              </div>
              <GovtListLine date={d.date} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------ popup */

function DayModal({ day, data, onClose, onChanged, onNavigate, hasPrev, hasNext }: {
  day: CalendarDayOut; data: CalendarResp; onClose: () => void; onChanged: () => unknown;
  onNavigate: (dir: -1 | 1) => void; hasPrev: boolean; hasNext: boolean;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { document.body.style.overflow = prev; };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (e.key === "Escape") onClose();
      else if (!typing && e.key === "ArrowLeft" && hasPrev) onNavigate(-1);
      else if (!typing && e.key === "ArrowRight" && hasNext) onNavigate(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onNavigate, hasPrev, hasNext]);

  const st = dayState(day);
  const t = useT();
  const { prefs } = usePrefs();
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 backdrop-blur-sm sm:p-6" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="day-modal-title" onClickCapture={openRouteLinksInNewTab} className="relative min-h-full w-full max-w-5xl bg-bg shadow-2xl sm:min-h-0 sm:overflow-hidden sm:rounded-2xl sm:border sm:border-border">
        <div className="sticky top-0 z-10 border-b border-border bg-panel px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="day-modal-title" className="text-xl font-semibold">{longDate(day.date)}</h2>
                <span className={clsx("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", STATE_STYLE[st].cell)}>
                  <span className={clsx("h-2 w-2 rounded-full", STATE_STYLE[st].dot)} />{stateLabel(st, t)}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                {day.dayNumber && <Badge>Day {day.dayNumber}</Badge>}
                {day.week && <Badge>Week {day.week}</Badge>}
                {day.phase && <Badge tone={day.phase === "language" ? "ok" : "info"}>{day.phase === "language" ? "English phase" : "Technical phase"}</Badge>}
                {day.minutes.mandatory > 0 && <Badge tone="accent">{minutesLabel(day.minutes.mandatory)} core{day.minutes.optional ? ` + ${minutesLabel(day.minutes.optional)} extra` : ""}</Badge>}
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <ListenButton variant="solid" label="Listen" labelHi="सुनें" getText={() => calendarDaySpeech(day, prefs.lang, data.today)} />
              <Button size="sm" variant="secondary" disabled={!hasPrev} onClick={() => onNavigate(-1)} aria-label="Previous day">←</Button>
              <Button size="sm" variant="secondary" disabled={!hasNext} onClick={() => onNavigate(1)} aria-label="Next day">→</Button>
              <button ref={closeRef} onClick={onClose} aria-label="Close" className="ml-1 flex h-8 w-8 items-center justify-center rounded-md text-lg hover:bg-panel-2">✕</button>
            </div>
          </div>
        </div>
        <div className="p-5">
          <GovtDaySection date={day.date} />
          <DayDetails key={day.date} day={day} data={data} onChanged={onChanged} />
        </div>
      </div>
    </div>
  );
}

function Section({ title, right, children, tone }: { title: string; right?: React.ReactNode; children: React.ReactNode; tone?: "ok" | "accent" | "warn" | "bad" }) {
  return (
    <section className={clsx("rounded-xl border bg-panel p-4",
      tone === "ok" ? "border-ok/30" : tone === "accent" ? "border-accent/30" : tone === "warn" ? "border-warn/40" : tone === "bad" ? "border-bad/40" : "border-border")}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</h3>
        {right}
      </div>
      {children}
    </section>
  );
}

function DayDetails({ day, data, onChanged }: { day: CalendarDayOut; data: CalendarResp; onChanged: () => unknown }) {
  const [optimistic, setOptimistic] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [quizRun, setQuizRun] = useState(0);
  const isToday = day.status === "today";
  const isFuture = day.status === "future";
  const isDone = useCallback((t: CalendarTopic) => optimistic[t.topicId] ?? t.done, [optimistic]);
  const doneCount = day.topics.filter(isDone).length;
  const titleById = useMemo(() => new Map(Object.entries(day.topicTitles)), [day.topicTitles]);
  const editableHours = day.date >= data.today;
  const t = useT();
  const tr = t; // alias for use inside .map((t) => …) where t is a topic

  async function run(key: string, fn: () => Promise<unknown>) {
    setBusy(key); setErr(null);
    try { await fn(); await onChanged(); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } finally { setBusy(null); }
  }
  async function toggle(t: CalendarTopic, value: boolean) {
    setOptimistic((o) => ({ ...o, [t.topicId]: value }));
    await run(t.topicId, async () => {
      if (isToday) { for (const key of t.taskKeys) await api("/api/tasks", { body: { date: day.date, taskKey: key, done: value } }); }
      else await api("/api/tasks/early", { body: { topicId: t.topicId, date: day.date, done: value } });
    });
    setOptimistic((o) => { const next = { ...o }; delete next[t.topicId]; return next; });
  }
  const tickTask = (taskKey: string, value: boolean) => run(taskKey, () => api("/api/tasks", { body: { date: day.date, taskKey, done: value } }));
  const setHours = (minutes: number | null) => run("hours", () => minutes === null
    ? api(`/api/availability?date=${day.date}`, { method: "DELETE" })
    : api("/api/availability", { method: "PUT", body: { date: day.date, minutes, note: "set in calendar" } }));

  const hoursPicker = editableHours && (
    <Section title={t("Your study hours for this day", "इस दिन के पढ़ाई के घंटे")}>
      <div className="flex flex-wrap gap-1.5">
        {HOURS.map((m) => (
          <button key={m} disabled={busy === "hours"} onClick={() => setHours(m)}
            className={clsx("rounded-md border px-3 py-1 text-sm", day.availability === m ? "border-accent bg-accent text-accent-fg" : "border-border bg-panel hover:bg-panel-2")}>
            {m === 0 ? t("Day off", "छुट्टी") : fmtH(m)}
          </button>
        ))}
      </div>
      {day.availabilityOverride && <button className="mt-2 text-xs text-accent underline" disabled={busy === "hours"} onClick={() => setHours(null)}>Reset to default ({fmtH(data.defaultMinutes)})</button>}
      <p className="mt-2 text-xs text-muted">{t("4 h is the core plan. Extra time (up to 6 h) adds optional sections, starting with extra English speaking. “Day off” moves this day's work to the next day.", "4 घंटे ज़रूरी प्लान है। ज़्यादा समय (6 घंटे तक) देने पर optional सेक्शन जुड़ते हैं — पहले extra इंग्लिश बोलना। “छुट्टी” चुनने पर इस दिन का काम अगले दिन चला जाता है।")}</p>
    </Section>
  );

  if (day.status === "rest" || day.status === "off") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted">{day.status === "rest" ? "Rest day: nothing is scheduled." : "Marked as a day off. This day's work was moved to the next study day."}</p>
        {hoursPicker}
        {err && <p className="text-sm text-bad">{err}</p>}
      </div>
    );
  }

  /* ---------------- past study day: what was planned and what happened */
  if (day.status === "past") {
    const moved = day.planned.filter((t) => t.status === "moved");
    return (
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-[minmax(0,1fr)_320px]">
        <Section title={t(`Planned topics (${day.planned.length})`, `तय टॉपिक (${day.planned.length})`)} tone={moved.length ? "bad" : "ok"}>
          {day.planned.length ? (
            <ul className="space-y-2">
              {day.planned.map((t) => (
                <li key={t.topicId} className={clsx("flex flex-wrap items-center gap-2 rounded-lg border p-3",
                  t.status === "done" ? "border-ok/40 bg-ok/5" : t.status === "late" ? "border-warn/40 bg-warn/5" : "border-bad/40 bg-bad/5")}>
                  <span className={clsx("flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white", t.status === "done" ? "bg-ok" : t.status === "late" ? "bg-warn" : "bg-bad")}>
                    {t.status === "done" ? "✓" : t.status === "late" ? "◔" : "↪"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{t.title}</span>
                    <span className="block text-xs text-muted">{minutesLabel(t.minutes)}</span>
                  </span>
                  {t.status === "done" && <Badge tone="ok">{tr("Done on this day", "इसी दिन पूरा")}</Badge>}
                  {t.status === "late" && <Badge tone="warn">{tr("Done later", "बाद में पूरा")}{t.when ? ` · ${shortDate(t.when)}` : ""}</Badge>}
                  {t.status === "moved" && <Badge tone="bad">{tr("Not ticked → moved to", "टिक नहीं → आगे गया:")} {t.when ? shortDate(t.when) : tr("the next day", "अगला दिन")}</Badge>}
                  <Link className="text-xs text-accent underline" href={`/lessons/${t.topicId}`}>Lesson</Link>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted">No new topics were planned (revision or assessment day).</p>}
          {moved.length > 0 && <ImportantNote className="mt-3" title={t("Why did these move?", "ये आगे क्यों गए?")}>{t(`These topics were not ticked on this day, so they moved forward automatically and the rest of your plan shifted with them. You will find them on the date shown, marked “↪ moved from ${shortDate(day.date)}”.`, `इन टॉपिक पर इस दिन टिक नहीं लगा, इसलिए ये अपने-आप आगे चले गए और बाकी प्लान भी आगे खिसक गया। ये दिखाई गई तारीख पर “↪ moved from ${shortDate(day.date)}” के साथ मिलेंगे।`)}</ImportantNote>}
        </Section>
        <div className="space-y-4">
          <Section title={t("Work recorded this day", "इस दिन किया गया काम")}>
            {day.pastDone.length ? (
              <ul className="space-y-1 text-sm">{day.pastDone.map((p, i) => <li key={i}>✓ {p.title} <span className="text-xs text-muted">({p.minutes} min)</span></li>)}</ul>
            ) : <p className="text-sm text-muted">{t("Nothing was ticked on this day.", "इस दिन कुछ भी टिक नहीं हुआ।")}</p>}
          </Section>
          <Link href={`/schedule/${day.date}`} className="block text-sm text-accent underline">Open this day's record →</Link>
        </div>
      </div>
    );
  }

  /* ---------------- today / future */
  const movedIn = day.topics.filter((t) => t.movedFrom);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-4">
        {movedIn.length > 0 && (
          <ImportantNote title={t(`${movedIn.length} topic${movedIn.length > 1 ? "s" : ""} moved here from earlier days`, `${movedIn.length} टॉपिक पिछले दिनों से यहाँ आए हैं`)}>
            {t(`${movedIn.length > 1 ? "They were" : "It was"} not ticked on the original date. They are listed first, so do them first.`, "ये अपनी तारीख पर टिक नहीं हुए थे। ये सबसे ऊपर हैं — पहले इन्हें पूरा करें।")}
          </ImportantNote>
        )}
        <Section title={t(`Topics to cover (${day.topics.length})`, `पढ़ने वाले टॉपिक (${day.topics.length})`)} right={day.topics.length > 0 ? <span className="text-xs font-medium text-muted">{doneCount}/{day.topics.length} {t("done", "पूरे")}</span> : undefined} tone="accent">
          {day.topics.length > 0 && <div className="mb-3"><ProgressBar value={(doneCount / day.topics.length) * 100} tone="ok" /></div>}
          {day.topics.length === 0 && <p className="text-sm text-muted">{t("No new topics: revision / assessment day.", "कोई नया टॉपिक नहीं: रिवीज़न / टेस्ट का दिन।")}</p>}
          <ul className="space-y-2">
            {day.topics.map((t) => {
              const done = isDone(t);
              return (
                <li key={t.topicId} className={clsx("rounded-lg border p-3 transition", done ? "border-ok/40 bg-ok/5" : t.movedFrom ? "border-warn/50 bg-warn/5" : "border-border")}>
                  <label className="flex cursor-pointer items-start gap-3">
                    <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--ok)]" checked={done} disabled={busy === t.topicId}
                      onChange={(e) => toggle(t, e.target.checked)} aria-label={`Mark ${t.title} as learned`} />
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className={clsx("text-sm font-semibold", done && "text-muted line-through")}>{t.title}</span>
                        {t.movedFrom && <Badge tone="warn">↪ {tr("moved from", "पिछले दिन से:")} {shortDate(t.movedFrom)}</Badge>}
                        {isFuture && done && <Badge tone="ok">{tr("done early", "पहले ही पूरा")}</Badge>}
                      </span>
                      <span className="mt-0.5 block text-xs text-muted">Month {t.month} · {t.module} · {minutesLabel(t.minutes)} · {t.stages.map((s) => STAGE_LABEL[s] ?? s).join(" + ")}</span>
                    </span>
                  </label>
                  <div className="mt-2 flex flex-wrap items-center gap-2 pl-8">
                    <Link className="rounded-md border border-border px-2 py-1 text-xs hover:bg-panel-2" href={`/lessons/${t.topicId}`}>📘 Open lesson</Link>
                    <Link className="rounded-md border border-border px-2 py-1 text-xs hover:bg-panel-2" href={`/flashcards?topics=${t.topicId}`}>🃏 {tr("Flashcards", "फ़्लैशकार्ड")}</Link>
                    <Link className="rounded-md border border-border px-2 py-1 text-xs hover:bg-panel-2" href={`/instructor?topic=${t.topicId}`}>🔎 Deep dive</Link>
                    <Link className="rounded-md border border-border px-2 py-1 text-xs hover:bg-panel-2" href={`/quiz?topics=${t.topicId}`}>❓ Topic quiz</Link>
                    <ListenButton size="xs" text={`${t.title}. ${t.module}. ${minutesLabel(t.minutes)}.`} />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 rounded-md bg-panel-2 p-2 text-xs text-muted">
            {isToday ? t("⏭ Not ticked by the end of today? It moves to tomorrow automatically and the rest of the plan shifts forward.", "⏭ आज के अंत तक टिक नहीं हुआ? यह अपने-आप कल चला जाएगा और बाकी प्लान आगे खिसक जाएगा।")
              : t("Future day: tick only what you have already learned. Later topics then move earlier.", "आने वाला दिन: सिर्फ़ वही टिक करें जो आप पहले ही सीख चुके हैं। फिर बाद के टॉपिक पहले आ जाएँगे।")}
          </p>
        </Section>

        {day.english.length > 0 && (
          <Section title={t("English speaking (daily)", "इंग्लिश बोलना (रोज़)")} tone="ok">
            {day.english.map((e) => (
              <div key={e.taskKey} className="flex flex-wrap items-start gap-3">
                {isToday && <input type="checkbox" className="mt-0.5 h-5 w-5 accent-[var(--ok)]" checked={e.done} disabled={busy === e.taskKey} onChange={(ev) => tickTask(e.taskKey, ev.target.checked)} aria-label="Mark English drill done" />}
                <span className="min-w-0 flex-1">
                  <span className={clsx("block text-sm font-semibold", e.done && "text-muted line-through")}>🗣 {e.title}</span>
                  <span className="block text-xs text-muted">{e.minutes} min · warm-up → shadowing → speaking task → self-check</span>
                </span>
                <Link href={e.link} className="rounded-md bg-ok px-3 py-1.5 text-xs font-medium text-white hover:opacity-90">{t("Start drill", "अभ्यास शुरू करें")}</Link>
              </div>
            ))}
          </Section>
        )}

        {day.revisions.length > 0 && (
          <Section title={t("Revision", "रिवीज़न")} tone="accent">
            <ul className="space-y-3">
              {day.revisions.map((r) => (
                <li key={r.taskKey}>
                  <label className="flex items-start gap-3">
                    {isToday && <input type="checkbox" className="mt-0.5 h-5 w-5" checked={r.done} disabled={busy === r.taskKey} onChange={(e) => tickTask(r.taskKey, e.target.checked)} aria-label="Mark revision done" />}
                    <span className="text-sm font-semibold">🔁 {r.round ? `Revision round ${r.round} of 2: all ${r.topicIds.length} topics of this week` : r.title}</span>
                  </label>
                  <div className="mt-2 flex flex-wrap gap-1 pl-8">
                    {r.topicIds.map((id) => <Link key={id} href={`/lessons/${id}`} className="rounded-full border border-border bg-panel-2 px-2 py-0.5 text-[11px] hover:bg-panel">{titleById.get(id) ?? id}</Link>)}
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {day.assessments.length > 0 && (
          <Section title={t("Assessments", "टेस्ट")} tone="warn">
            <ul className="list-disc space-y-1 pl-5 text-sm">{day.assessments.map((a) => <li key={a}>{a}</li>)}</ul>
          </Section>
        )}
      </div>

      <div className="space-y-4">
        {hoursPicker}

        {day.quizTopicIds.length > 0 && (
          <Section title={t(`Quiz (${day.quizTopicIds.length} topics)`, `क्विज़ (${day.quizTopicIds.length} टॉपिक)`)} right={<Button size="sm" variant={quizRun ? "secondary" : "primary"} onClick={() => setQuizRun(quizRun + 1)}>{quizRun ? t("New quiz", "नया क्विज़") : t("Start quiz", "क्विज़ शुरू करें")}</Button>}>
            {quizRun > 0 ? <QuizRunner key={quizRun} compact url={`/api/quiz?kind=revision&topics=${day.quizTopicIds.join(",")}&r=${quizRun}`} /> : <p className="text-xs text-muted">Questions on this day's topics and revision topics. Answers are shown after you submit.</p>}
          </Section>
        )}

        {day.questions.length > 0 && (
          <Section title={t("Practice questions (answer aloud)", "अभ्यास सवाल (बोलकर जवाब दें)")} right={<ListenButton size="xs" text={day.questions.map((q, i) => `${i + 1}. ${q.q}`).join(" ")} />}>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm">
              {day.questions.map((q, i) => <li key={i}>{q.q} <span className="text-[11px] text-muted">({q.category})</span></li>)}
            </ol>
            <Link className="mt-2 inline-block text-xs text-accent underline" href="/interview-bank">More in the interview bank →</Link>
          </Section>
        )}

        {day.optional.length > 0 && (
          <Section title={t(`Extra time: ${minutesLabel(day.minutes.optional)} (optional)`, `ज़्यादा समय: ${minutesLabel(day.minutes.optional)} (optional)`)}>
            <ul className="space-y-1.5">
              {day.optional.map((o, i) => (
                <li key={i} className="flex items-start justify-between gap-2 rounded-md border border-dashed border-border p-2 text-sm">
                  <span className="min-w-0">{o.link ? <Link href={o.link} className="hover:underline">{o.title}</Link> : o.title}</span>
                  <span className="shrink-0 text-xs text-muted">{o.minutes} min</span>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-[11px] text-muted">{t("Never required for the day to count as complete.", "दिन पूरा गिनने के लिए यह ज़रूरी नहीं है।")}</p>
          </Section>
        )}

        <Link href={`/schedule/${day.date}`} className="block text-sm text-accent underline">Full timetable with start/end times →</Link>
        {err && <p className="text-sm text-bad">{err}</p>}
      </div>
    </div>
  );
}
