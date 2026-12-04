"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import clsx from "clsx";
import { Badge, Button, Card, ErrorText, Field, Input, Loading, PageHeader, ProgressBar, Select, Stat } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { KindBadge, SubjectDot, localToday, taskHref, useGovt } from "@/components/govt/common";
import { EXAM, EXAMS, type ExamId } from "@/content/govt/exams";
import { SUBJECT, TOPIC } from "@/content/govt/topics";
import { courseInfo, planDay, planRange, topicStats, type GovtSettings } from "@/lib/govt/plan";
import { checkEligibility } from "@/lib/govt/eligibility";
import { coachNotes, readiness } from "@/lib/govt/coach";
import { DEFAULT_PROFILE, EligibilityCards, ProfileForm, RecommendedPath } from "@/components/govt/Profile";
import { addDays, diffDays, prettyDate } from "@/lib/schedule/dates";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function Setup({ initial, onSave, onCancel }: { initial?: GovtSettings | null; onSave: (s: GovtSettings) => Promise<void>; onCancel?: () => void }) {
  const t = useT();
  const [step, setStep] = useState(initial ? 3 : 1);
  const [s, setS] = useState<GovtSettings>(initial ?? { exam: "ibps-so-it", start: localToday(), restDay: null, pace: 1, hours: 5, profile: DEFAULT_PROFILE });
  const profile = s.profile ?? DEFAULT_PROFILE;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>();
  const eligible = checkEligibility(profile, localToday()).filter((e) => e.status !== "not-eligible").map((e) => e.examId);
  const r = courseInfo(s);
  const short = s.examDate && r.ends > s.examDate;
  const steps = [t("Your profile", "आपकी प्रोफ़ाइल"), t("Eligibility & target", "पात्रता और लक्ष्य"), t("Dates & pace", "तारीख और गति")];
  return (
    <Card title={t("Build your personal preparation plan", "अपना व्यक्तिगत तैयारी प्लान बनाएँ")}>
      <ol className="mb-4 flex flex-wrap gap-2 text-xs">
        {steps.map((x, i) => <li key={x}><button onClick={() => setStep(i + 1)} className={clsx("rounded-full px-3 py-1 ring-1", step === i + 1 ? "bg-accent text-accent-fg ring-accent" : step > i + 1 ? "bg-ok/10 text-ok ring-ok/40" : "ring-border")}>{i + 1}. {x}</button></li>)}
      </ol>
      {step === 1 && (
        <>
          <p className="mb-3 text-sm text-muted">{t("Tell me about yourself — I'll check which exams you can take and plan around your eligibility.", "अपने बारे में बताइए — मैं जाँचूँगा कि आप कौन-सी परीक्षाएँ दे सकते हैं।")}</p>
          <ProfileForm value={profile} onChange={(p) => setS({ ...s, profile: p })} />
          <Button className="mt-4" onClick={() => setStep(2)}>{t("Next: check eligibility", "आगे: पात्रता जाँचें")} →</Button>
        </>
      )}
      {step === 2 && (
        <>
          <EligibilityCards profile={profile} today={localToday()} compact />
          <h3 className="mb-2 mt-4 text-sm font-semibold">{t("Recommended path for you", "आपके लिए सुझाया गया रास्ता")}</h3>
          <RecommendedPath profile={profile} />
          <Field label={t("Your main target exam (the daily plan follows it)", "आपकी मुख्य लक्ष्य परीक्षा (रोज़ का प्लान इसी पर चलेगा)")}>
            <Select value={s.exam} onChange={(e) => setS({ ...s, exam: e.target.value as ExamId })}>
              {EXAMS.filter((e) => eligible.includes(e.id)).map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </Select>
          </Field>
          <div className="mt-4 flex gap-2"><Button variant="secondary" onClick={() => setStep(1)}>← {t("Back", "पीछे")}</Button><Button onClick={() => setStep(3)}>{t("Next: dates", "आगे: तारीख")} →</Button></div>
        </>
      )}
      {step === 3 && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t("Start date", "शुरुआत की तारीख")}><Input type="date" value={s.start} onChange={(e) => setS({ ...s, start: e.target.value })} /></Field>
            <Field label={s.exam === "ibps-so-it" ? t("Prelims date (expected)", "प्रीलिम्स की तारीख (संभावित)") : t("Exam date (expected)", "परीक्षा की तारीख (संभावित)")} hint={EXAM[s.exam].timeline}><Input type="date" value={s.examDate ?? ""} onChange={(e) => setS({ ...s, examDate: e.target.value || undefined })} /></Field>
            {s.exam === "ibps-so-it" && <Field label={t("Mains date (expected)", "मेन्स की तारीख (संभावित)")} hint={t("Optional. After Prelims the timetable switches to Mains mode.", "वैकल्पिक। प्रीलिम्स के बाद समय-सारणी मेन्स मोड में बदल जाती है।")}><Input type="date" value={s.mainsDate ?? ""} onChange={(e) => setS({ ...s, mainsDate: e.target.value || undefined })} /></Field>}
            <Field label={t("Study hours per day", "रोज़ पढ़ाई के घंटे")} hint={t("Your daily timetable is planned for exactly this many hours (plus short breaks).", "आपकी रोज़ की समय-सारणी ठीक इतने घंटों की बनेगी (छोटे ब्रेक अलग)।")}>
              <Select value={s.hours ?? 5} onChange={(e) => setS({ ...s, hours: Number(e.target.value) as 4 | 5 | 6 })}>
                <option value={4}>{t("4 hours a day", "रोज़ 4 घंटे")}</option>
                <option value={5}>{t("5 hours a day (recommended)", "रोज़ 5 घंटे (सुझाया गया)")}</option>
                <option value={6}>{t("6 hours a day", "रोज़ 6 घंटे")}</option>
              </Select>
            </Field>
            <Field label={t("Pace", "गति")} hint={t("Fast track = 2 new topics a day (about 3 h/day).", "फ़ास्ट ट्रैक = रोज़ 2 नए टॉपिक (लगभग 3 घंटे/दिन)।")}>
              <Select value={s.pace ?? 1} onChange={(e) => setS({ ...s, pace: Number(e.target.value) as 1 | 2 })}>
                <option value={1}>{t("Normal — 1 topic/day (~2 h/day)", "सामान्य — रोज़ 1 टॉपिक (~2 घंटे)")}</option>
                <option value={2}>{t("Fast track — 2 topics/day (~3 h/day)", "फ़ास्ट ट्रैक — रोज़ 2 टॉपिक (~3 घंटे)")}</option>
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
            {short && " " + t("That is after your exam date — choose Fast track or an earlier start.", "यह परीक्षा के बाद है — फ़ास्ट ट्रैक या पहले शुरुआत चुनें।")}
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

export default function GovtDashboard() {
  const t = useT();
  const g = useGovt();
  const [editing, setEditing] = useState(false);
  const today = localToday();
  const s = g.data?.settings ?? null;

  const view = useMemo(() => {
    if (!s) return null;
    const todayPlan = planDay(s, today);
    const upcoming = planRange(s, addDays(today, 1), addDays(today, 14));
    const past = planRange(s, s.start, addDays(today, -1));
    const pastTasks = past.flatMap((d) => d.tasks);
    const backlog = pastTasks.filter((x) => !g.done.has(x.id));
    const doneCount = pastTasks.length - backlog.length + (todayPlan?.tasks.filter((x) => g.done.has(x.id)).length ?? 0);
    const totalSoFar = pastTasks.length + (todayPlan?.tasks.length ?? 0);
    return { todayPlan, upcoming, backlog, doneCount, totalSoFar, round: courseInfo(s) };
  }, [s, today, g.data]); // eslint-disable-line react-hooks/exhaustive-deps

  if (g.error) return <ErrorText error={g.error} />;
  if (!g.data) return <Loading />;

  const header = <PageHeader title={t("Government exam preparation", "सरकारी परीक्षा की तैयारी")} subtitle={t("Your personal plan for the exams you are eligible for — daily lessons like a book, quizzes, a test for each subject every 3 days and a weekly exam every 7 days.", "जिन परीक्षाओं के लिए आप पात्र हैं, उनका आपका व्यक्तिगत प्लान — किताब जैसे रोज़ के पाठ, क्विज़, हर 3 दिन पर हर विषय का अलग टेस्ट और हर 7 दिन पर साप्ताहिक परीक्षा।")}
    actions={<><Link className="inline-flex h-9 items-center rounded-md border border-border bg-panel px-3.5 text-sm font-medium hover:bg-panel-2" href="/govt/syllabus">{t("Syllabus & weightage", "सिलेबस और वेटेज")}</Link>{s && <Button variant="secondary" onClick={() => setEditing(true)}>{t("Change plan", "प्लान बदलें")}</Button>}</>} />;

  if (!s || editing) return <div>{header}<Setup initial={s} onSave={async (x) => { await g.saveSettings(x); setEditing(false); }} onCancel={s ? () => setEditing(false) : undefined} /></div>;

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

  return (
    <div className="space-y-4">
      {header}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card title={<>👩‍🏫 {t("Your teacher says", "आपके शिक्षक की सलाह")}</>} listen={false}>
          <ul className="space-y-2">
            {notes.map((n, i) => (
              <li key={i} className={clsx("rounded-lg border p-2.5 text-[13.5px] leading-relaxed", NOTE_TONE[n.tone])}>
                {t(n.en, n.hi)} {n.href && <Link href={n.href} className="font-medium text-accent underline">{t("Open", "खोलें")} →</Link>}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Link href="/govt/roadmap" className="rounded-md border border-border px-3 py-1.5 hover:bg-panel-2">🗺 {t("My roadmap", "मेरा रोडमैप")}</Link>
            <Link href="/govt/eligibility" className="rounded-md border border-border px-3 py-1.5 hover:bg-panel-2">🪪 {t("Eligibility & age", "पात्रता और आयु")}</Link>
          </div>
        </Card>
        <Card title={t("Selection readiness", "चयन की तैयारी")} listen={false}>
          <div className="flex items-end gap-2"><span className="text-4xl font-bold tabular-nums">{ready.score}</span><span className="pb-1 text-sm text-muted">/ 100</span><Badge tone={ready.level.tone} className="mb-1.5 ml-auto">{t(ready.level.en, ready.level.hi)}</Badge></div>
          <div className="mt-2"><ProgressBar value={ready.score} tone={ready.score >= 60 ? "ok" : ready.score >= 40 ? "accent" : "warn"} /></div>
          <dl className="mt-3 space-y-1 text-xs">
            <div className="flex justify-between"><dt className="text-muted">{t("Syllabus covered (by weightage)", "सिलेबस पूरा (वेटेज अनुसार)")}</dt><dd className="tabular-nums">{ready.coverage}%</dd></div>
            <div className="flex justify-between"><dt className="text-muted">{t(`Test accuracy (last ${ready.testsTaken} tests)`, `टेस्ट सटीकता (पिछले ${ready.testsTaken})`)}</dt><dd className="tabular-nums">{ready.accuracy}%</dd></div>
            <div className="flex justify-between"><dt className="text-muted">{t("Consistency (last 14 days)", "नियमितता (पिछले 14 दिन)")}</dt><dd className="tabular-nums">{ready.consistency}%</dd></div>
          </dl>
          <p className="mt-2 text-[11px] leading-snug text-muted">{t("Built only from your own progress. Aim for 75+: full syllabus done and 65–70%+ in timed mocks. No app can guarantee selection — cut-offs change every year — but this level puts you in the safe zone.", "सिर्फ़ आपकी प्रगति से बना। 75+ का लक्ष्य रखें: पूरा सिलेबस और समयबद्ध मॉक में 65–70%+। कोई ऐप चयन की गारंटी नहीं दे सकता — कट-ऑफ़ हर साल बदलते हैं — पर यह स्तर आपको सुरक्षित क्षेत्र में रखता है।")}</p>
        </Card>
      </div>
      <div className="grid grid-cols-2 gap-2 @3xl:grid-cols-4">
        <Stat label={t("Target exam", "लक्ष्य परीक्षा")} value={exam.short} hint={daysLeft !== null ? (daysLeft >= 0 ? t(`${daysLeft} days left`, `${daysLeft} दिन बाकी`) : t("Exam date passed", "परीक्षा की तारीख निकल गई")) : t("Add an exam date for a countdown", "उल्टी गिनती के लिए परीक्षा तारीख जोड़ें")} />
        <Stat label={t("Day of plan", "प्लान का दिन")} value={v.todayPlan ? `${v.todayPlan.n} / ${v.round.total}` : "—"} hint={t(`Course: ${v.round.total} study days — ${v.round.learnDays} learning, ${v.round.revisionDays} revision, ${v.round.mockDays} mocks (till ${prettyDate(v.round.ends)})`, `कोर्स: ${v.round.total} दिन (${prettyDate(v.round.ends)} तक)`)} />
        <div className="rounded-lg border border-border bg-panel p-3">
          <div className="text-xs text-muted">{t("Tasks completed so far", "अब तक पूरे काम")}</div>
          <div className="mt-1 text-xl font-semibold tabular-nums">{v.doneCount} / {v.totalSoFar}</div>
          <div className="mt-1.5"><ProgressBar value={pct} tone={pct >= 80 ? "ok" : "accent"} /></div>
        </div>
        <Stat label={t("Average test score", "टेस्ट का औसत स्कोर")} value={avg === null ? "—" : `${avg}%`} hint={t(`${tests.length} subject/weekly tests taken`, `${tests.length} विषय/साप्ताहिक टेस्ट दिए`)} />
      </div>

      <Link href="/govt/timetable" className="flex items-center gap-4 rounded-2xl border-2 border-accent/40 bg-gradient-to-r from-accent/10 to-transparent p-4 transition hover:border-accent">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent text-2xl text-accent-fg">🗓️</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold">{t(`Open today's timetable — ${s.hours ?? 5} hours: Prelims + Mains, step by step`, `आज की समय-सारणी खोलें — ${s.hours ?? 5} घंटे: प्रीलिम्स + मेन्स`)}</span>
          <span className="block text-sm text-muted">{t("Half the time for Prelims (revision, English, Reasoning, Quant, PK speed), half for Mains (revision, the new chapter lesson by lesson, quiz, tests). Numbered steps with clock times.", "आधा समय प्रीलिम्स (दोहराव, अंग्रेज़ी, रीज़निंग, क्वांट, PK), आधा मेन्स (दोहराव, नया अध्याय, क्विज़, टेस्ट)।")}</span>
        </span>
        <span className="text-xl text-accent">→</span>
      </Link>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <Card title={<>{t("Today", "आज")} · {prettyDate(today)} {v.todayPlan?.weekly && <Badge tone="bad">{t("Weekly exam day", "साप्ताहिक परीक्षा दिवस")}</Badge>} {v.todayPlan?.sectional && <Badge tone="warn">{t("Subject tests today", "आज विषय टेस्ट")}</Badge>}</>} listen={false}>
            {!v.todayPlan ? (
              <p className="text-sm text-muted">{today < s.start ? t(`Your plan starts on ${prettyDate(s.start)}.`, `आपका प्लान ${prettyDate(s.start)} से शुरू होगा।`) : t("Rest day — relax, or clear any backlog below.", "छुट्टी का दिन — आराम करें, या नीचे का बचा काम पूरा करें।")}</p>
            ) : (
              <ul className="space-y-2">
                {v.todayPlan.tasks.map((x) => {
                  const done = g.done.has(x.id);
                  return (
                    <li key={x.id} className={clsx("flex flex-wrap items-center gap-2 rounded-lg border p-2.5", done ? "border-ok/40 bg-ok/5" : "border-border")}>
                      <input type="checkbox" className="h-4 w-4" checked={done} onChange={(e) => g.toggle(x.id, e.target.checked)} aria-label={t("Mark done", "पूरा हुआ")} />
                      <KindBadge kind={x.kind} />
                      {x.subject && <SubjectDot id={x.subject} />}
                      <span className={clsx("min-w-0 flex-1 text-sm", done && "text-muted line-through")}>{t(x.title, x.hi)}</span>
                      <span className="text-xs text-muted">~{x.minutes} min{x.test ? ` · ${x.test.topics.reduce((n, q) => n + q.n, 0)} Q` : ""}</span>
                      <Link href={taskHref(x)} className="rounded-md bg-accent px-2.5 py-1 text-xs font-medium text-accent-fg hover:opacity-90">{x.kind === "learn" ? t("Open notes", "नोट्स खोलें") : t("Start", "शुरू करें")}</Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {v.backlog.length > 0 && (
            <Card title={<>{t("Pending from earlier days", "पिछले दिनों का बचा काम")} <Badge tone="warn">{v.backlog.length}</Badge></>} listen={false}>
              <ul className="max-h-64 space-y-1 overflow-y-auto">
                {v.backlog.slice(-20).reverse().map((x) => (
                  <li key={x.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="h-4 w-4" checked={false} onChange={() => g.toggle(x.id, true)} aria-label={t("Mark done", "पूरा हुआ")} />
                    <span className="w-20 shrink-0 text-xs text-muted">{prettyDate(x.date)}</span>
                    <KindBadge kind={x.kind} />
                    <Link href={taskHref(x)} className="min-w-0 flex-1 truncate hover:text-accent hover:underline">{t(x.title, x.hi)}</Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card title={t("Next 14 days", "अगले 14 दिन")} listen={false}>
            <div className="grid gap-2 sm:grid-cols-2">
              {v.upcoming.map((d) => (
                <div key={d.date} className={clsx("rounded-lg border p-2.5", d.weekly ? "border-rose-400/50 bg-rose-500/5" : d.sectional ? "border-amber-400/50 bg-amber-500/5" : "border-border")}>
                  <div className="flex items-center justify-between text-xs text-muted"><span>{prettyDate(d.date)}</span><span>{t(`Day ${d.n}`, `दिन ${d.n}`)}</span></div>
                  {d.topicId && <div className="mt-1 flex items-center gap-1.5 text-sm font-medium"><SubjectDot id={TOPIC[d.topicId]!.subject} />{TOPIC[d.topicId]!.name}</div>}
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {d.tasks.filter((x) => x.kind === "sectional" || x.kind === "weekly" || x.kind === "mock").map((x) => <Link key={x.id} href={taskHref(x)}><KindBadge kind={x.kind} />{x.subject && <span className="ml-1 text-[11px] text-muted">{SUBJECT[x.subject].name}</span>}</Link>)}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title={t("Practice anytime", "कभी भी अभ्यास करें")} listen={false}>
            <div className="grid gap-2">
              <Link href="/govt/test?mock=1" className="rounded-lg border border-rose-400/50 bg-rose-500/5 p-3 text-sm hover:bg-rose-500/10">🎯 <b>{t("Full-length mock test", "पूरा मॉक टेस्ट")}</b><div className="text-xs text-muted">{t("All topics in exam proportion, timed, with negative marking", "सभी टॉपिक परीक्षा के अनुपात में, समयबद्ध, नेगेटिव मार्किंग के साथ")}</div></Link>
              <Link href="/govt/syllabus" className="rounded-lg border border-border p-3 text-sm hover:bg-panel-2">📚 <b>{t("Practise any topic", "कोई भी टॉपिक अभ्यास करें")}</b><div className="text-xs text-muted">{t("Open the syllabus and pick a topic", "सिलेबस खोलें और टॉपिक चुनें")}</div></Link>
            </div>
          </Card>

          <Card title={t("Weak topics (below 60%)", "कमज़ोर टॉपिक (60% से कम)")} listen={false}>
            {!weak.length ? <p className="text-sm text-muted">{t("No weak topics yet — take some tests and they will appear here.", "अभी कोई कमज़ोर टॉपिक नहीं — टेस्ट दें, यहाँ दिखेंगे।")}</p> : (
              <ul className="space-y-1.5">
                {weak.slice(0, 8).map((w) => (
                  <li key={w.topicId} className="flex items-center gap-2 text-sm">
                    <SubjectDot id={TOPIC[w.topicId]!.subject} />
                    <Link href={`/govt/learn/${w.topicId}`} className="min-w-0 flex-1 truncate hover:text-accent hover:underline">{TOPIC[w.topicId]!.name}</Link>
                    <Badge tone="bad">{w.percent}%</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title={t("Accuracy by subject", "विषय अनुसार सटीकता")} listen={false}>
            {!subjAcc.size ? <p className="text-sm text-muted">{t("Appears after your first quiz.", "पहली क्विज़ के बाद दिखेगा।")}</p> : (
              <ul className="space-y-2">
                {[...subjAcc.entries()].sort((a, b) => a[1].c / a[1].t - b[1].c / b[1].t).map(([subj, m]) => {
                  const p = Math.round((m.c / m.t) * 100);
                  return (
                    <li key={subj}>
                      <div className="flex justify-between text-xs"><span className="flex items-center gap-1.5"><SubjectDot id={subj as never} />{SUBJECT[subj as keyof typeof SUBJECT].name}</span><span className="tabular-nums text-muted">{m.c}/{m.t} · {p}%</span></div>
                      <div className="mt-1"><ProgressBar value={p} tone={p >= 70 ? "ok" : p >= 50 ? "accent" : "warn"} /></div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card title={t("Recent tests", "हाल के टेस्ट")} listen={false}>
            {!attempts.length ? <p className="text-sm text-muted">{t("No attempts yet.", "अभी तक कोई प्रयास नहीं।")}</p> : (
              <ul className="space-y-1.5 text-sm">
                {attempts.slice(0, 10).map((a, i) => (
                  <li key={i} className="flex items-center justify-between gap-2">
                    <span className="truncate">{a.kind.replace("govt-", "")} · <span className="text-muted">{new Date(a.createdAt).toLocaleDateString()}</span></span>
                    <span className="tabular-nums">{a.answers?.marks !== undefined ? `${a.answers.marks}/${a.total}` : `${a.score}/${a.total}`} <Badge tone={a.percent >= 70 ? "ok" : a.percent >= 50 ? "warn" : "bad"}>{a.percent}%</Badge></span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title={t(`${exam.short}: what to focus on`, `${exam.short}: किस पर ध्यान दें`)} listen={false}>
            <ul className="space-y-1.5 text-[13px]">{exam.tips.map((x, i) => <li key={i} className="flex gap-2"><span className="text-accent">▸</span>{x}</li>)}</ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
