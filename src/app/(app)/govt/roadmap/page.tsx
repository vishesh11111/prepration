"use client";
import Link from "next/link";
import clsx from "clsx";
import { Badge, Card, ErrorText, Loading, PageHeader, ProgressBar } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { useL } from "@/components/govt/GovtLang";
import { SubjectDot, localToday, useGovt } from "@/components/govt/common";
import { EXAM } from "@/content/govt/exams";
import { LESSON_STEPS } from "@/content/govt/lessons";
import { SUBJECT, TOPIC } from "@/content/govt/topics";
import { roadmap } from "@/lib/govt/coach";
import { planDay } from "@/lib/govt/plan";
import { prettyDate } from "@/lib/schedule/dates";

export default function RoadmapPage() {
  const t = useT();
  const L = useL();
  const g = useGovt();
  if (!g.data) return g.error ? <ErrorText error={g.error} /> : <Loading />;
  const s = g.data.settings;
  if (!s) return <Card><p className="text-sm">{t("Create your plan first.", "पहले अपना प्लान बनाएँ।")}</p><Link className="text-sm text-accent underline" href="/govt">{t("Go to Govt exam prep", "सरकारी परीक्षा तैयारी पर जाएँ")}</Link></Card>;
  const today = localToday();
  const phases = roadmap(s, today, g.done);
  const todayTopic = planDay(s, today)?.topicIds[0];
  const learned = (id: string) => [...g.done].some((x) => x.includes(`|learn|${id}`));

  return (
    <div className="space-y-4">
      <PageHeader title={t(`My roadmap — ${EXAM[s.exam].short}`, `मेरा रोडमैप — ${EXAM[s.exam].short}`)}
        subtitle={t("The whole journey from today to selection, phase by phase. Each topic opens a step-by-step lesson. Follow the order — the most important subjects come first.", "आज से चयन तक की पूरी यात्रा, चरण-दर-चरण। हर टॉपिक एक क़दम-दर-क़दम पाठ खोलता है। क्रम से चलें — सबसे ज़रूरी विषय पहले।")} />
      <ol className="relative space-y-4 border-l-2 border-border pl-6">
        {phases.map((p) => (
          <li key={p.id} className="relative">
            <span className={clsx("absolute -left-[33px] top-3 grid h-5 w-5 place-items-center rounded-full text-[10px] ring-4 ring-bg", p.status === "done" ? "bg-ok text-white" : p.status === "current" ? "bg-accent text-accent-fg" : "bg-panel-2 text-muted")}>{p.status === "done" ? "✓" : ""}</span>
            <Card className={clsx(p.status === "current" && "border-accent/50 shadow-md")} listen={false}
              title={<span className="flex flex-wrap items-center gap-2">{t(p.title, p.hi)} {p.status === "current" && <Badge tone="accent">{t("You are here", "आप यहाँ हैं")}</Badge>}</span>}
              actions={<span className="text-xs text-muted">{prettyDate(p.from)}{p.to !== p.from ? ` → ${prettyDate(p.to)}` : ""}</span>}>
              <p className="text-sm text-muted">{L(p.goal)}</p>
              {p.subjects.length > 0 && (
                <>
                  <div className="mt-2 flex items-center gap-2 text-xs"><span className="text-muted">{t("Topics learned", "पढ़े गए टॉपिक")}</span><div className="flex-1"><ProgressBar value={p.progress} tone="ok" /></div><span className="tabular-nums">{p.progress}%</span></div>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {p.subjects.map((sub) => (
                      <div key={sub.id}>
                        <div className="mb-1 flex items-center gap-1.5 text-sm font-semibold"><SubjectDot id={sub.id} />{SUBJECT[sub.id].name}</div>
                        <ul className="space-y-0.5">
                          {sub.topics.map((id) => (
                            <li key={id}>
                              <Link href={`/govt/learn/${id}`} className={clsx("flex items-center gap-2 rounded-md px-1.5 py-1 text-[13px] hover:bg-panel-2", id === todayTopic && "bg-accent/10 font-medium text-accent")}>
                                <span className={clsx("grid h-4 w-4 shrink-0 place-items-center rounded-full text-[9px]", learned(id) ? "bg-ok text-white" : "ring-1 ring-border")}>{learned(id) ? "✓" : ""}</span>
                                <span className="min-w-0 flex-1 truncate">{TOPIC[id]!.name}</span>
                                <span className="shrink-0 text-[11px] text-muted">{LESSON_STEPS[id]?.length ?? 0} {t("steps", "चरण")}</span>
                                {id === todayTopic && <Badge tone="accent">{t("Today", "आज")}</Badge>}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </>
              )}
              <ul className="mt-3 space-y-1 text-[13px]">{p.checklist.map((x, i) => <li key={i} className="flex gap-2"><span className="text-accent">✔</span>{L(x)}</li>)}</ul>
            </Card>
          </li>
        ))}
      </ol>
      <Card title={t("Daily routine (about 2 hours)", "रोज़ की दिनचर्या (लगभग 2 घंटे)")}>
        <ol className="grid gap-2 text-[13px] sm:grid-cols-2">
          {[
            t("45 min — today's lesson: go through the steps in order; ask the AI teacher where unclear", "45 मिनट — आज का पाठ: चरण क्रम से; जहाँ समझ न आए AI शिक्षक से पूछें"),
            t("15 min — practice quiz on the same topic, read every explanation", "15 मिनट — उसी टॉपिक की अभ्यास क्विज़, हर व्याख्या पढ़ें"),
            t("25 min — aptitude drill (quant + reasoning) for bank exams/GATE", "25 मिनट — अभियोग्यता अभ्यास (क्वांट + रीज़निंग)"),
            t("15 min — spaced revision of older topics", "15 मिनट — पुराने टॉपिक का दोहराव"),
            t("Every 3rd day: subject tests · every 7th day: weekly exam", "हर 3 दिन: विषय टेस्ट · हर 7 दिन: साप्ताहिक परीक्षा"),
            t("15 min daily — read one newspaper editorial (English + banking awareness)", "रोज़ 15 मिनट — एक संपादकीय पढ़ें (अंग्रेज़ी + बैंकिंग जागरूकता)"),
          ].map((x, i) => <li key={i} className="flex gap-2 rounded-lg bg-panel-2 p-2"><span className="font-semibold text-accent">{i + 1}.</span>{x}</li>)}
        </ol>
      </Card>
    </div>
  );
}
