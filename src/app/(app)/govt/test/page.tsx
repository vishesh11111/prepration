"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import clsx from "clsx";
import { api } from "@/lib/client";
import { Badge, Button, Card, ErrorText, Loading, PageHeader } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { useAskAI } from "@/components/SelectionTools";
import { KindBadge, localToday, useGovt } from "@/components/govt/common";
import { EXAM } from "@/content/govt/exams";
import { TOPIC } from "@/content/govt/topics";
import type { GovtQuestion } from "@/content/govt/questions";
import { buildTest, findTask, mockTask, scoreTest, type GovtTask, planExams } from "@/lib/govt/plan";
import { seriesTask } from "@/lib/govt/series";
import { QKIND_LABEL } from "@/content/govt/packs/types";

/** Question text: first line as the question, the rest (statements, lists, code) as a formatted block. */
function QText({ q, small }: { q: GovtQuestion; small?: boolean }) {
  const [head, ...rest] = q.q.split("\n");
  const body = rest.join("\n");
  return (
    <div className={small ? "text-sm font-medium" : "text-[15px] font-medium leading-relaxed"}>
      <p>{head}</p>
      {body && (q.kind === "output"
        ? <pre className="mt-2 overflow-x-auto rounded-lg bg-panel-2 p-3 font-mono text-[13px] leading-6">{body}</pre>
        : <div className="mt-2 whitespace-pre-line rounded-lg bg-panel-2 p-3 text-[14px] leading-7">{body}</div>)}
    </div>
  );
}

type Phase = "intro" | "running" | "done";

