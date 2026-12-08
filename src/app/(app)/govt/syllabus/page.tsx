"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { Card, PageHeader, Tabs } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { useL } from "@/components/govt/GovtLang";
import { PRIORITY_STYLE, SubjectDot, useGovt } from "@/components/govt/common";
import { EXAM, examTopics, type ExamId } from "@/content/govt/exams";
import { useMyExams } from "@/components/govt/Profile";
import { planExams } from "@/lib/govt/plan";
import { SUBJECT, TOPIC, type SubjectId } from "@/content/govt/topics";
import { CutoffCard, SubjectMarksTable } from "@/components/govt/Cutoffs";
import { wrongPenalty } from "@/lib/govt/marks";
import { ExamCalendarView } from "@/components/govt/Recommend";

export default function SyllabusPage() {
  const t = useT();
  const L = useL();
  const g = useGovt();
  const mine = useMyExams();
  const [examId, setExamId] = useState<ExamId>("ibps-so-it");
  useEffect(() => { if (g.data?.settings?.exam) setExamId(g.data.settings.exam); }, [g.data?.settings?.exam]);
  const exam = EXAM[examId];
  const rows = examTopics(examId);
  const unit = exam.unit === "marks" ? t("marks", "अंक") : t("Q", "प्रश्न");

  return (
    <div className="space-y-4">
      <PageHeader title={t("Syllabus, pattern & weightage", "सिलेबस, पैटर्न और वेटेज")}
        subtitle={t("Full syllabus with how many questions usually come from each topic (estimated from recent previous-year papers) and which topics have the highest chance. Always confirm the pattern, fees and age limits in the official notification — they change.", "पूरा सिलेबस — हर टॉपिक से आमतौर पर कितने प्रश्न आते हैं (पिछले वर्षों के पेपर से अनुमान) और किन टॉपिक की संभावना सबसे ज़्यादा है। पैटर्न, फ़ीस और आयु सीमा हमेशा आधिकारिक अधिसूचना में जाँचें — ये बदलते रहते हैं।")} />
      {(() => {
        const chosen = g.data?.settings ? planExams(g.data.settings) : [];
        const ordered = [...chosen.filter((x) => mine.ids.includes(x)), ...mine.ids.filter((x) => !chosen.includes(x))];
        return <Tabs value={examId} onChange={setExamId} options={ordered.map((id) => ({ value: id, label: <span>{chosen[0] === id ? "★ " : chosen.includes(id) ? "✓ " : ""}{EXAM[id].short}{!chosen.includes(id) && <span className="ml-1 text-[11px] text-muted">({t("not in plan", "plan में नहीं")})</span>}</span> }))} />;
      })()}

      <div className="grid gap-4 @3xl:grid-cols-2 [&>*]:min-w-0">
        <Card title={exam.name}>
          <p className="text-sm text-muted">{exam.body} — {exam.post}</p>
          <p className="mt-1 text-xs text-muted">{t("Official site", "आधिकारिक साइट")}: <a className="text-accent underline" href={exam.site.split(" ")[0]} target="_blank" rel="noopener noreferrer">{exam.site}</a></p>
          {exam.stages.map((st) => (
            <div key={st.name} className="mt-3">
              <div className="text-sm font-semibold">{st.name}{st.minutes ? ` · ${st.minutes} min` : ""}</div>
              {st.sections.length > 0 && (
                <div className="table-wrap mt-1.5"><table className="w-full text-sm">
                  <thead><tr><th>{t("Section", "खंड")}</th><th className="text-right">{t("Questions", "प्रश्न")}</th><th className="text-right">{t("Marks", "अंक")}</th><th className="text-right">{t("Marks / Q", "अंक / प्रश्न")}</th>{exam.negative > 0 && <th className="text-right">{t("Wrong answer", "ग़लत उत्तर")}</th>}</tr></thead>
                  <tbody>{st.sections.map((x) => { const per = x.marks / x.questions; const desc = /descriptive/i.test(x.name); return <tr key={x.name}><td>{L(x.name)}{x.minutes ? <span className="text-xs text-muted"> ({x.minutes} min)</span> : null}</td><td className="text-right tabular-nums">{x.questions}</td><td className="text-right font-semibold tabular-nums">{x.marks}</td><td className="text-right tabular-nums">{exam.unit === "marks" ? t("1 or 2", "1 या 2") : Number.isInteger(per) ? per : per.toFixed(2)}</td>{exam.negative > 0 && <td className="text-right tabular-nums text-bad">{desc ? "—" : exam.unit === "marks" ? "−⅓ / −⅔" : `−${wrongPenalty(examId, per, st.negative)}`}</td>}</tr>; })}<tr className="font-bold"><td>{t("Total", "कुल")}</td><td className="text-right tabular-nums">{st.sections.reduce((a, x) => a + x.questions, 0)}</td><td className="text-right tabular-nums">{st.sections.reduce((a, x) => a + x.marks, 0)}</td><td />{exam.negative > 0 && <td />}</tr></tbody>
                </table></div>
              )}
              {st.note && <p className="mt-1 text-xs text-muted">{L(st.note)}</p>}
            </div>
          ))}
          <p className="mt-3 text-xs"><b>{t("Negative marking", "नेगेटिव मार्किंग")}:</b> {exam.negative ? t(`−${exam.negative === 0.25 ? "¼" : "⅓"} of the question's marks for each wrong answer`, `हर गलत उत्तर पर प्रश्न के अंकों का −${exam.negative === 0.25 ? "¼" : "⅓"}`) : t("None", "नहीं")}{exam.stages.some((x) => x.negative !== undefined && x.negative !== exam.negative) && <> — {t("it differs by stage: see the 'Wrong answer' column of each table.", "हर stage में अलग है: हर table का 'ग़लत उत्तर' column देखें।")}</>}</p>
          <p className="mt-1 text-xs"><b>{t("When", "कब")}:</b> {L(exam.timeline)}</p>
        </Card>

        <Card title={t("Category rules (OBC-NCL and others)", "Category के नियम (OBC-NCL और बाक़ी)")} className="border-accent/40">
          <ul className="space-y-1.5 text-[13px]">{exam.obc.map((x, i) => <li key={i} className="flex gap-2"><span className="text-accent">▸</span>{L(x)}</li>)}</ul>
          <div className="mt-3 rounded-lg bg-panel-2 p-2.5 text-xs leading-relaxed">
            <b>{t("Keep ready", "तैयार रखें")}:</b> {t("OBC-NCL certificate in the central government format with a recent issue date, Aadhaar, degree certificates and mark sheets, photo and signature in the size the notification asks for. Apply as OBC only if you are Non-Creamy Layer.", "केंद्र सरकार प्रारूप में हाल का OBC-NCL प्रमाणपत्र, आधार, डिग्री व अंकपत्र, अधिसूचना के अनुसार फ़ोटो और हस्ताक्षर। OBC में आवेदन तभी करें जब आप नॉन-क्रीमी लेयर में हों।")}
          </div>
          <div className="mt-3 text-sm font-semibold">{t("Eligibility", "पात्रता")}</div>
          <ul className="mt-1 space-y-1 text-[13px]">{exam.eligibility.map((x, i) => <li key={i} className="flex gap-2"><span className="text-muted">•</span>{L(x)}</li>)}</ul>
        </Card>
      </div>

      <Card title={t("When this exam happens every year", "यह exam हर साल कब होता है")}>
        <ExamCalendarView examIds={[examId]} />
      </Card>

      <CutoffCard examId={examId} />

      {exam.weights.map((w) => {
        const list = rows.filter((r) => r.stage === w.stage);
        const max = Math.max(...list.map((r) => r.weight));
        const bySubject = new Map<SubjectId, typeof list>();
        for (const r of list) (bySubject.get(r.subject) ?? bySubject.set(r.subject, []).get(r.subject)!).push(r);
        const subjects = [...bySubject.entries()].sort((a, b) => b[1].reduce((s, r) => s + r.weight, 0) - a[1].reduce((s, r) => s + r.weight, 0));
        return (
          <Card key={w.stage} title={`${w.stage} — ${t("topic weightage", "टॉपिक वेटेज")}`}>
            <div className="mb-3 flex flex-wrap gap-2 text-xs">
              {(["high", "medium", "low"] as const).map((p) => <span key={p} className={clsx("rounded-md px-2 py-0.5 ring-1", PRIORITY_STYLE[p])}>{p === "high" ? t("High chance — study first", "ज़्यादा संभावना — पहले पढ़ें") : p === "medium" ? t("Medium", "मध्यम") : t("Low", "कम")}</span>)}
              <span className="text-muted">{t(`Numbers = typical ${exam.unit} per paper`, `संख्या = प्रति पेपर सामान्य ${exam.unit === "marks" ? "अंक" : "प्रश्न"}`)}</span>
            </div>
            <SubjectMarksTable examId={examId} stage={w.stage} />
            <div className="grid gap-4 md:grid-cols-2">
              {subjects.map(([subj, items]) => (
                <div key={subj}>
                  <div className="mb-1 flex items-center justify-between text-sm font-semibold"><span className="flex items-center gap-1.5"><SubjectDot id={subj} />{SUBJECT[subj].name}</span><span className="tabular-nums text-muted">{exam.unit === "marks" ? `≈ ${items.reduce((s, r) => s + r.weight, 0)} ${unit}` : `≈ ${items.reduce((s, r) => s + r.weight, 0)} Q · ${Math.round(items.reduce((s, r) => s + r.weight, 0) * (w.perQ ?? 1) * 100) / 100} ${t("marks", "अंक")}`}</span></div>
                  <ul className="space-y-1">
                    {items.sort((a, b) => b.weight - a.weight).map((r) => (
                      <li key={r.topicId}>
                        <Link href={`/govt/learn/${r.topicId}`} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-md px-1.5 py-1 hover:bg-panel-2">
                          <span className="min-w-0">
                            <span className="block truncate text-[13px] group-hover:text-accent">{TOPIC[r.topicId]!.name}</span>
                            <span className="mt-0.5 block h-1.5 overflow-hidden rounded-full bg-panel-2"><span className="block h-full rounded-full" style={{ width: `${(r.weight / max) * 100}%`, background: SUBJECT[subj].color }} /></span>
                          </span>
                          <span className="flex items-center gap-1.5">
                            <span className="whitespace-nowrap text-right text-xs tabular-nums">{exam.unit === "marks" ? `${r.weight} ${unit}` : `${r.weight} Q × ${w.perQ ?? 1} = ${Math.round(r.weight * (w.perQ ?? 1) * 100) / 100}`}</span>
                            <span className={clsx("rounded px-1.5 py-0.5 text-[10px] font-medium ring-1", PRIORITY_STYLE[r.priority])}>{r.priority === "high" ? t("HIGH", "ज़्यादा") : r.priority === "medium" ? t("MED", "मध्यम") : t("LOW", "कम")}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        );
      })}

      {exam.extra?.map((x) => (
        <Card key={x.name} title={`${x.name} — ${x.questions} Q`}>
          <p className="mb-2 text-xs text-muted">{t("Not in the built-in question bank — prepare from NTA's official syllabus and previous papers (use Ask AI for practice).", "यह अंतर्निहित प्रश्न बैंक में नहीं है — NTA के आधिकारिक सिलेबस और पिछले पेपर से तैयारी करें।")}</p>
          <div className="flex flex-wrap gap-1.5">{x.topics.map((y) => <span key={y} className="rounded-full border border-border px-2.5 py-1 text-xs">{y}</span>)}</div>
        </Card>
      ))}

      <Card title={t("Strategy tips", "रणनीति सुझाव")}>
        <ul className="space-y-1.5 text-[13px]">{exam.tips.map((x, i) => <li key={i} className="flex gap-2"><span className="text-accent">▸</span>{L(x)}</li>)}</ul>
        <p className="mt-3 text-xs text-muted">{t("Weightage figures are estimates from recent papers to help you prioritise; actual papers vary every year.", "वेटेज के आँकड़े प्राथमिकता तय करने के लिए हाल के पेपर से अनुमान हैं; असली पेपर हर साल बदलते हैं।")}</p>
      </Card>
    </div>
  );
}
