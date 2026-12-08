"use client";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import clsx from "clsx";
import { Badge, Button, Card, ErrorText, Field, Input, Loading, PageHeader, ProgressBar, Select, Tabs } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { useL } from "@/components/govt/GovtLang";
import { KindBadge, SubjectDot, localToday, taskHref, useGovt } from "@/components/govt/common";
import { EXAM } from "@/content/govt/exams";
import { SUBJECT, TOPIC } from "@/content/govt/topics";
import { courseInfo, dateOfStudyDay, planDay, planRange, topicStats, type GovtSettings } from "@/lib/govt/plan";
import { courseProgress, daySteps, firstStageName, isTwoStage, studyDateFrom, trackLabels, trackLabelsFor } from "@/lib/govt/timetable";
import { planExams } from "@/lib/govt/plan";
import { checkEligibility } from "@/lib/govt/eligibility";
import { coachNotes, readiness } from "@/lib/govt/coach";
import { DEFAULT_PROFILE, EligibilityCards, ProfileForm } from "@/components/govt/Profile";
import { ExamCalendarView, PlanSummary, RecommendPicker } from "@/components/govt/Recommend";
import { recommend, suggestedPlan } from "@/lib/govt/recommend";
import { addDays, diffDays, prettyDate } from "@/lib/schedule/dates";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function Setup({ initial, onSave, onCancel }: { initial?: GovtSettings | null; onSave: (s: GovtSettings) => Promise<void>; onCancel?: () => void }) {
  const t = useT();
  const L = useL();
  const [step, setStep] = useState(initial ? 3 : 1);
  const [s, setS] = useState<GovtSettings>(initial ?? { exam: "ibps-so-it", start: localToday(), restDay: null, pace: 1, hours: 5, profile: DEFAULT_PROFILE });
  const profile = s.profile ?? DEFAULT_PROFILE;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>();
  const [suggested, setSuggested] = useState(false);
  const eligible = checkEligibility(profile, localToday()).filter((e) => e.status !== "not-eligible").map((e) => e.examId);
  const r = courseInfo(s);
  const short = s.examDate && r.ends > s.examDate;
  const chosen = planExams(s);
  const steps = [t("Your profile", "आपकी प्रोफ़ाइल"), t("Choose exams", "Exams चुनो"), t("Calendar, marking & dates", "Calendar, marking और तारीख")];
  /** keep only exams the student is eligible for; fall back to the suggested plan */
  const toStep2 = () => {
    const ok = chosen.filter((x) => eligible.includes(x));
    // a new plan starts from the suggestion (once); later visits keep the student's own ticks
    if ((!initial && !suggested) || !ok.length || !eligible.includes(s.exam)) {
      setSuggested(true);
      const sug = suggestedPlan(recommend(profile, localToday()));
      if (sug) setS({ ...s, ...sug });
    } else setS({ ...s, also: ok.filter((x) => x !== s.exam) });
    setStep(2);
  };
  return (
    <Card title={t("Build your personal preparation plan", "अपना व्यक्तिगत तैयारी प्लान बनाएँ")}>
      <ol className="mb-4 flex flex-wrap gap-2 text-xs">
        {steps.map((x, i) => <li key={x}><button onClick={() => (i === 1 && step === 1 ? toStep2() : setStep(i + 1))} className={clsx("rounded-full px-3 py-1 ring-1", step === i + 1 ? "bg-accent text-accent-fg ring-accent" : step > i + 1 ? "bg-ok/10 text-ok ring-ok/40" : "ring-border")}>{i + 1}. {x}</button></li>)}
      </ol>
      {step === 1 && (
        <>
          <p className="mb-3 text-sm text-muted">{t("Tell me about yourself — state, gender, degree, category and date of birth. I'll check which government exams you can take and suggest the easiest and best ones for you.", "अपने बारे में बताइए — state, gender, degree, category और जन्म तिथि। मैं जाँचूँगा कि आप कौन-से सरकारी exams दे सकते हैं और आपके लिए सबसे आसान और अच्छे exams सुझाऊँगा।")}</p>
          <ProfileForm value={profile} onChange={(p) => setS({ ...s, profile: p })} />
          <Button className="mt-4" onClick={toStep2}>{t("Next: suggested exams", "आगे: सुझाए गए exams")} →</Button>
        </>
      )}
      {step === 2 && (
        <>
          <h3 className="mb-2 text-[15px] font-bold">{t("Exams ranked for you — tick one or more", "आपके लिए ranked exams — एक या ज़्यादा चुनो")}</h3>
          <RecommendPicker profile={profile} exam={s.exam} also={s.also ?? []} onChange={(v) => setS({ ...s, ...v })} />
          <details className="mt-3 rounded-xl ring-1 ring-border">
            <summary className="cursor-pointer px-3 py-2 text-sm font-semibold">{t("Eligibility details for every exam", "हर exam की eligibility details")}</summary>
            <div className="p-3"><EligibilityCards profile={profile} today={localToday()} compact /></div>
          </details>
          <div className="mt-4 flex gap-2"><Button variant="secondary" onClick={() => setStep(1)}>← {t("Back", "पीछे")}</Button><Button onClick={() => setStep(3)}>{t("Next: calendar & dates", "आगे: calendar और तारीख")} →</Button></div>
        </>
      )}
      {step === 3 && (
        <>
          <h3 className="mb-2 text-[15px] font-bold">🗓️ {t("When your exams happen every year", "आपके exams हर साल कब होते हैं")}</h3>
          <ExamCalendarView examIds={chosen} />
          <h3 className="mb-2 mt-5 text-[15px] font-bold">📝 {t("Exam pattern, marking and passing rule", "Exam pattern, marking और passing rule")}</h3>
          <PlanSummary examIds={chosen} />
          <h3 className="mb-2 mt-5 text-[15px] font-bold">⏱️ {t("Your dates and daily hours", "आपकी तारीखें और रोज़ के घंटे")}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t("Start date", "शुरुआत की तारीख")}><Input type="date" value={s.start} onChange={(e) => setS({ ...s, start: e.target.value })} /></Field>
            <Field label={isTwoStage(s.exam) ? t(`${firstStageName(s.exam)} date (expected)`, `${firstStageName(s.exam)} की तारीख (संभावित)`) : t("Exam date (expected)", "परीक्षा की तारीख (संभावित)")} hint={L(EXAM[s.exam].timeline)}><Input type="date" value={s.examDate ?? ""} onChange={(e) => setS({ ...s, examDate: e.target.value || undefined })} /></Field>
            {isTwoStage(s.exam) && <Field label={t(`${trackLabels(s.exam).mains.label} date (expected)`, `${trackLabels(s.exam).mains.label} की तारीख (संभावित)`)} hint={t("Optional — only for your own planning.", "वैकल्पिक — सिर्फ़ आपकी planning के लिए।")}><Input type="date" value={s.mainsDate ?? ""} onChange={(e) => setS({ ...s, mainsDate: e.target.value || undefined })} /></Field>}
            <Field label={t("Study hours per day", "रोज़ पढ़ाई के घंटे")} hint={t("Your daily timetable is planned for exactly this many hours (plus short breaks).", "आपकी रोज़ की समय-सारणी ठीक इतने घंटों की बनेगी (छोटे ब्रेक अलग)।")}>
              <Select value={s.hours ?? 5} onChange={(e) => setS({ ...s, hours: Number(e.target.value) as 4 | 5 | 6 })}>
                <option value={4}>{t("4 hours a day", "रोज़ 4 घंटे")}</option>
                <option value={5}>{t("5 hours a day (recommended)", "रोज़ 5 घंटे (सुझाया गया)")}</option>
                <option value={6}>{t("6 hours a day", "रोज़ 6 घंटे")}</option>
              </Select>
            </Field>
            <Field label={t("Pace", "गति")} hint={t("Every lesson's time is measured from its content. Fast track skips the lesson videos — choose it only if you already know the basics.", "हर lesson का समय उसके content से गिना जाता है। फ़ास्ट ट्रैक lesson videos छोड़ देता है — तभी चुनें जब basics पहले से आते हों।")}>
              <Select value={s.pace ?? 1} onChange={(e) => setS({ ...s, pace: Number(e.target.value) as 1 | 2 })}>
                <option value={1}>{t("Normal — lessons with their videos (recommended)", "सामान्य — lessons उनके videos के साथ (सुझाया गया)")}</option>
                <option value={2}>{t("Fast track — skip lesson videos", "फ़ास्ट ट्रैक — lesson videos छोड़कर")}</option>
              </Select>
            </Field>
            <Field label={t("Weekly rest day", "साप्ताहिक छुट्टी")}>
              <Select value={s.restDay ?? ""} onChange={(e) => setS({ ...s, restDay: e.target.value === "" ? null : Number(e.target.value) })}>
                <option value="">{t("No rest day", "कोई छुट्टी नहीं")}</option>
                {WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
              </Select>
            </Field>
          </div>
          <div className={clsx("mt-3 rounded-lg p-3 text-sm", short ? "bg-bad/10 text-bad" : "bg-panel-2")}>
            {t(`Complete course: ${r.total} study days (${r.learnDays} learning all ${r.topics} chapters + ${r.revisionDays} revision + ${r.mockDays} mock days) → finishes ${prettyDate(r.ends)}.`, `पूरा कोर्स: ${r.total} दिन (${r.learnDays} सीखना + ${r.revisionDays} दोहराव + ${r.mockDays} मॉक) → ${prettyDate(r.ends)} तक।`)}
            {short && " " + t("That is after your exam date — study more hours a day, choose Fast track (skip lesson videos) or start earlier.", "यह परीक्षा के बाद है — रोज़ ज़्यादा घंटे पढ़ें, फ़ास्ट ट्रैक (videos छोड़कर) चुनें या पहले शुरू करें।")}
          </div>
          <ErrorText error={err} />
          <div className="mt-4 flex gap-2">
            {!initial && <Button variant="secondary" onClick={() => setStep(2)}>← {t("Back", "पीछे")}</Button>}
            <Button disabled={busy} onClick={async () => { setBusy(true); setErr(undefined); try { await onSave({ ...s, profile }); } catch (e) { setErr(e); } finally { setBusy(false); } }}>{busy ? t("Saving…", "सेव हो रहा है…") : t("Create my plan", "मेरा प्लान बनाएँ")}</Button>
            {onCancel && <Button variant="secondary" onClick={onCancel}>{t("Cancel", "रद्द करें")}</Button>}
          </div>
        </>
      )}
    </Card>
  );
}