export default function GovtTestPage() {
  const t = useT();
  const sp = useSearchParams();
  const g = useGovt();
  const { openAsk } = useAskAI();
  const s = g.data?.settings;
  // one stable id per visit for free practice / mocks (so refetching data never reshuffles the questions)
  const [nonce] = useState(() => Date.now().toString(36));

  // which test: a planned task (?id=), free topic practice (?topic=) or an on-demand mock (?mock=1)
  const task = useMemo<GovtTask | null>(() => {
    const id = sp.get("id"), topic = sp.get("topic");
    if (topic && TOPIC[topic]) return { id: `free|practice|${topic}|${nonce}`, date: localToday(), kind: "practice", title: `Practice: ${TOPIC[topic].name}`, hi: `अभ्यास: ${TOPIC[topic].name}`, subject: TOPIC[topic].subject, topicIds: [topic], minutes: 12, test: { topics: [{ topicId: topic, n: 10 }], minutes: 12, negative: 0 } };
    if (!s) return null;
    if (sp.get("mock")) return mockTask(s, localToday(), `${localToday()}|mock|${nonce}`);
    if (id?.startsWith("series|")) return seriesTask(s, id);
    return id ? findTask(s, id) : null;
  }, [sp, s, nonce]);
  const questions = useMemo<GovtQuestion[]>(() => (task?.test ? buildTest(task.test, task.id) : []), [task]);

  const [phase, setPhase] = useState<Phase>("intro");
  const [chosen, setChosen] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const [cur, setCur] = useState(0);
  const [left, setLeft] = useState(0);
  const [saveErr, setSaveErr] = useState<unknown>();
  const submitted = useRef(false);

  const submit = async () => {
    if (submitted.current || !task?.test) return;
    submitted.current = true;
    setPhase("done");
    const r = scoreTest(questions, chosen, task.test.negative);
    try {
      await api("/api/govt", { body: { action: "attempt", taskId: task.id, kind: task.kind, score: r.correct, total: r.max, percent: r.percent, marks: r.marks, topicIds: [...new Set(questions.map((q) => q.topicId))], perTopic: r.perTopic, given: chosen } });
      g.mutate();
    } catch (e) { setSaveErr(e); }
  };

  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => setLeft((x) => { if (x <= 1) { clearInterval(id); void submit(); return 0; } return x - 1; }), 1000);
    return () => clearInterval(id);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  if (g.error) return <ErrorText error={g.error} />;
  if (!g.data) return <Loading />;
  if (!task || !task.test) return (
    <Card><p className="text-sm">{s ? t("This test is not part of your plan.", "यह टेस्ट आपके प्लान में नहीं है।") : t("Set up your plan first.", "पहले अपना प्लान बनाएँ।")}</p><Link href="/govt" className="mt-2 inline-block text-sm text-accent underline">{t("Go to the dashboard", "डैशबोर्ड पर जाएँ")}</Link></Card>
  );

  const neg = task.test.negative;
  const examName = s ? planExams(s).map((e) => EXAM[e].short).join(" + ") : "";
  const fmtT = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  const header = <PageHeader title={t(task.title, task.hi)} subtitle={<span className="flex flex-wrap items-center gap-2"><KindBadge kind={task.kind} />{examName}</span>} actions={<Link href="/govt" className="inline-flex h-9 items-center rounded-md border border-border bg-panel px-3.5 text-sm hover:bg-panel-2">← {t("Dashboard", "डैशबोर्ड")}</Link>} />;

  if (phase === "intro") return (
    <div className="mx-auto max-w-2xl space-y-4">
      {header}
      <Card title={t("Instructions", "निर्देश")}>
        <ul className="space-y-1.5 text-sm">
          <li>• {t(`${questions.length} questions · ${task.test.minutes} minutes`, `${questions.length} प्रश्न · ${task.test.minutes} मिनट`)}</li>
          <li>• {neg ? t(`Exam marking: +1 for correct, −${neg === 0.25 ? "0.25" : "0.33"} for wrong, 0 for unattempted.`, `मार्किंग: सही +1, गलत −${neg === 0.25 ? "0.25" : "0.33"}, छोड़ा 0।`) : t("No negative marking in this practice set.", "इस अभ्यास में नेगेटिव मार्किंग नहीं।")}</li>
          <li>• {t("Use 'Mark for review' for questions you want to revisit. The test submits automatically when time is up.", "जिन प्रश्नों पर लौटना है उन्हें 'रिव्यू के लिए चिह्नित' करें। समय ख़त्म होने पर टेस्ट अपने-आप जमा होगा।")}</li>
          <li>• {t("Topics", "टॉपिक")}: {[...new Set(questions.map((q) => TOPIC[q.topicId]?.name))].join(", ")}</li>
        </ul>
        <Button className="mt-4" onClick={() => { setLeft(task.test!.minutes * 60); setPhase("running"); }}>{t("Start test", "टेस्ट शुरू करें")}</Button>
      </Card>
    </div>
  );

  if (phase === "running") {
    const q = questions[cur]!;
    return (
      <div className="space-y-4">
        {header}
        <div className="grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_280px]">
          <Card>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted"><span>{t("Question", "प्रश्न")} {cur + 1} / {questions.length} · {TOPIC[q.topicId]?.name}</span><span className="flex gap-1.5">{q.kind && q.kind !== "mcq" && <span className="rounded-md bg-accent/10 px-1.5 py-0.5 font-medium text-accent">{QKIND_LABEL[q.kind]}</span>}{marked.has(q.id) && <Badge tone="warn">{t("Marked", "चिह्नित")}</Badge>}</span></div>
            <QText q={q} />
            <div className="mt-3 grid gap-2">
              {q.options.map((o, i) => (
                <button key={i} onClick={() => setChosen({ ...chosen, [q.id]: i })} className={clsx("flex items-start gap-2 rounded-lg border px-3 py-2 text-left text-sm transition", chosen[q.id] === i ? "border-accent bg-accent/10" : "border-border hover:bg-panel-2")}>
                  <span className="font-semibold text-muted">{"ABCD"[i]}.</span><span>{o}</span>
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="secondary" disabled={cur === 0} onClick={() => setCur(cur - 1)}>← {t("Previous", "पिछला")}</Button>
              <Button variant="secondary" onClick={() => { const m = new Set(marked); if (m.has(q.id)) m.delete(q.id); else m.add(q.id); setMarked(m); }}>{marked.has(q.id) ? t("Unmark", "चिह्न हटाएँ") : t("Mark for review", "रिव्यू के लिए चिह्नित")}</Button>
              <Button variant="ghost" onClick={() => { const c = { ...chosen }; delete c[q.id]; setChosen(c); }}>{t("Clear", "साफ़ करें")}</Button>
              {cur < questions.length - 1 ? <Button onClick={() => setCur(cur + 1)}>{t("Save & next", "सेव करें और आगे")} →</Button> : <Button onClick={() => { if (confirm(t("Submit the test?", "टेस्ट जमा करें?"))) void submit(); }}>{t("Submit", "जमा करें")}</Button>}
            </div>
          </Card>
          <Card>
            <div className={clsx("text-center text-3xl font-semibold tabular-nums", left < 60 && "text-bad")}>{fmtT(left)}</div>
            <div className="mt-1 text-center text-xs text-muted">{t(`${Object.keys(chosen).length} answered · ${marked.size} marked`, `${Object.keys(chosen).length} उत्तर दिए · ${marked.size} चिह्नित`)}</div>
            <div className="mt-3 grid grid-cols-6 gap-1.5">
              {questions.map((x, i) => (
                <button key={x.id} onClick={() => setCur(i)} className={clsx("h-8 rounded-md text-xs font-medium ring-1", i === cur && "ring-2 ring-accent",
                  marked.has(x.id) ? "bg-violet-500/20 ring-violet-400" : chosen[x.id] !== undefined ? "bg-ok/20 ring-ok/50" : "bg-panel-2 ring-border")}>{i + 1}</button>
              ))}
            </div>
            <div className="mt-3 space-y-1 text-[11px] text-muted">
              <div className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-ok/30" />{t("Answered", "उत्तर दिया")}</div>
              <div className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-violet-500/30" />{t("Marked for review", "रिव्यू हेतु")}</div>
              <div className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-panel-2 ring-1 ring-border" />{t("Not answered", "उत्तर नहीं")}</div>
            </div>
            <Button className="mt-3 w-full" variant="danger" onClick={() => { if (confirm(t("Submit the test?", "टेस्ट जमा करें?"))) void submit(); }}>{t("Submit test", "टेस्ट जमा करें")}</Button>
          </Card>
        </div>
      </div>
    );
  }

  const r = scoreTest(questions, chosen, neg);
  const perTopic = Object.entries(r.perTopic).sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total);
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {header}
      <Card title={t("Result", "परिणाम")}>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-lg bg-panel-2 p-3 text-center"><div className="text-xs text-muted">{t("Marks", "अंक")}</div><div className="text-2xl font-semibold tabular-nums">{r.marks}<span className="text-sm text-muted"> / {r.max}</span></div></div>
          <div className="rounded-lg bg-ok/10 p-3 text-center"><div className="text-xs text-muted">{t("Correct", "सही")}</div><div className="text-2xl font-semibold text-ok">{r.correct}</div></div>
          <div className="rounded-lg bg-bad/10 p-3 text-center"><div className="text-xs text-muted">{t("Wrong", "गलत")}</div><div className="text-2xl font-semibold text-bad">{r.wrong}</div></div>
          <div className="rounded-lg bg-panel-2 p-3 text-center"><div className="text-xs text-muted">{t("Skipped", "छोड़े")}</div><div className="text-2xl font-semibold">{r.skipped}</div></div>
        </div>
        <p className="mt-3 text-sm">{r.percent >= 70 ? t("Great — keep the streak going!", "बहुत अच्छा — ऐसे ही जारी रखें!") : r.percent >= 50 ? t("Decent. Revise the topics below and retry tomorrow.", "ठीक है। नीचे के टॉपिक दोहराएँ और कल फिर कोशिश करें।") : t("Revise the notes of the weak topics below before moving on.", "आगे बढ़ने से पहले नीचे के कमज़ोर टॉपिक के नोट्स दोहराएँ।")}</p>
        <ErrorText error={saveErr} />
        <div className="mt-3 space-y-1.5">
          {perTopic.map(([tid, v]) => (
            <div key={tid} className="flex items-center gap-2 text-sm">
              <Link href={`/govt/learn/${tid}`} className="min-w-0 flex-1 truncate hover:text-accent hover:underline">{TOPIC[tid]?.name}</Link>
              <span className="tabular-nums text-muted">{v.correct}/{v.total}</span>
              <Badge tone={v.correct / v.total >= 0.7 ? "ok" : v.correct / v.total >= 0.5 ? "warn" : "bad"}>{Math.round((v.correct / v.total) * 100)}%</Badge>
            </div>
          ))}
        </div>
      </Card>
      <Card title={t("Review answers", "उत्तर देखें")}>
        <ol className="space-y-4">
          {questions.map((q, i) => {
            const c = chosen[q.id];
            const ok = c === q.answer;
            return (
              <li key={q.id}>
                <div className="flex gap-2"><span className="text-sm font-semibold">{i + 1}.</span><div className="min-w-0 flex-1">{q.kind && q.kind !== "mcq" && <span className="mb-1 inline-block rounded-md bg-accent/10 px-1.5 py-0.5 text-[11px] font-medium text-accent">{QKIND_LABEL[q.kind]}</span>}<QText q={q} small /></div></div>
                <div className="mt-1 grid gap-1">
                  {q.options.map((o, oi) => (
                    <div key={oi} className={clsx("rounded-md border px-2 py-1 text-sm", oi === q.answer ? "border-ok/50 bg-ok/10" : oi === c ? "border-bad/50 bg-bad/10" : "border-border")}>{"ABCD"[oi]}. {o}</div>
                  ))}
                </div>
                <p className={clsx("mt-1 text-xs", c === undefined ? "text-muted" : ok ? "text-ok" : "text-bad")}>{c === undefined ? t("Not attempted.", "प्रयास नहीं किया।") : ok ? t("Correct.", "सही।") : t("Wrong.", "गलत।")} {q.explain}</p>
                {c !== undefined && !ok && <button className="mt-1 text-xs text-violet-600 hover:underline dark:text-violet-300" onClick={() => openAsk(`Explain this exam question step by step: "${q.q}" Options: ${q.options.join(" | ")}. Correct answer: ${q.options[q.answer]}.`)}>✨ {t("Ask AI to explain", "AI से समझें")}</button>}
              </li>
            );
          })}
        </ol>
      </Card>
    </div>
  );
}
