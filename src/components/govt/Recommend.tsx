"use client";
import Link from "next/link";
import clsx from "clsx";
import { useT } from "@/components/Prefs";
import { useL } from "./GovtLang";
import { localToday } from "./common";
import { EXAM, type ExamId } from "@/content/govt/exams";
import { CALENDAR, CAL_KIND, monthName, monthsOf, upcomingEvents } from "@/content/govt/calendar";
import { CUTOFFS } from "@/content/govt/cutoffs";
import { STATE } from "@/content/govt/states";
import { recommend, suggestedPlan, syllabusShare, type Tier } from "@/lib/govt/recommend";
import type { Profile } from "@/lib/govt/eligibility";
import { wrongPenalty } from "@/lib/govt/marks";

export const TIER_LABEL: Record<Tier, { en: string; hi: string; tone: string }> = {
  best: { en: "Best for you", hi: "आपके लिए सबसे अच्छा", tone: "bg-ok/15 text-ok ring-1 ring-ok/40" },
  good: { en: "Good option", hi: "अच्छा विकल्प", tone: "bg-sky-500/15 text-sky-700 ring-1 ring-sky-500/40 dark:text-sky-300" },
  optional: { en: "Optional", hi: "वैकल्पिक", tone: "bg-panel-2 text-muted ring-1 ring-border" },
};
const FREQ = { twice: ["Twice a year", "साल में दो बार"], yearly: ["Every year", "हर साल"], irregular: ["Irregular", "अनियमित"] } as const;

/**
 * Eligible exams ranked for this student (easiest and best-fitting first). The student ticks one or more and picks the
 * main one; the plan is rebuilt from that choice.
 */