/** A numbered section heading — the page reads top to bottom as 1, 2, 3. */
function Sec({ n, title, right, children }: { n: number; title: ReactNode; right?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-panel p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="sec-title !mb-0"><span className="num">{n}</span>{title}</h2>{right}</div>
      {children}
    </section>
  );
}

type MoreTab = "next" | "weak" | "subjects" | "recent" | "tips";

export default function GovtDashboard() {
  const t = useT();
  const L = useL();
  const g = useGovt();
  const [editing, setEditing] = useState(false);
  const [more, setMore] = useState<MoreTab>("next");
  const today = localToday();
  const s = g.data?.settings ?? null;

  const view = useMemo(() => {
    if (!s) return null;
    // the open course day = first day whose timetable steps are not all ticked (it does not move with the calendar)
    const prog = courseProgress(s, g.done, today);
    const openDate = prog.finished ? null : dateOfStudyDay(s, prog.n);
    const todayPlan = openDate ? planDay(s, openDate) : null;
    const from = today > s.start ? today : s.start;
    const upcoming = Array.from({ length: Math.max(0, Math.min(14, prog.total - prog.n)) }, (_, i) => prog.n + 1 + i)
      .map((k) => ({ ...planDay(s, dateOfStudyDay(s, k))!, expected: studyDateFrom(s, from, k - prog.n) }));
    const past = prog.n > 1 ? planRange(s, s.start, dateOfStudyDay(s, prog.n - 1)) : [];
    const steps = prog.finished ? null : daySteps(s, prog.n);
    const pastTasks = past.flatMap((d) => d.tasks);
    const backlog = pastTasks.filter((x) => !g.done.has(x.id));
    const doneCount = pastTasks.length - backlog.length + (todayPlan?.tasks.filter((x) => g.done.has(x.id)).length ?? 0);
    const totalSoFar = pastTasks.length + (todayPlan?.tasks.length ?? 0);
    return { todayPlan, upcoming, backlog, doneCount, totalSoFar, round: courseInfo(s), prog, steps };
  }, [s, today, g.data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (g.error) return <ErrorText error={g.error} />;
  if (!g.data) return <Loading />;

  if (!s || editing) {
    return (
      <div className="space-y-4">
        <PageHeader title={t("Build your preparation plan", "अपना तैयारी प्लान बनाएँ")} subtitle={t("Three short steps: your details → which exam → dates and daily hours. You can change it any time.", "तीन छोटे चरण: आपकी जानकारी → कौन-सी परीक्षा → तारीख और रोज़ के घंटे। कभी भी बदल सकते हैं।")} />
        <Setup initial={s} onSave={async (x) => { await g.saveSettings(x); setEditing(false); }} onCancel={s ? () => setEditing(false) : undefined} />
      </div>
    );
  }

  const exam = EXAM[s.exam];
  const v = view!;
  const daysLeft = s.examDate ? diffDays(s.examDate, today) : null;
  const attempts = g.data.attempts;
  const stats = topicStats(attempts);
  const weak = stats.filter((x) => x.weak).sort((a, b) => a.percent - b.percent);
  const tests = attempts.filter((a) => ["govt-sectional", "govt-weekly", "govt-mock"].includes(a.kind));
  const avg = tests.length ? Math.round(tests.reduce((sum, a) => sum + a.percent, 0) / tests.length) : null;
  const subjAcc = new Map<string, { c: number; t: number }>();
  for (const st of stats) { const subj = TOPIC[st.topicId]?.subject; if (!subj) continue; const m = subjAcc.get(subj) ?? { c: 0, t: 0 }; m.c += st.correct; m.t += st.total; subjAcc.set(subj, m); }
  const pct = v.totalSoFar ? Math.round((v.doneCount / v.totalSoFar) * 100) : 0;
  const notes = coachNotes(s, today, g.done, attempts);
  const ready = readiness(s, today, g.done, attempts);
  const NOTE_TONE = { info: "border-accent/30 bg-accent/5", ok: "border-ok/40 bg-ok/5", warn: "border-warn/40 bg-warn/5", bad: "border-bad/40 bg-bad/5" } as const;
  const todayTasks = v.todayPlan?.tasks ?? [];
  const todayDone = todayTasks.filter((x) => g.done.has(x.id)).length;
  const nextTask = todayTasks.find((x) => !g.done.has(x.id));

  return (
    <div className="space-y-5">
      {/* hero: where am I today */}
      <div className="overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/12 via-accent/5 to-transparent p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[13px] font-semibold text-accent">{planExams(s).map((e) => EXAM[e].short).join(" + ")}</div>
            <h1 className="mt-0.5 text-2xl font-bold sm:text-3xl">{v.prog.finished ? t("Course complete 🎉", "कोर्स पूरा 🎉") : t(`Day ${v.prog.n} of ${v.round.total}`, `दिन ${v.prog.n} / ${v.round.total}`)}</h1>
            <div className="mt-1 text-[15px] text-fg/80">{prettyDate(today)}{daysLeft !== null && daysLeft >= 0 && <> · <b>{t(`${daysLeft} days left`, `${daysLeft} दिन बाकी`)}</b> {t("to the exam", "परीक्षा में")}</>}</div>
            {!v.prog.finished && <div className={clsx("mt-1 text-[13.5px] font-medium", v.prog.behind > 0 ? "text-warn" : "text-ok")}>{v.prog.behind > 0 ? t(`${v.prog.behind} day(s) behind the original plan — the course waits for you; expected finish ${prettyDate(v.prog.projectedEnd)}`, `मूल प्लान से ${v.prog.behind} दिन पीछे — कोर्स आपका इंतज़ार करता है; अनुमानित समाप्ति ${prettyDate(v.prog.projectedEnd)}`) : t(`On schedule ✓ · expected finish ${prettyDate(v.prog.projectedEnd)}`, `प्लान के अनुसार ✓ · अनुमानित समाप्ति ${prettyDate(v.prog.projectedEnd)}`)}</div>}
          </div>
          <Button variant="secondary" onClick={() => setEditing(true)}>⚙ {t("Change plan", "प्लान बदलें")}</Button>
        </div>
        {v.steps && v.steps.all.length > 0 && (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {([["prelims", v.steps.prelims], ["mains", v.steps.mains]] as const).map(([k, ids]) => {
              const d = ids.filter((id) => g.done.has(id)).length;
              return (
                <div key={k}>
                  <div className="mb-1 flex justify-between text-[14px]"><span>{t(`Session ${k === "prelims" ? 1 : 2} — ${trackLabelsFor(s)[k].label}`, `सत्र ${k === "prelims" ? 1 : 2} — ${trackLabelsFor(s)[k].label}`)}</span><b className="tabular-nums">{d} / {ids.length}</b></div>
                  <ProgressBar value={(d / Math.max(1, ids.length)) * 100} tone="ok" />
                </div>
              );
            })}
            <p className="text-[13px] text-muted sm:col-span-2">🔒 {t(`Day ${v.prog.n + 1} opens only after every step of both sessions is ticked in the timetable.`, `दिन ${v.prog.n + 1} तभी खुलेगा जब समय-सारणी में दोनों सत्रों के सारे चरण टिक हो जाएँ।`)}</p>
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/govt/timetable" className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-[15px] font-semibold text-accent-fg shadow hover:opacity-90">🗓️ {t(`Open today's timetable (${s.hours ?? 5} hours)`, `आज की समय-सारणी खोलें (${s.hours ?? 5} घंटे)`)} →</Link>
          {nextTask && <Link href={taskHref(nextTask)} className="inline-flex h-11 max-w-full items-center gap-2 rounded-xl border-2 border-accent/40 bg-panel px-4 text-[15px] font-semibold hover:border-accent">▶ <span className="shrink-0">{t("Next:", "अगला:")}</span> <span className="min-w-0 max-w-[16rem] truncate font-normal">{t(nextTask.title, nextTask.hi)}</span></Link>}
        </div>
      </div>

      {/* 1. today's work */}
      <Sec n={1} title={<>{t("Today's work — do it in this order", "आज का काम — इसी क्रम में करें")} {v.todayPlan?.weekly && <Badge tone="bad">{t("Weekly exam day", "साप्ताहिक परीक्षा दिवस")}</Badge>} {v.todayPlan?.sectional && <Badge tone="warn">{t("Subject tests today", "आज विषय टेस्ट")}</Badge>}</>}>
        {!v.todayPlan ? (
          <p className="text-[15px] text-muted">{v.prog.finished ? t("You have finished the whole course — keep taking full mocks until the exam.", "आपने पूरा कोर्स कर लिया — परीक्षा तक पूरे मॉक देते रहें।") : t("No separate tasks today — follow the timetable.", "आज अलग से कोई काम नहीं — समय-सारणी के अनुसार चलें।")}</p>
        ) : (
          <ol className="space-y-2.5">
            {todayTasks.map((x, i) => {
              const done = g.done.has(x.id);
              return (
                <li key={x.id} className={clsx("flex flex-wrap items-start gap-3 rounded-xl border p-3 sm:flex-nowrap sm:items-center", done ? "border-ok/40 bg-ok/5" : "border-border")}>
                  <span className={clsx("grid h-9 w-9 shrink-0 place-items-center rounded-full text-[15px] font-bold", done ? "bg-ok text-white" : "bg-accent/10 text-accent")}>{done ? "✓" : i + 1}</span>
                  <div className="min-w-0 flex-1 basis-[calc(100%-3.5rem)] sm:basis-auto">
                    <div className={clsx("text-[15.5px] font-medium leading-snug", done && "text-muted line-through")}>{t(x.title, x.hi)}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[13px] text-muted"><KindBadge kind={x.kind} />{x.subject && <span className="inline-flex items-center gap-1"><SubjectDot id={x.subject} />{SUBJECT[x.subject].name}</span>}<span>⏱ ~{x.minutes} min{x.test ? ` · ${x.test.topics.reduce((n, q) => n + q.n, 0)} Q` : ""}</span></div>
                  </div>
                  <div className="flex w-full shrink-0 items-center justify-end gap-3 sm:w-auto">
                    <label className="flex cursor-pointer items-center gap-1.5 text-[13px] text-muted"><input type="checkbox" className="h-4 w-4" checked={done} onChange={(e) => g.toggle(x.id, e.target.checked)} />{t("Done", "पूरा")}</label>
                    <Link href={taskHref(x)} className="inline-flex h-9 items-center rounded-lg bg-accent px-3.5 text-[14px] font-semibold text-accent-fg hover:opacity-90">{x.kind === "learn" ? t("Read", "पढ़ें") : t("Start", "शुरू करें")} →</Link>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
        {v.backlog.length > 0 && (
          <details className="mt-3 rounded-xl border border-warn/40 bg-warn/5 p-3">
            <summary className="cursor-pointer text-[15px] font-semibold">⏳ {t("Pending from earlier days", "पिछले दिनों का बचा काम")} <Badge tone="warn">{v.backlog.length}</Badge> <span className="text-[13px] font-normal text-muted">— {t("finish today's work first, then 2–3 of these", "पहले आज का काम, फिर इनमें से 2–3")}</span></summary>
            <ul className="mt-2 max-h-64 space-y-1.5 overflow-y-auto">
              {v.backlog.slice(-20).reverse().map((x) => (
                <li key={x.id} className="flex items-center gap-2 text-[14px]">
                  <input type="checkbox" className="h-4 w-4" checked={false} onChange={() => g.toggle(x.id, true)} aria-label={t("Mark done", "पूरा हुआ")} />
                  <span className="w-20 shrink-0 text-[13px] text-muted">{prettyDate(x.date)}</span>
                  <KindBadge kind={x.kind} />
                  <Link href={taskHref(x)} className="min-w-0 flex-1 truncate hover:text-accent hover:underline">{t(x.title, x.hi)}</Link>
                </li>
              ))}
            </ul>
          </details>
        )}
      </Sec>

      {/* 2. teacher's advice */}
      <Sec n={2} title={<>👩‍🏫 {t("Your teacher says", "आपके शिक्षक की सलाह")}</>}>
        <ul className="space-y-2">
          {notes.slice(0, 3).map((n, i) => (
            <li key={i} className={clsx("rounded-xl border p-3 text-[15px] leading-relaxed", NOTE_TONE[n.tone])}>
              {t(n.en, n.hi)} {n.href && <Link href={n.href} className="font-semibold text-accent underline">{t("Open", "खोलें")} →</Link>}
            </li>
          ))}
        </ul>
      </Sec>

      {/* 3. progress */}
      <Sec n={3} title={t("Your progress", "आपकी प्रगति")}>
        <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
          <div className="rounded-xl bg-panel-2 p-3">
            <div className="text-[13px] text-muted">{t("Selection readiness", "चयन की तैयारी")}</div>
            <div className="mt-1 flex items-end gap-1"><span className="text-3xl font-bold tabular-nums">{ready.score}</span><span className="pb-1 text-[13px] text-muted">/ 100</span></div>
            <div className="mt-1.5"><ProgressBar value={ready.score} tone={ready.score >= 60 ? "ok" : ready.score >= 40 ? "accent" : "warn"} /></div>
            <div className="mt-1 text-[12px]"><Badge tone={ready.level.tone}>{t(ready.level.en, ready.level.hi)}</Badge></div>
          </div>
          <div className="rounded-xl bg-panel-2 p-3">
            <div className="text-[13px] text-muted">{t("Tasks completed so far", "अब तक पूरे काम")}</div>
            <div className="mt-1 text-3xl font-bold tabular-nums">{v.doneCount}<span className="text-base font-normal text-muted"> / {v.totalSoFar}</span></div>
            <div className="mt-1.5"><ProgressBar value={pct} tone={pct >= 80 ? "ok" : "accent"} /></div>
          </div>
          <div className="rounded-xl bg-panel-2 p-3">
            <div className="text-[13px] text-muted">{t("Average test score", "टेस्ट का औसत स्कोर")}</div>
            <div className="mt-1 text-3xl font-bold tabular-nums">{avg === null ? "—" : `${avg}%`}</div>
            <div className="mt-1 text-[13px] text-muted">{t(`${tests.length} subject/weekly tests taken`, `${tests.length} विषय/साप्ताहिक टेस्ट दिए`)}</div>
          </div>
          <div className="rounded-xl bg-panel-2 p-3">
            <div className="text-[13px] text-muted">{t("Course", "कोर्स")}</div>
            <div className="mt-1 text-3xl font-bold tabular-nums">{v.round.total}<span className="text-base font-normal text-muted"> {t("days", "दिन")}</span></div>
            <div className="mt-1 text-[13px] text-muted">{t(`${v.round.learnDays} learning · ${v.round.revisionDays} revision · ${v.round.mockDays} mocks`, `${v.round.learnDays} सीखना · ${v.round.revisionDays} दोहराव · ${v.round.mockDays} मॉक`)}</div>
          </div>
        </div>
        <details className="mt-3 text-[14px]">
          <summary className="cursor-pointer text-accent">{t("How is readiness calculated?", "तैयारी स्कोर कैसे बनता है?")}</summary>
          <div className="table-wrap mt-2">
            <table>
              <thead><tr><th>{t("Part", "हिस्सा")}</th><th className="text-right">{t("You", "आप")}</th></tr></thead>
              <tbody>
                <tr><td>{t("Syllabus covered (by weightage)", "सिलेबस पूरा (वेटेज अनुसार)")}</td><td className="text-right tabular-nums">{ready.coverage}%</td></tr>
                <tr><td>{t(`Test accuracy (last ${ready.testsTaken} tests)`, `टेस्ट सटीकता (पिछले ${ready.testsTaken})`)}</td><td className="text-right tabular-nums">{ready.accuracy}%</td></tr>
                <tr><td>{t("Consistency (last 14 days)", "नियमितता (पिछले 14 दिन)")}</td><td className="text-right tabular-nums">{ready.consistency}%</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[13px] text-muted">{t("Built only from your own progress. Aim for 75+: full syllabus done and 65–70%+ in timed mocks. No app can guarantee selection — cut-offs change every year — but this level puts you in the safe zone.", "सिर्फ़ आपकी प्रगति से बना। 75+ का लक्ष्य रखें: पूरा सिलेबस और समयबद्ध मॉक में 65–70%+। कोई ऐप चयन की गारंटी नहीं दे सकता — कट-ऑफ़ हर साल बदलते हैं — पर यह स्तर आपको सुरक्षित क्षेत्र में रखता है।")}</p>
        </details>
      </Sec>

      {/* 4. more */}
      <Sec n={4} title={t("More details", "और जानकारी")} right={<Link href="/govt/test?mock=1" className="inline-flex h-9 items-center rounded-lg border border-rose-400/50 bg-rose-500/5 px-3 text-[14px] font-semibold hover:bg-rose-500/10">🎯 {t("Full-length mock test", "पूरा मॉक टेस्ट")}</Link>}>
        <Tabs value={more} onChange={setMore} options={[
          { value: "next", label: t("Next 14 days", "अगले 14 दिन") },
          { value: "weak", label: <>{t("Weak topics", "कमज़ोर टॉपिक")}{weak.length > 0 && <Badge tone="bad" className="ml-1">{weak.length}</Badge>}</> },
          { value: "subjects", label: t("Accuracy by subject", "विषय अनुसार सटीकता") },
          { value: "recent", label: t("Recent tests", "हाल के टेस्ट") },
          { value: "tips", label: t("Exam tips", "परीक्षा सुझाव") },
        ]} />
        {more === "next" && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>{t("Expected date", "अनुमानित तारीख")}</th><th>{t("Day", "दिन")}</th><th>{t("Chapter", "अध्याय")}</th><th>{t("Tests", "टेस्ट")}</th></tr></thead>
              <tbody>
                {v.upcoming.map((d) => (
                  <tr key={d.date}>
                    <td className="whitespace-nowrap">{new Date(d.expected + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</td>
                    <td className="tabular-nums">{d.n}</td>
                    <td>{d.topicId ? <Link href={`/govt/learn/${d.topicId}`} className="inline-flex items-center gap-1.5 hover:text-accent hover:underline"><SubjectDot id={TOPIC[d.topicId]!.subject} />{TOPIC[d.topicId]!.name}</Link> : <span className="text-muted">—</span>}</td>
                    <td><div className="flex flex-wrap gap-1">{[...new Set(d.tasks.filter((x) => x.kind === "sectional" || x.kind === "weekly" || x.kind === "mock").map((x) => x.kind))].map((k) => { const list = d.tasks.filter((x) => x.kind === k); return <span key={k} className="inline-flex items-center gap-1"><KindBadge kind={k} />{list.length > 1 && <span className="text-[12px] text-muted">×{list.length}</span>}</span>; })}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {more === "weak" && (!weak.length ? <p className="text-muted">{t("No weak topics yet — take some tests and they will appear here.", "अभी कोई कमज़ोर टॉपिक नहीं — टेस्ट दें, यहाँ दिखेंगे।")}</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>{t("Topic", "टॉपिक")}</th><th className="text-right">{t("Score", "स्कोर")}</th><th /></tr></thead>
              <tbody>
                {weak.slice(0, 10).map((w) => (
                  <tr key={w.topicId}>
                    <td><span className="inline-flex items-center gap-1.5"><SubjectDot id={TOPIC[w.topicId]!.subject} />{TOPIC[w.topicId]!.name}</span></td>
                    <td className="text-right"><Badge tone="bad">{w.percent}%</Badge></td>
                    <td className="text-right"><Link href={`/govt/learn/${w.topicId}`} className="text-accent hover:underline">{t("Revise", "दोहराएँ")} →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        {more === "subjects" && (!subjAcc.size ? <p className="text-muted">{t("Appears after your first quiz.", "पहली क्विज़ के बाद दिखेगा।")}</p> : (
          <ul className="space-y-3">
            {[...subjAcc.entries()].sort((a, b) => a[1].c / a[1].t - b[1].c / b[1].t).map(([subj, m]) => {
              const p = Math.round((m.c / m.t) * 100);
              return (
                <li key={subj}>
                  <div className="flex justify-between text-[14px]"><span className="flex items-center gap-1.5"><SubjectDot id={subj as never} />{SUBJECT[subj as keyof typeof SUBJECT].name}</span><span className="tabular-nums text-muted">{m.c}/{m.t} · {p}%</span></div>
                  <div className="mt-1"><ProgressBar value={p} tone={p >= 70 ? "ok" : p >= 50 ? "accent" : "warn"} /></div>
                </li>
              );
            })}
          </ul>
        ))}
        {more === "recent" && (!attempts.length ? <p className="text-muted">{t("No attempts yet.", "अभी तक कोई प्रयास नहीं।")}</p> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>{t("Test", "टेस्ट")}</th><th>{t("Date", "तारीख")}</th><th className="text-right">{t("Score", "स्कोर")}</th></tr></thead>
              <tbody>
                {attempts.slice(0, 10).map((a, i) => (
                  <tr key={i}>
                    <td>{a.kind.replace("govt-", "")}</td>
                    <td className="whitespace-nowrap text-muted">{new Date(a.createdAt).toLocaleDateString()}</td>
                    <td className="text-right tabular-nums">{a.answers?.marks !== undefined ? `${a.answers.marks}/${a.total}` : `${a.score}/${a.total}`} <Badge tone={a.percent >= 70 ? "ok" : a.percent >= 50 ? "warn" : "bad"}>{a.percent}%</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        {more === "tips" && <ol className="space-y-2">{exam.tips.map((x, i) => <li key={i} className="flex gap-3 text-[15px]"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/10 text-[12px] font-bold text-accent">{i + 1}</span><span>{L(x)}</span></li>)}</ol>}
      </Sec>
    </div>
  );
}
