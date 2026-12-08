"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import clsx from "clsx";
import { Card, ErrorText, Loading, PageHeader, ProgressBar } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { useL } from "@/components/govt/GovtLang";
import { useGovt } from "@/components/govt/common";
import { EXAM } from "@/content/govt/exams";
import { GOVT_QUESTIONS } from "@/content/govt/questions";
import { testSeries, type SeriesTest } from "@/lib/govt/series";
import { planExams } from "@/lib/govt/plan";
import { Tabs } from "@/components/ui";
import type { ExamId } from "@/content/govt/exams";

export default function SeriesPage() {
  const t = useT();
  const L = useL();
  const g = useGovt();
  const s = g.data?.settings;
  const [open, setOpen] = useState<string | null>(null);
  const exams = useMemo(() => (s ? planExams(s) : []), [s]);
  const [tab, setTab] = useState<ExamId | null>(null);
  const examId = tab && exams.includes(tab) ? tab : exams[0];
  const groups = useMemo(() => (s && examId ? testSeries(examId, s.exam) : []), [s, examId]);
  const best = useMemo(() => {
    const m = new Map<string, { best: number; tries: number }>();
    for (const a of g.data?.attempts ?? []) {
      const id = a.quizId.replace(/^govt:/, "");
      if (!id.startsWith("series|")) continue;
      const cur = m.get(id) ?? { best: 0, tries: 0 };
      m.set(id, { best: Math.max(cur.best, a.percent), tries: cur.tries + 1 });
    }
    return m;
  }, [g.data?.attempts]);

  if (!g.data) return g.error ? <ErrorText error={g.error} /> : <Loading />;
  if (!s) return <div className="mx-auto max-w-2xl"><PageHeader title={t("Test series", "टेस्ट सीरीज़")} /><Card><p className="text-sm">{t("Create your plan first on the Govt exam prep page.", "पहले सरकारी परीक्षा तैयारी पेज पर प्लान बनाइए।")}</p><Link href="/govt" className="mt-2 inline-block text-accent hover:underline">{t("Go to Govt exam prep", "सरकारी परीक्षा तैयारी")} →</Link></Card></div>;

  const exam = EXAM[examId ?? s.exam];
  const all = groups.flatMap((x) => x.tests);
  const taken = all.filter((x) => best.has(x.id));
  const avg = taken.length ? Math.round(taken.reduce((a, x) => a + best.get(x.id)!.best, 0) / taken.length) : null;
  const next = all.find((x) => !best.has(x.id));
  const typeCount = new Set(GOVT_QUESTIONS.map((q) => q.kind)).size;

  const Row = ({ x }: { x: SeriesTest }) => {
    const b = best.get(x.id);
    return (
      <li className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-panel px-3 py-2.5">
        <span className={clsx("grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold", b ? (b.best >= 60 ? "bg-ok text-white" : "bg-warn/80 text-white") : "bg-panel-2")}>{b ? "✓" : x.n}</span>
        <div className="min-w-0 flex-1">
          <div className="text-[14.5px] font-medium">{L(x.title)}</div>
          <div className="text-xs text-muted">{x.questions} {t("questions", "प्रश्न")} · {x.minutes} {t("min", "मिनट")} · {x.negative ? t(`−${Math.round(x.negative * 100) / 100} per wrong`, `ग़लत पर −${Math.round(x.negative * 100) / 100}`) : t("no negative marking", "कोई नेगेटिव मार्किंग नहीं")}</div>
        </div>
        {b && <span className={clsx("rounded-md px-2 py-0.5 text-xs font-semibold", b.best >= 60 ? "bg-ok/10 text-ok" : "bg-warn/15 text-warn")}>{t("Best", "सर्वश्रेष्ठ")} {b.best}% · {b.tries}×</span>}
        <Link href={`/govt/test?id=${encodeURIComponent(x.id)}`} className="inline-flex h-8 items-center rounded-md bg-accent px-3 text-sm font-medium text-accent-fg hover:opacity-90">{b ? t("Retake", "फिर दें") : t("Start", "शुरू करें")}</Link>
      </li>
    );
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <PageHeader title={t(`${exam.short} test series`, `${exam.short} टेस्ट सीरीज़`)} subtitle={t(`${all.length} numbered tests in the official pattern + a topic test for every chapter. ${GOVT_QUESTIONS.length}+ written questions in ${typeCount} formats, plus fresh Quant/Reasoning questions every time.`, `आधिकारिक पैटर्न में ${all.length} क्रमांकित टेस्ट + हर अध्याय का टॉपिक टेस्ट।`)} />

      {exams.length > 1 && <Tabs value={examId!} onChange={(v) => { setTab(v); setOpen(null); }} options={exams.map((e) => ({ value: e, label: EXAM[e].short }))} />}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-panel p-4"><div className="text-xs text-muted">{t("Tests taken", "दिए गए टेस्ट")}</div><div className="text-2xl font-bold">{taken.length} / {all.length}</div><ProgressBar value={(taken.length / Math.max(1, all.length)) * 100} tone="ok" /></div>
        <div className="rounded-2xl border border-border bg-panel p-4"><div className="text-xs text-muted">{t("Average best score", "औसत सर्वश्रेष्ठ स्कोर")}</div><div className="text-2xl font-bold">{avg === null ? "—" : `${avg}%`}</div><div className="text-xs text-muted">{t("Aim for 70%+ consistently", "लगातार 70%+ का लक्ष्य")}</div></div>
        <div className="rounded-2xl border border-accent/40 bg-accent/5 p-4"><div className="text-xs text-muted">{t("Next test", "अगला टेस्ट")}</div>{next ? <Link href={`/govt/test?id=${encodeURIComponent(next.id)}`} className="mt-1 block text-[15px] font-semibold text-accent hover:underline">{L(next.title)} →</Link> : <div className="text-sm">{t("All tests taken — retake your weakest ones.", "सभी टेस्ट हो गए — कमज़ोर वाले दोबारा दें।")}</div>}</div>
      </div>

      <Card title={t("How to use the test series", "टेस्ट सीरीज़ कैसे इस्तेमाल करें")} listen={false}>
        <ol className="list-decimal space-y-1 pl-5 text-[14px] leading-6">
          <li>{t("Take topic tests right after finishing each chapter (the daily timetable links them).", "हर अध्याय के बाद उसका टॉपिक टेस्ट दें।")}</li>
          <li>{t("After every 2–3 chapters of a subject, take that subject's test.", "विषय के 2–3 अध्याय के बाद विषय टेस्ट दें।")}</li>
          <li>{t("Do the question-type practice once early — formats like Assertion–Reason trap many students.", "प्रश्न-प्रकार अभ्यास जल्दी करें — कथन-कारण जैसे प्रश्न बहुतों को उलझाते हैं।")}</li>
          <li>{t("From the revision days onward, take one full mock a day and analyse every wrong answer.", "दोहराव के दिनों से रोज़ एक पूरा मॉक दें और हर ग़लत उत्तर का विश्लेषण करें।")}</li>
          <li>{t("Retake any test below 60% after revising — the questions are shuffled.", "60% से कम वाले टेस्ट दोहराव के बाद फिर दें।")}</li>
        </ol>
        <p className="mt-2 text-xs text-muted">{t("Note: mocks draw from the app's question bank, so some questions repeat across mocks in a different order. For extra variety, also solve previous-year papers from the official websites.", "नोट: मॉक ऐप के प्रश्न-बैंक से बनते हैं, इसलिए कुछ प्रश्न दोहराए जा सकते हैं। पिछले वर्षों के पेपर भी हल करें।")}</p>
      </Card>

      {groups.map((grp, gi) => {
        const done = grp.tests.filter((x) => best.has(x.id)).length;
        const isOpen = open === grp.key || (open === null && gi === 0);
        return (
          <section key={grp.key} className="rounded-2xl border border-border bg-panel">
            <button onClick={() => setOpen(isOpen ? "" : grp.key)} className="flex w-full items-center gap-3 p-4 text-left">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-sm font-bold text-accent">{gi + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[16px] font-semibold">{t(grp.title, grp.hi)}</span>
                <span className="block text-xs text-muted">{L(grp.desc)}</span>
              </span>
              {grp.tests.length > 0 && <span className="shrink-0 text-xs tabular-nums text-muted">{done}/{grp.tests.length}</span>}
              <span className="text-muted">{isOpen ? "▾" : "▸"}</span>
            </button>
            {isOpen && (
              <div className="border-t border-border p-3">
                {grp.tests.length > 0 && <ol className="space-y-2">{grp.tests.map((x) => <Row key={x.id} x={x} />)}</ol>}
                {grp.topicLinks && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {grp.topicLinks.map((tl) => (
                      <Link key={tl.topicId} href={`/govt/test?topic=${tl.topicId}`} className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm hover:border-accent/50">
                        <span className="truncate">{tl.name}</span><span className="ml-2 shrink-0 text-xs text-accent">10 Q →</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
