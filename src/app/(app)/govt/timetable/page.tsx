"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { Button, Card, ErrorText, Loading, PageHeader, ProgressBar } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { useAskAI } from "@/components/SelectionTools";
import { lessonDoubtOpts, lessonFromHref } from "@/components/govt/lessonDoubt";
import { TOPIC } from "@/content/govt/topics";
import { LESSON_STEPS } from "@/content/govt/lessons";
import { useL } from "@/components/govt/GovtLang";
import { TodayMarksStrip } from "@/components/govt/Cutoffs";
import { localToday, useGovt } from "@/components/govt/common";
import { EXAM } from "@/content/govt/exams";
import { courseInfo, dateOfStudyDay, planExams, topicStats, type CoursePhase, type GovtSettings } from "@/lib/govt/plan";
import { blockTickId, firstStageName, isTwoStage, buildTimetable, courseDays, courseProgress, daySteps, studyDateFrom, trackLabelsFor, type Session, type Track, type TTPoint } from "@/lib/govt/timetable";
import { diffDays } from "@/lib/schedule/dates";

const pretty = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const short = (d: string) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const hm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`);
const LETTERS = "abcdefghij";
const PHASE_STYLE: Record<CoursePhase, { bar: string; chip: string; label: string; hi: string }> = {
  learn: { bar: "bg-sky-500", chip: "bg-sky-500/10 text-sky-700 ring-sky-500/30 dark:text-sky-300", label: "Learning", hi: "सीखना" },
  revise: { bar: "bg-amber-500", chip: "bg-amber-500/15 text-amber-800 ring-amber-500/40 dark:text-amber-300", label: "Revision", hi: "दोहराव" },
  mock: { bar: "bg-rose-500", chip: "bg-rose-500/10 text-rose-700 ring-rose-500/30 dark:text-rose-300", label: "Mocks", hi: "मॉक" },
};

function PointText({ p }: { p: TTPoint }) {
  const L = useL();
  if (!p.href) return <span>{L(p.text)}</span>;
  if (p.href.startsWith("http")) return <a href={p.href} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">{L(p.text)} ↗</a>;
  return <Link href={p.href} className="text-accent hover:underline">{L(p.text)} →</Link>;
}

function SessionView({ session, date, done, toggle, locked, onDoubt }: { session: Session; date: string; done: Set<string>; toggle: (id: string, v: boolean) => void; locked?: boolean; onDoubt?: (topicId: string, lesson: number) => void }) {
  const t = useT();
  const L = useL();
  return (
    <ol className="space-y-3">
      {session.rows.map((r, i) => {
        if ("break" in r) return <li key={`b${i}`} className="flex items-center gap-3 px-2 text-xs text-muted"><span className="flex-1 border-t border-dashed border-border" />☕ {r.start}–{r.end} · {t(`Break ${r.minutes} min — stand up, drink water`, `ब्रेक ${r.minutes} मिनट — उठें, पानी पिएँ`)}<span className="flex-1 border-t border-dashed border-border" /></li>;
        const id = blockTickId(date, session.track, r.key);
        const isDone = done.has(id);
        return (
          <li key={r.key} className={clsx("break-inside-avoid rounded-2xl border bg-panel p-4", isDone ? "border-ok/50 opacity-80" : "border-border")}>
            <div className="flex items-start gap-3">
              <span className={clsx("grid h-10 w-10 shrink-0 place-items-center rounded-full text-base font-bold", isDone ? "bg-ok text-white" : "bg-accent text-accent-fg")}>{isDone ? "✓" : r.n}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs"><span className="font-mono font-semibold tabular-nums">{r.start} – {r.end}</span><span className="rounded-md bg-panel-2 px-1.5 py-0.5">{hm(r.minutes)}</span></div>
                <h3 className="mt-1 text-[16px] font-semibold leading-snug">{r.icon} {L(r.title)}</h3>
                <ol className="mt-2 space-y-2">
                  {r.points.map((p, j) => (
                    <li key={j} className="text-[14.5px] leading-6">
                      <div className="flex gap-2"><span className="w-8 shrink-0 font-semibold tabular-nums text-muted">{r.n}.{j + 1}</span><span className="min-w-0 flex-1"><PointText p={p} /></span>
                        {(() => { const ls = lessonFromHref(p.href); return ls && onDoubt ? <button onClick={() => onDoubt(ls.topicId, ls.lesson)} className="shrink-0 self-start rounded-lg bg-violet-500/10 px-2 py-0.5 text-[12px] font-semibold text-violet-700 ring-1 ring-violet-400/40 hover:bg-violet-500/20 dark:text-violet-300 print:hidden" title={t("Ask the AI teacher about this lesson", "इस lesson के बारे में AI teacher से पूछें")}>👩‍🏫 {t("Doubt", "Doubt")}</button> : null; })()}
                      </div>
                      {p.sub && p.sub.length > 0 && <ul className="ml-10 mt-1 space-y-0.5">{p.sub.map((x, k) => <li key={k} className="flex gap-2 text-[13.5px] leading-6 text-fg/85"><span className="shrink-0 text-muted">{LETTERS[k]})</span><span>{L(x)}</span></li>)}</ul>}
                    </li>
                  ))}
                </ol>
                {locked ? <div className="mt-3 inline-flex rounded-md bg-panel-2 px-3 py-1.5 text-sm text-muted print:hidden">🔒 {t("Locked — finish the open day first", "बंद — पहले खुला दिन पूरा करें")}</div> : <button onClick={() => toggle(id, !isDone)} className={clsx("mt-3 rounded-md px-3 py-1.5 text-sm font-medium ring-1 print:hidden", isDone ? "ring-border hover:bg-panel-2" : "bg-ok text-white ring-ok hover:opacity-90")}>{isDone ? t("✓ Done (undo)", "✓ पूरा (वापस लें)") : t(`Mark step ${r.n} done`, `चरण ${r.n} पूरा करें`)}</button>}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function TimetablePage() {
  const t = useT();
  const L = useL();
  const { openAsk } = useAskAI();
  const g = useGovt();
  const today = localToday();
  const s = g.data?.settings ?? null;
  const course = useMemo(() => (s ? courseInfo(s) : null), [s]);
  const [n, setN] = useState<number | null>(null);
  const [tab, setTab] = useState<Track>("prelims");
  const [showAll, setShowAll] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<unknown>();
  const prog = useMemo(() => (s ? courseProgress(s, new Set(g.data?.done ?? []), today) : null), [s, g.data?.done, today]);
  // open the day you are on (the first unfinished one) — it never moves just because the date changed
  useEffect(() => { if (prog && n === null) setN(Math.min(prog.n, prog.total)); }, [prog, n]);
  const weak = useMemo(() => topicStats(g.data?.attempts ?? []).filter((x) => x.weak).sort((a, b) => a.percent - b.percent).map((x) => x.topicId), [g.data?.attempts]);
  const days = useMemo(() => (s ? courseDays(s) : []), [s]);
  const cur = n ?? 1;
  const date = s && course && cur <= course.total ? dateOfStudyDay(s, cur) : null;
  const tt = useMemo(() => (s && date ? buildTimetable(s, date, { weak }) : null), [s, date, weak]);

  if (!g.data) return g.error ? <ErrorText error={g.error} /> : <Loading />;
  if (!s || !course) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <PageHeader title={t("Daily timetable", "रोज़ की समय-सारणी")} />
        <Card><p className="text-sm">{t("First create your plan (exam, start date) on the Govt exam prep page — the timetable is built from it.", "पहले सरकारी परीक्षा तैयारी पेज पर अपना प्लान बनाइए।")}</p><Link href="/govt" className="mt-3 inline-flex h-9 items-center rounded-md bg-accent px-3.5 text-sm font-medium text-accent-fg">{t("Create my plan", "मेरा प्लान बनाएँ")} →</Link></Card>
      </div>
    );
  }

  const save = async (patch: Partial<GovtSettings>) => {
    setSaving(true); setErr(undefined);
    try { await g.saveSettings({ ...s, ...patch }); } catch (e) { setErr(e); } finally { setSaving(false); }
  };
  const labels = trackLabelsFor(s);
  const hours = s.hours ?? 5;
  const openN = prog!.n;
  const finished = cur > course.total;
  const locked = cur > openN;
  const curSteps = daySteps(s, Math.min(cur, course.total));
  const curComplete = curSteps.all.length > 0 && curSteps.all.every((id) => g.done.has(id));
  const justFinished = curComplete && cur === openN - 1;
  const dateFor = (k: number) => studyDateFrom(s, today > course.start ? today : course.start, Math.max(0, k - openN));
  const ahead = openN - 1 - prog!.scheduledDay;
  const session = tt ? (tab === "prelims" ? tt.prelims : tt.mains) : null;
  const doneIn = (ss: Session) => (tt ? ss.blocks.filter((b) => g.done.has(blockTickId(tt.date, ss.track, b.key))).length : 0);
  const daysLeftToExam = s.examDate ? diffDays(s.examDate, prog!.projectedEnd) : null; // >0 → course ends before the exam
  const seg = (k: number) => `${(k / course.total) * 100}%`;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader
        title={t("Daily timetable — step by step", "रोज़ की समय-सारणी — चरण दर चरण")}
        subtitle={t(`${planExams(s).map((e) => EXAM[e].short).join(" + ")}: a complete course of ${course.total} study days. Every day: ${hm(hours * 30)} ${labels.prelims.label} + ${hm(hours * 30)} ${labels.mains.label}, with revision in both.`, `${planExams(s).map((e) => EXAM[e].short).join(" + ")}: ${course.total} दिनों का पूरा कोर्स। हर दिन: ${hm(hours * 30)} ${labels.prelims.label} + ${hm(hours * 30)} ${labels.mains.label}, दोनों में दोहराव।`)}
      />

      {/* course overview */}
      <div className="rounded-2xl border border-border bg-panel p-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-[13px] font-semibold text-muted">{t("Your course", "आपका कोर्स")}</div>
            <div className="text-2xl font-bold">{prog!.finished ? t("Course complete 🎉", "कोर्स पूरा 🎉") : t(`Day ${openN} of ${course.total}`, `दिन ${openN} / ${course.total}`)}</div>
            <div className="mt-0.5 text-[13px] text-muted">{t(`${openN - 1} days completed · the next day opens only when all of today's steps are ticked`, `${openN - 1} दिन पूरे · अगला दिन तभी खुलेगा जब आज के सारे चरण टिक हों`)}</div>
          </div>
          <div className="text-right text-sm">
            <div>{t("Expected finish", "अनुमानित समाप्ति")} <b>{short(prog!.projectedEnd)}</b></div>
            {!prog!.finished && (prog!.behind > 0 ? <div className="text-xs font-medium text-warn">{t(`${prog!.behind} day(s) behind the original plan — no problem, just continue from Day ${openN}`, `मूल प्लान से ${prog!.behind} दिन पीछे — कोई बात नहीं, दिन ${openN} से आगे बढ़ें`)}</div> : ahead > 0 ? <div className="text-xs font-medium text-ok">{t(`${ahead} day(s) ahead of the plan 💪`, `प्लान से ${ahead} दिन आगे 💪`)}</div> : <div className="text-xs font-medium text-ok">{t("On schedule ✓", "प्लान के अनुसार ✓")}</div>)}
            {daysLeftToExam !== null && <div className={clsx("text-xs", daysLeftToExam >= 0 ? "text-ok" : "text-bad")}>{daysLeftToExam >= 0 ? t(`✓ Ends ${daysLeftToExam} days before your ${firstStageName(s.exam)}`, `✓ परीक्षा से ${daysLeftToExam} दिन पहले ख़त्म`) : t(`⚠ Ends ${-daysLeftToExam} days AFTER your exam — study more hours a day (5–6 h), take no rest day, or choose Fast track (skip lesson videos)`, `⚠ परीक्षा के ${-daysLeftToExam} दिन बाद ख़त्म — रोज़ ज़्यादा घंटे (5–6 h) पढ़ें, छुट्टी हटाएँ, या फ़ास्ट ट्रैक (lesson videos छोड़कर) चुनें`)}</div>}
          </div>
        </div>
        <div className="relative mt-3 flex h-3 overflow-hidden rounded-full">
          <div className={PHASE_STYLE.learn.bar} style={{ width: seg(course.learnDays) }} />
          <div className={PHASE_STYLE.revise.bar} style={{ width: seg(course.revisionDays) }} />
          <div className={PHASE_STYLE.mock.bar} style={{ width: seg(course.mockDays) }} />
          {!finished && <div className="absolute top-0 h-3 w-1 -translate-x-1/2 rounded bg-fg ring-2 ring-panel" style={{ left: `${((Math.min(openN, course.total) - 0.5) / course.total) * 100}%` }} />}
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
          <div><span className="font-semibold text-sky-700 dark:text-sky-300">1. {t("Learning", "सीखना")}</span><div className="text-muted">{t(`Days 1–${course.learnDays}: all ${course.topics} chapters`, `दिन 1–${course.learnDays}: सभी ${course.topics} अध्याय`)}</div></div>
          <div><span className="font-semibold text-amber-700 dark:text-amber-300">2. {t("Revision", "दोहराव")}</span><div className="text-muted">{t(`Days ${course.learnDays + 1}–${course.learnDays + course.revisionDays}: 3 chapters/day`, `दिन ${course.learnDays + 1}–${course.learnDays + course.revisionDays}: रोज़ 3 अध्याय`)}</div></div>
          <div><span className="font-semibold text-rose-700 dark:text-rose-300">3. {t("Mocks", "मॉक")}</span><div className="text-muted">{t(`Days ${course.total - course.mockDays + 1}–${course.total}: full mocks`, `दिन ${course.total - course.mockDays + 1}–${course.total}: पूरे मॉक`)}</div></div>
        </div>
      </div>

      {/* settings */}
      <div className="flex flex-wrap items-end gap-4 rounded-2xl border border-border bg-panel p-4 print:hidden">
        <div>
          <div className="mb-1.5 text-xs font-semibold text-muted">{t("Study hours per day", "रोज़ पढ़ाई के घंटे")}</div>
          <div className="inline-flex overflow-hidden rounded-lg ring-1 ring-border">
            {([4, 5, 6] as const).map((h) => <button key={h} disabled={saving} onClick={() => save({ hours: h })} className={clsx("px-4 py-2 text-sm font-medium", hours === h ? "bg-accent text-accent-fg" : "hover:bg-panel-2")}>{h} {t("hours", "घंटे")}</button>)}
          </div>
          <div className="mt-1 text-[11px] text-muted">{t(`= ${hm(hours * 30)} ${labels.prelims.label} + ${hm(hours * 30)} ${labels.mains.label}`, `= ${hm(hours * 30)} + ${hm(hours * 30)}`)}</div>
        </div>
        <label className="block">
          <div className="mb-1.5 text-xs font-semibold text-muted">{t("I start at", "शुरू करने का समय")}</div>
          <input type="time" defaultValue={s.startTime ?? "07:00"} onBlur={(e) => e.target.value && e.target.value !== (s.startTime ?? "07:00") && save({ startTime: e.target.value })} className="h-9 rounded-md border border-border bg-bg px-2 text-sm" />
        </label>
        <label className="block">
          <div className="mb-1.5 text-xs font-semibold text-muted">{isTwoStage(s.exam) ? t(`${firstStageName(s.exam)} date (optional)`, `${firstStageName(s.exam)} की तारीख (वैकल्पिक)`) : t("Exam date (optional)", "परीक्षा की तारीख (वैकल्पिक)")}</div>
          <input type="date" defaultValue={s.examDate ?? ""} onBlur={(e) => e.target.value !== (s.examDate ?? "") && save({ examDate: e.target.value || undefined })} className="h-9 rounded-md border border-border bg-bg px-2 text-sm" />
        </label>
        {saving && <span className="text-xs text-muted">{t("Saving…", "सेव हो रहा है…")}</span>}
        <ErrorText error={err} />
      </div>

      {/* day navigation */}
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <Button variant="secondary" disabled={cur <= 1} onClick={() => setN(Math.max(1, cur - 1))}>← {t("Previous day", "पिछला दिन")}</Button>
        <div className="flex-1 text-center">
          <select value={Math.min(cur, course.total)} onChange={(e) => setN(Number(e.target.value))} className="h-9 max-w-full rounded-md border border-border bg-bg px-2 text-sm font-semibold">
            {days.map((d) => <option key={d.n} value={d.n}>{t(`Day ${d.n} of ${course.total}`, `दिन ${d.n}/${course.total}`)}{d.n < openN ? " ✓" : d.n === openN ? " · " + t("open now", "अभी खुला") : " 🔒"}</option>)}
          </select>
        </div>
        {cur !== openN && openN <= course.total && <Button variant="secondary" onClick={() => setN(openN)}>{t("Open day", "खुला दिन")}</Button>}
        <Button variant="secondary" disabled={cur >= course.total} onClick={() => setN(Math.min(course.total, cur + 1))}>{t("Next day", "अगला दिन")} →</Button>
      </div>

      {finished || !tt ? (
        <Card title={t("You have finished the whole course 🎉", "आपने पूरा कोर्स कर लिया 🎉")}>
          <ol className="list-decimal space-y-1.5 pl-5 text-[14.5px]">
            <li>{t(`Until the exam: one full mock a day (${labels.prelims.label} in session 1, ${labels.mains.label} in session 2) and analyse it.`, `परीक्षा तक: रोज़ एक पूरा मॉक (सत्र 1 में ${labels.prelims.label}, सत्र 2 में ${labels.mains.label}) और उसका विश्लेषण।`)}</li>
            <li>{t("Revise your weak topics from the dashboard (below 60%).", "डैशबोर्ड से कमज़ोर टॉपिक (60% से कम) दोहराएँ।")}</li>
            <li>{t("Read your mistake notebook every day.", "रोज़ अपनी ग़लतियों वाली कॉपी पढ़ें।")}</li>
          </ol>
          <Button className="mt-3" variant="secondary" onClick={() => setN(1)}>{t("Start round 2 from Day 1", "दिन 1 से दूसरा दौर शुरू करें")}</Button>
        </Card>
      ) : (
        <>
          {justFinished && (
            <div className="rounded-2xl border-2 border-ok/50 bg-ok/10 p-4 print:hidden">
              <div className="text-lg font-bold">🎉 {t(`Day ${cur} complete!`, `दिन ${cur} पूरा!`)}</div>
              <p className="mt-1 text-[15px]">{openN <= course.total ? t(`Day ${openN} is now open. Start it now if you have energy left, or tomorrow — it will wait for you.`, `दिन ${openN} अब खुल गया है। ऊर्जा बची है तो अभी शुरू करें, वरना कल — यह आपका इंतज़ार करेगा।`) : t("You have finished the whole course!", "आपने पूरा कोर्स कर लिया!")}</p>
              {openN <= course.total && <Button className="mt-3" onClick={() => { setN(openN); setTab("prelims"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{t(`Start Day ${openN}`, `दिन ${openN} शुरू करें`)} →</Button>}
            </div>
          )}
          {/* day header */}
          <div className="rounded-2xl border border-border bg-gradient-to-br from-accent/10 to-transparent p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-fg">{t(`Day ${tt.n} of ${course.total}`, `दिन ${tt.n}/${course.total}`)}</span>
              <span className={clsx("rounded-full px-2 py-0.5 text-xs font-medium ring-1", PHASE_STYLE[tt.phase].chip)}>{L(tt.phaseTitle)}</span>
              <span className="text-sm font-medium">{cur < openN ? <span className="text-ok">✓ {t("Completed", "पूरा हुआ")}</span> : cur === openN ? <span className="text-accent">▶ {t("Do this today", "आज यही करें")}</span> : <span className="text-muted">🔒 {t(`Opens after Day ${openN}`, `दिन ${openN} के बाद खुलेगा`)} · {t("expected", "अनुमानित")} {pretty(dateFor(cur))}</span>}</span>
            </div>
            <p className="mt-1.5 text-sm leading-6">{L(tt.phaseNote)}</p>
            <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
              {[tt.prelims, tt.mains].map((ss) => (
                <div key={ss.track} className="flex items-center gap-2"><span className="w-20 font-semibold">{ss.label}</span><div className="flex-1"><ProgressBar value={(doneIn(ss) / ss.blocks.length) * 100} tone="ok" /></div><span className="tabular-nums">{doneIn(ss)}/{ss.blocks.length}</span></div>
              ))}
            </div>
          </div>

          <TodayMarksStrip examId={s.exam} topicIds={tt.day.topicIds} />

          {/* tabs */}
          <div className="sticky top-0 z-10 -mx-1 grid grid-cols-2 gap-2 bg-bg/90 px-1 py-2 backdrop-blur print:hidden">
            {[tt.prelims, tt.mains].map((ss) => (
              <button key={ss.track} onClick={() => setTab(ss.track)} className={clsx("rounded-xl border-2 p-3 text-left transition", tab === ss.track ? "border-accent bg-accent/10" : "border-border bg-panel hover:border-accent/40")}>
                <div className="flex items-center justify-between"><span className="text-[15px] font-bold"><span className="mr-1 inline-grid h-5 w-5 place-items-center rounded-full bg-accent/15 text-[11px] font-bold text-accent">{ss.track === "prelims" ? 1 : 2}</span>{ss.label}</span><span className="text-xs tabular-nums text-muted">{ss.start}–{ss.end}</span></div>
                <div className="mt-0.5 text-xs text-muted">{hm(ss.minutes)} · {L(ss.covers)}</div>
              </button>
            ))}
          </div>

          {session && (
            <>
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold">{t(`${session.label} session — ${session.blocks.length} steps`, `${session.label} सत्र — ${session.blocks.length} चरण`)}</span>
                <button onClick={() => window.print()} className="rounded-md px-2 py-1 text-xs ring-1 ring-border hover:bg-panel-2 print:hidden">🖨 {t("Print", "प्रिंट")}</button>
              </div>
              {locked && <div className="rounded-xl border border-border bg-panel-2 p-3 text-[14.5px]">🔒 {t(`You can read this day, but its steps unlock only after Day ${openN} is complete.`, `आप यह दिन पढ़ सकते हैं, पर इसके चरण दिन ${openN} पूरा होने के बाद ही खुलेंगे।`)} <button onClick={() => setN(openN)} className="font-semibold text-accent underline">{t(`Go to Day ${openN}`, `दिन ${openN} पर जाएँ`)}</button></div>}
              <SessionView session={session} date={tt.date} done={g.done} toggle={g.toggle} locked={locked} onDoubt={(topicId, lesson) => { const o = lessonDoubtOpts(topicId, lesson, planExams(s), t); if (o) openAsk(`${TOPIC[topicId]?.name ?? topicId} — ${t("Lesson", "Lesson")} ${lesson + 1}: ${LESSON_STEPS[topicId]?.[lesson] ?? ""}`, o); }} />
              {tab === "prelims" && (
                <div className="flex justify-center print:hidden"><Button onClick={() => { setTab("mains"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{t(`☕ 30-min break, then the ${tt.mains.label} session (${tt.mains.start}) →`, `☕ 30 मिनट ब्रेक, फिर ${tt.mains.label} सत्र (${tt.mains.start}) →`)}</Button></div>
              )}
            </>
          )}
        </>
      )}

      {/* all days */}
      <Card title={t(`All ${course.total} days of the course`, `कोर्स के सभी ${course.total} दिन`)} listen={false}>
        <div className="space-y-1">
          {(showAll ? days : days.filter((d) => d.n >= Math.max(1, Math.min(openN, course.total) - 2)).slice(0, 10)).map((d) => (
            <button key={d.n} onClick={() => { setN(d.n); window.scrollTo({ top: 0, behavior: "smooth" }); }} className={clsx("flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-panel-2", d.n === cur && "bg-accent/10")}>
              <span className="w-16 shrink-0 font-semibold tabular-nums">{t(`Day ${d.n}`, `दिन ${d.n}`)}</span>
              <span className="w-20 shrink-0 text-xs text-muted">{d.n < openN ? <span className="text-ok">✓ {t("done", "पूरा")}</span> : short(dateFor(d.n))}</span>
              <span className={clsx("shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ring-1", PHASE_STYLE[d.phase].chip)}>{d.weekly && d.phase === "learn" ? t("Test", "टेस्ट") : t(PHASE_STYLE[d.phase].label, PHASE_STYLE[d.phase].hi)}</span>
              <span className="min-w-0 truncate">{L(d.headline)}</span>
              {d.n === openN && <span className="ml-auto shrink-0 text-xs font-semibold text-accent">▶<span className="hidden sm:inline"> {t("open now", "अभी खुला")}</span></span>}
            </button>
          ))}
        </div>
        <button onClick={() => setShowAll(!showAll)} className="mt-2 text-sm text-accent hover:underline">{showAll ? t("Show fewer", "कम दिखाएँ") : t(`Show all ${course.total} days`, `सभी ${course.total} दिन दिखाएँ`)}</button>
      </Card>

      {/* rules */}
      <Card title={t("Rules for every day", "हर दिन के नियम")}>
        <ol className="space-y-2 text-[14.5px] leading-6">
          {[
            t(`Two sessions a day, equal time: ${labels.prelims.label} first (${hm(hours * 30)}), a 30-minute break, then ${labels.mains.label} (${hm(hours * 30)}). Both start with revision.`, `रोज़ दो बराबर सत्र: पहले ${labels.prelims.label}, 30 मिनट ब्रेक, फिर ${labels.mains.label}। दोनों की शुरुआत दोहराव से।`),
            t("Do the steps in order (1 → 2 → 3 …) and tick each one. Phone in another room.", "चरण क्रम से करें और हर एक पर टिक करें। फ़ोन दूसरे कमरे में।"),
            t("Two notebooks: notes (one section per subject) and mistakes (every wrong answer with the correct method).", "दो कॉपियाँ: नोट्स और ग़लतियाँ (हर ग़लत उत्तर का सही तरीक़ा)।"),
            t("The course moves only when you finish a day: if you miss a day or cannot complete it, the same day stays open tomorrow. Nothing is skipped — only the finish date moves.", "कोर्स तभी आगे बढ़ता है जब आप दिन पूरा करते हैं: कोई दिन छूट जाए या पूरा न हो, तो वही दिन कल भी खुला रहेगा। कुछ नहीं छूटता — सिर्फ़ समाप्ति की तारीख़ आगे बढ़ती है।"),
            t("Sleep 7 hours. Morning revision + night sleep is how memory gets fixed.", "7 घंटे सोएँ। सुबह दोहराव + रात की नींद से याद पक्की होती है।"),
          ].map((x, i) => <li key={i} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/10 text-xs font-semibold text-accent">{i + 1}</span><span>{x}</span></li>)}
        </ol>
      </Card>
    </div>
  );
}