export function RecommendPicker({ profile, exam, also, onChange }: { profile: Profile; exam: ExamId; also: ExamId[]; onChange: (v: { exam: ExamId; also: ExamId[] }) => void }) {
  const t = useT();
  const L = useL();
  const recs = recommend(profile, localToday());
  const sel = [exam, ...also.filter((x) => x !== exam)];
  const toggle = (id: ExamId) => {
    if (sel.includes(id)) {
      const rest = sel.filter((x) => x !== id);
      if (!rest.length) return;
      const main = id === exam ? rest[0]! : exam;
      onChange({ exam: main, also: rest.filter((x) => x !== main) });
    } else onChange({ exam, also: [...also.filter((x) => x !== exam), id] });
  };
  const sugg = suggestedPlan(recs);
  const st = profile.state ? STATE[profile.state] : undefined;
  return (
    <div>
      {sugg && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-accent/10 p-3 text-[14px] ring-1 ring-accent/30">
          <span>💡 {t("Suggested for you:", "आपके लिए सुझाव:")} <b>★ {EXAM[sugg.exam].short}</b>{sugg.also.length > 0 && <> + {sugg.also.map((x) => EXAM[x].short).join(" + ")}</>}</span>
          <button type="button" onClick={() => onChange(sugg)} className="rounded-lg bg-accent px-3 py-1 text-[13.5px] font-semibold text-accent-fg">{t("Use this", "यही लगाओ")}</button>
        </div>
      )}
      <div className="table-wrap">
        <table>
          <thead><tr><th>#</th><th>{t("Prepare", "तैयारी")}</th><th>{t("Main", "मुख्य")}</th><th>{t("Exam", "परीक्षा")}</th><th>{t("Why", "क्यों")}</th><th>{t("Pay / month", "वेतन / महीना")}</th><th>{t("Held", "कब होता है")}</th><th className="text-right">{t(`Same syllabus as ${EXAM[exam].short}`, `${EXAM[exam].short} जैसा syllabus`)}</th></tr></thead>
          <tbody>
            {recs.map((r, i) => {
              const on = sel.includes(r.examId);
              const tier = TIER_LABEL[r.tier];
              const f = FREQ[CALENDAR[r.examId].frequency];
              return (
                <tr key={r.examId} className={clsx(on && "bg-accent/5")}>
                  <td className="font-bold">{i + 1}</td>
                  <td><input type="checkbox" className="h-4 w-4" checked={on} onChange={() => toggle(r.examId)} aria-label={EXAM[r.examId].short} /></td>
                  <td><input type="radio" name="rec-main" className="h-4 w-4" disabled={!on} checked={exam === r.examId} onChange={() => onChange({ exam: r.examId, also: sel.filter((x) => x !== r.examId) })} aria-label={`${EXAM[r.examId].short} main`} /></td>
                  <td>
                    <div className="font-semibold">{EXAM[r.examId].short}</div>
                    <span className={clsx("mt-0.5 inline-block whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold", tier.tone)}>{t(tier.en, tier.hi)}</span>
                  </td>
                  <td className="min-w-[14rem] text-[13px]"><ul className="space-y-0.5">{r.reasons.slice(0, 4).map((x, k) => <li key={k}>• {L(x)}</li>)}</ul>{r.examId === "ibps-clerk" && st && <div className="mt-0.5 text-muted">• {t(`Apply for ${st.name} — language test: ${st.lang}`, `${st.hi} के लिए apply करो — language test: ${st.lang}`)}</div>}</td>
                  <td className="whitespace-nowrap text-[13.5px]">{r.gross ? `₹${r.gross.toLocaleString("en-IN")}+` : "—"}</td>
                  <td className="whitespace-nowrap text-[13.5px]">{t(f[0], f[1])}</td>
                  <td className="text-right tabular-nums">{r.examId === exam ? "—" : `${syllabusShare(exam, r.examId)}%`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[13px] text-muted">{t("Ranked by: how much of the syllabus your degree already covers, competition, pay (₹35,000+ target), how often the exam is held and how fast it leads to a job. The main exam sets the daily session pattern and full mocks; the others add their chapters. Exams you are not eligible for are hidden.", "Ranking: आपकी degree से syllabus का कितना हिस्सा पहले से आता है, competition, वेतन (₹35,000+ target), exam कितनी बार होता है और कितनी जल्दी नौकरी मिलती है। Main exam रोज़ के session का pattern और full mocks तय करता है; बाक़ी exams अपने chapters जोड़ते हैं। जिन exams के लिए आप eligible नहीं हैं, वो छिपा दिए गए हैं।")}</p>
      {st && st.psc && (
        <p className="mt-1 text-[13px]">🏛️ {t(`State government jobs in ${st.name}: ${st.psc}`, `${st.hi} में state government jobs: ${st.psc}`)}{st.site && <> — <a className="text-accent underline" href={st.site} target="_blank" rel="noopener noreferrer">{st.site.replace(/^https?:\/\//, "")}</a></>}. {t("Their exams follow the same GS + aptitude base you prepare here, plus state-specific GK.", "उनके exams में यही GS + aptitude base आता है, साथ में state का GK।")}</p>
      )}
    </div>
  );
}

/** 12-month view: when each chosen exam usually notifies, holds its stages and declares results. */
export function ExamCalendarView({ examIds }: { examIds: ExamId[] }) {
  const t = useT();
  const L = useL();
  const today = localToday();
  const m0 = Number(today.slice(5, 7));
  const y0 = Number(today.slice(0, 4));
  const cols = Array.from({ length: 12 }, (_, i) => ({ m: ((m0 - 1 + i) % 12) + 1, y: y0 + Math.floor((m0 - 1 + i) / 12) }));
  const next = upcomingEvents(examIds, today, 13).slice(0, 10);
  return (
    <div>
      <div className="table-wrap">
        <table className="text-[12.5px]">
          <thead><tr><th>{t("Exam", "परीक्षा")}</th>{cols.map((c) => <th key={`${c.y}-${c.m}`} className="text-center">{monthName(c.m)}<div className="text-[10.5px] font-normal text-muted">{String(c.y).slice(2)}</div></th>)}</tr></thead>
          <tbody>
            {examIds.map((id) => {
              const cal = CALENDAR[id];
              return (
                <tr key={id}>
                  <td className="whitespace-nowrap font-semibold">{EXAM[id].short}</td>
                  {cal.events.length === 0
                    ? <td colSpan={12} className="text-muted">{L(cal.note)}</td>
                    : cols.map((c) => {
                      const evs = cal.events.filter((e) => monthsOf(e).includes(c.m));
                      return <td key={c.m} className="p-0.5 text-center">{evs.map((e) => <div key={e.what} title={L(e.what)} className={clsx("mb-0.5 rounded px-1 py-0.5 text-[10.5px] font-semibold leading-tight", CAL_KIND[e.kind].tone)}>{t(CAL_KIND[e.kind].en, CAL_KIND[e.kind].hi).split(" ")[0]}</div>)}</td>;
                    })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex flex-wrap gap-2 text-[12px]">{(Object.keys(CAL_KIND) as (keyof typeof CAL_KIND)[]).map((k) => <span key={k} className={clsx("rounded px-1.5 py-0.5 font-semibold", CAL_KIND[k].tone)}>{t(CAL_KIND[k].en, CAL_KIND[k].hi)}</span>)}</div>
      {next.length > 0 && (
        <>
          <h4 className="mb-1 mt-3 text-[14px] font-bold">{t("Next dates to watch (expected)", "आगे की तारीखें (अनुमानित)")}</h4>
          <ul className="grid gap-1 text-[13.5px] sm:grid-cols-2">{next.map((u) => <li key={u.key} className="flex gap-2"><span className="w-20 shrink-0 font-semibold tabular-nums">{monthName(u.month)} {u.year}</span><span>{L(u.ev.what)}</span></li>)}</ul>
        </>
      )}
      <ul className="mt-2 space-y-0.5 text-[12.5px] text-muted">{examIds.map((id) => <li key={id}><b>{EXAM[id].short}:</b> {L(CALENDAR[id].note)}</li>)}</ul>
    </div>
  );
}

/** For each chosen exam: stages with questions, marks, negative marking and the passing rule — shown when the plan is made. */
export function PlanSummary({ examIds }: { examIds: ExamId[] }) {
  const t = useT();
  const L = useL();
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {examIds.map((id) => {
        const e = EXAM[id];
        const pass = CUTOFFS[id]?.passing[0];
        return (
          <div key={id} className="rounded-xl bg-panel p-3 ring-1 ring-border">
            <div className="font-bold">{e.short}</div>
            <div className="table-wrap mt-1.5">
              <table className="text-[13px]">
                <thead><tr><th>{t("Stage", "Stage")}</th><th className="text-right">{t("Questions", "प्रश्न")}</th><th className="text-right">{t("Marks", "अंक")}</th><th className="text-right">{t("Wrong answer", "ग़लत उत्तर")}</th></tr></thead>
                <tbody>
                  {e.stages.filter((st) => st.sections.length).map((st) => {
                    const q = st.sections.reduce((a, x) => a + x.questions, 0);
                    const m = st.sections.reduce((a, x) => a + x.marks, 0);
                    const neg = st.negative ?? e.negative;
                    const per = st.sections[0]!.marks / st.sections[0]!.questions;
                    return <tr key={st.name}><td>{L(st.name)}{st.minutes ? <span className="text-muted"> · {st.minutes} min</span> : null}</td><td className="text-right tabular-nums">{q}</td><td className="text-right tabular-nums">{m}</td><td className="text-right tabular-nums text-bad">{!neg ? t("none", "नहीं") : e.unit === "marks" ? "−⅓ / −⅔" : new Set(st.sections.map((x) => x.marks / x.questions)).size === 1 ? `−${wrongPenalty(id, per, st.negative)}` : neg === 0.25 ? "−¼ × marks" : "−⅓ × marks"}</td></tr>;
                  })}
                </tbody>
              </table>
            </div>
            {pass && <p className="mt-1.5 text-[12.5px]">✅ {L(pass)}</p>}
            {e.salary && <p className="mt-1 text-[12.5px] text-muted">💰 {L(e.salary)}</p>}
          </div>
        );
      })}
      <p className="text-[13px] md:col-span-2">📚 {t("Full syllabus with questions and marks per subject and topic, previous cut-offs and your category targets:", "हर subject और topic के प्रश्न और अंक, पिछले cut-offs और आपकी category के targets के साथ पूरा syllabus:")} <Link href="/govt/syllabus" className="font-semibold text-accent underline">{t("Syllabus page", "Syllabus page")}</Link></p>
    </div>
  );
}
