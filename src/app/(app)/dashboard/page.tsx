"use client";
import Link from "next/link";
import { useApi } from "@/lib/client";
import type { DayResponse } from "@/lib/planTypes";
import { Badge, Card, ErrorText, LinkButton, Loading, PageHeader, ProgressBar, Stat, minutesLabel } from "@/components/ui";
import { prettyDate } from "@/lib/schedule/dates";
import { MONTHS } from "@/content/curriculum";
import { ListenButton } from "@/components/Speak";
import { usePrefs, useT } from "@/components/Prefs";
import { planDaySpeech } from "@/lib/daySpeech";

type Progress = {
  progressPercent: number; readiness: number; levelCounts: Record<string, number>; levelLabels: Record<string, string>;
  weak: { id: string; title: string; score: number }[]; totals: { scheduledDone: number; actualLogged: number; timer: number; studyDays: number };
  career: { applications: number; mockInterviews: number; cvEn: boolean; linkedin: boolean };
};
type Profile = { fullName: string; headline: string };

export default function Dashboard() {
  const { data: plan, error } = useApi<DayResponse>("/api/plan?view=day");
  const { data: prog } = useApi<Progress>("/api/progress");
  const { data: profile } = useApi<Profile>("/api/profile");
  const t = useT();
  const { prefs } = usePrefs();
  if (error) return <ErrorText error={error} />;
  if (!plan) return <Loading />;
  const month = MONTHS.find((m) => m.n === Math.min(plan.currentMonth, 10));
  const day = plan.day;
  const doneMandatory = day ? day.items.filter((i) => i.kind === "task" && i.mandatory && plan.doneTaskKeys[i.key]).reduce((a, i) => a + i.minutes, 0) : 0;

  return (
    <div className="space-y-5">
      <PageHeader title={`${t("Welcome back", "फिर से स्वागत है")}${profile ? `, ${profile.fullName.split(" ")[0]}` : ""}`} subtitle={profile?.headline} actions={<><LinkButton href="/flashcards">{t("Flashcards", "फ़्लैशकार्ड")}</LinkButton><LinkButton href="/calendar">{t("Study calendar", "पढ़ाई कैलेंडर")}</LinkButton><LinkButton href="/today" variant="primary">{t("Open today's plan", "आज का प्लान खोलें")}</LinkButton></>} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t("Curriculum completed", "सिलेबस पूरा")} value={`${plan.progressPercent}%`} hint="by planned learning minutes" />
        <Stat label={t("Career readiness", "करियर तैयारी")} value={prog ? `${prog.readiness}/100` : "…"} hint="weighted checklist, not a prediction" />
        <Stat label={t("Behind original plan", "प्लान से पीछे")} value={plan.behind ? minutesLabel(plan.behind) : "On track"} hint={plan.extensionDays ? `+${plan.extensionDays} extension days` : `ends ${prettyDate(plan.programmeEnd)}`} />
        <Stat label={t("Study days with records", "पढ़ाई वाले दिन")} value={prog?.totals.studyDays ?? "…"} hint={prog ? `${minutesLabel(prog.totals.actualLogged)} logged` : undefined} />
      </div>
      <div className="grid gap-4 @3xl:grid-cols-2">
        <Card listen={false} title={t("Today — aaj ka plan", "आज का प्लान")} actions={day ? <><ListenButton variant="solid" label="Listen" labelHi="सुनें" getText={() => planDaySpeech(day, plan.doneTaskKeys, prefs.lang)} /><Badge tone="accent">Day {day.dayNumber}</Badge></> : undefined}>
          {day ? (
            <>
              <p className="text-sm font-medium">{day.objective}</p>
              <div className="mt-3"><ProgressBar value={(doneMandatory / 240) * 100} tone="ok" /></div>
              <p className="mt-1 text-xs text-muted">{minutesLabel(doneMandatory)} of 4 h mandatory done · optional available: {minutesLabel(day.totals.optional)}</p>
              <ul className="mt-3 space-y-1 text-sm">
                {day.items.filter((i) => i.kind === "task" && i.mandatory).slice(0, 6).map((i) => (
                  <li key={i.key} className="flex gap-2"><span className="w-24 shrink-0 font-mono text-xs text-muted">{i.start}</span><span className={plan.doneTaskKeys[i.key] ? "line-through text-muted" : ""}>{i.kind === "task" ? i.title : ""}</span></li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-muted">No study scheduled today. {plan.next && <Link href={`/schedule/${plan.next}`} className="text-accent underline">Next: {prettyDate(plan.next)}</Link>}</p>
          )}
        </Card>
        <Card title={`Current phase — Month ${plan.currentMonth > 10 ? "Extension" : plan.currentMonth}`}>
          <p className="text-sm font-medium">{month?.title}</p>
          <p className="mt-1 text-sm text-muted">{month?.goal}</p>
          <ul className="mt-2 list-disc pl-4 text-sm text-muted">{month?.deliverables.slice(0, 4).map((d) => <li key={d}>{d}</li>)}</ul>
          <div className="mt-3 flex flex-wrap gap-2"><LinkButton href="/curriculum">Curriculum</LinkButton><LinkButton href={`/skill-gap?month=${plan.currentMonth}`}>Diagnostic</LinkButton></div>
        </Card>
        <Card title={t("Mastery", "महारत")}>
          {prog ? (
            <div className="space-y-1 text-sm">
              {Object.entries(prog.levelLabels).map(([k, label]) => (
                <div key={k} className="flex justify-between"><span>{label}</span><span className="tabular-nums">{prog.levelCounts[k] ?? 0}</span></div>
              ))}
            </div>
          ) : <Loading />}
          <p className="mt-2 text-xs text-muted">A topic becomes Competent only with assessment + practical evidence.</p>
        </Card>
        <Card title={t("Weak topics to revise", "कमज़ोर टॉपिक — दोहराएँ")}>
          {prog?.weak.length ? (
            <ul className="space-y-1 text-sm">{prog.weak.slice(0, 6).map((w) => <li key={w.id}><Link className="text-accent underline" href={`/lessons/${w.id}`}>{w.title}</Link> <span className="text-muted">({w.score}%)</span></li>)}</ul>
          ) : <p className="text-sm text-muted">No weak topics detected yet. Take quizzes to get feedback.</p>}
          <div className="mt-3"><LinkButton href="/revision">Revision centre</LinkButton></div>
        </Card>
      </div>
    </div>
  );
}
