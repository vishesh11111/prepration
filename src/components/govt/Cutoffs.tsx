"use client";
import Link from "next/link";
import clsx from "clsx";
import { useT } from "@/components/Prefs";
import { useL } from "./GovtLang";
import { useMyExams } from "./Profile";
import { CATEGORY_LABEL, CATEGORY_ORDER, CUTOFFS, type CategoryId } from "@/content/govt/cutoffs";
import { EXAM, type ExamId } from "@/content/govt/exams";
import { SUBJECT, TOPIC } from "@/content/govt/topics";
import { subjectMarks, topicMarks, wrongPenalty } from "@/lib/govt/marks";

const fmt = (n: number | null) => (n === null ? "—" : Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, ""));
const pct = (x: number, of: number) => `${Math.round((x / of) * 100)}%`;

/** The student's category from the saved profile (defaults to OBC-NCL). */
export function useMyCategory(): CategoryId {
  const { profile } = useMyExams();
  return (profile.category as CategoryId) ?? "obc-ncl";
}

/** Passing rules, previous cut-offs by category and the target to aim for — the full version for the syllabus page. */
export function CutoffCard({ examId }: { examId: ExamId }) {
  const t = useT();
  const L = useL();
  const mine = useMyCategory();
  const c = CUTOFFS[examId];
  if (!c) return null;
  return (
    <section className="rounded-2xl border-2 border-accent/30 bg-panel p-4 sm:p-5">
      <h2 className="sec-title">🎯 {t("Passing marks, previous cut-offs & your target", "पासिंग अंक, पिछले कट-ऑफ़ और आपका लक्ष्य")}</h2>
      <ol className="mb-4 space-y-1.5">
        {c.passing.map((x, i) => <li key={i} className="flex gap-2"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/10 text-[12px] font-bold text-accent">{i + 1}</span><span>{L(x)}</span></li>)}
      </ol>

      {c.targets.length > 0 && <h3 className="mb-2 text-[16px] font-bold">{t("Your target to get selected", "चयन के लिए आपका लक्ष्य")} — <span className="text-accent">{CATEGORY_LABEL[mine]}</span></h3>}
      <div className="mb-4 grid gap-3 md:grid-cols-2">
        {c.targets.map((x) => (
          <div key={x.stage} className="rounded-xl border border-ok/40 bg-ok/5 p-3">
            <div className="text-[13px] font-semibold text-muted">{L(x.stage)}</div>
            <div className="mt-0.5 text-2xl font-bold tabular-nums">{fmt(x.aim[mine])}<span className="text-base font-normal text-muted"> / {x.outOf}</span> <span className="text-[14px] font-semibold text-ok">({pct(x.aim[mine], x.outOf)})</span></div>
            <p className="mt-1 text-[14px] leading-6">{L(x.how)}</p>
          </div>
        ))}
      </div>

      {c.tables.map((tb) => (
        <div key={tb.title} className="mb-4">
          <h3 className="mb-1.5 text-[15px] font-bold">{L(tb.title)} <span className="font-normal text-muted">({t("out of", "में से")} {tb.outOf})</span></h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>{t("Category", "श्रेणी")}</th>{tb.cols.map((h) => <th key={h} className="text-right">{L(h)}</th>)}</tr></thead>
              <tbody>
                {CATEGORY_ORDER.map((cat) => (
                  <tr key={cat} className={clsx(cat === mine && "font-semibold")}>
                    <td>{CATEGORY_LABEL[cat]}{cat === mine && <span className="ml-1.5 rounded bg-accent px-1.5 py-0.5 text-[11px] text-accent-fg">{t("you", "आप")}</span>}</td>
                    {tb.rows[cat].map((v, i) => <td key={i} className="text-right tabular-nums">{fmt(v)}{v !== null && <span className="ml-1 text-[12px] font-normal text-muted">({pct(v, tb.outOf)})</span>}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {tb.note && <p className="mt-1 text-[13px] text-muted">ⓘ {L(tb.note)}</p>}
        </div>
      ))}
      <p className="text-[13px] text-muted">{t("Sources (always confirm on the official site):", "स्रोत (हमेशा आधिकारिक साइट पर जाँचें):")} {c.sources.map((s, i) => <span key={s.url}>{i > 0 && " · "}<a href={s.url} target="_blank" rel="noopener noreferrer" className="text-accent underline">{s.label}</a></span>)}</p>
    </section>
  );
}

/** Subject-wise questions and marks for one weightage stage, as a table. */
export function SubjectMarksTable({ examId, stage }: { examId: ExamId; stage: string }) {
  const t = useT();
  const e = EXAM[examId];
  const w = e.weights.find((x) => x.stage === stage);
  const rows = subjectMarks(examId, stage);
  if (!w || !rows.length) return null;
  const neg = e.negative > 0 && e.unit !== "marks" && !/descriptive/i.test(stage);
  const totalQ = rows.reduce((a, r) => a + (r.questions ?? 0), 0);
  const totalM = rows.reduce((a, r) => a + r.marks, 0);
  return (
    <div className="table-wrap mb-3">
      <table>
        <thead><tr><th>{t("Subject", "विषय")}</th>{e.unit !== "marks" && <th className="text-right">{t("Questions", "प्रश्न")}</th>}{e.unit !== "marks" && <th className="text-right">{t("Marks / Q", "अंक / प्रश्न")}</th>}<th className="text-right">{t("Marks", "अंक")}</th>{neg && <th className="text-right">{t("Wrong answer", "ग़लत उत्तर")}</th>}</tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.subject}>
              <td>{SUBJECT[r.subject].name}</td>
              {e.unit !== "marks" && <td className="text-right tabular-nums">≈ {r.questions}</td>}
              {e.unit !== "marks" && <td className="text-right tabular-nums">{fmt(w.perQ ?? 1)}</td>}
              <td className="text-right font-semibold tabular-nums">≈ {fmt(r.marks)}</td>
              {neg && <td className="text-right tabular-nums text-bad">−{fmt(wrongPenalty(examId, w.perQ ?? 1, w.negative))}</td>}
            </tr>
          ))}
          <tr className="font-bold"><td>{t("Total", "कुल")}</td>{e.unit !== "marks" && <td className="text-right tabular-nums">{totalQ}</td>}{e.unit !== "marks" && <td />}<td className="text-right tabular-nums">{fmt(totalM)}</td>{neg && <td />}</tr>
        </tbody>
      </table>
    </div>
  );
}

/** Compact strip for the timetable: what today's chapters are worth and the student's target. */
export function TodayMarksStrip({ examId, topicIds }: { examId: ExamId; topicIds: string[] }) {
  const t = useT();
  const L = useL();
  const mine = useMyCategory();
  const c = CUTOFFS[examId];
  const e = EXAM[examId];
  const items = topicIds.flatMap((id) => topicMarks(examId, id).map((m) => ({ id, ...m })));
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {items.length > 0 && (
        <div className="rounded-2xl border border-border bg-panel p-4">
          <div className="mb-2 text-[15px] font-bold">📊 {t("Today's chapter in the exam", "आज का अध्याय परीक्षा में")}</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>{t("Chapter", "अध्याय")}</th><th>{t("Stage", "चरण")}</th><th className="text-right">{e.unit === "marks" ? t("Marks", "अंक") : t("Q × marks", "प्रश्न × अंक")}</th></tr></thead>
              <tbody>
                {items.map((m, i) => (
                  <tr key={i}>
                    <td>{TOPIC[m.id]?.name ?? m.id}</td>
                    <td className="text-[13px]">{L(m.stage)}</td>
                    <td className="whitespace-nowrap text-right tabular-nums">{m.questions === null ? `≈ ${fmt(m.marks)}` : `≈ ${m.questions} × ${fmt(m.perQ)} = ${fmt(m.marks)}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {c && (
        <div className="rounded-2xl border border-ok/40 bg-ok/5 p-4">
          <div className="mb-2 flex items-center justify-between gap-2 text-[15px] font-bold"><span>🎯 {t("Your selection target", "आपका चयन लक्ष्य")} ({CATEGORY_LABEL[mine]})</span><Link href="/govt/syllabus" className="text-[13px] font-medium text-accent underline">{t("Details", "विवरण")} →</Link></div>
          {c.targets.length > 0 ? (
            <ul className="space-y-1.5">
              {c.targets.map((x) => <li key={x.stage} className="flex justify-between gap-3"><span>{L(x.stage)}</span><b className="whitespace-nowrap tabular-nums">{fmt(x.aim[mine])} / {x.outOf}</b></li>)}
            </ul>
          ) : (
            <>
              <p className="mb-1.5 text-[13px] text-muted">{t("No reliable previous cut-offs yet — the rules that decide pass/fail:", "पिछले भरोसेमंद cut-offs अभी नहीं — pass/fail तय करने वाले नियम:")}</p>
              <ul className="space-y-1 text-[14px]">{c.passing.slice(0, 2).map((x, i) => <li key={i} className="flex gap-2"><span className="text-ok">✓</span><span>{L(x)}</span></li>)}</ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
