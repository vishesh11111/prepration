"use client";
import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { useT } from "@/components/Prefs";
import { useL } from "./GovtLang";
import { localToday } from "./common";
import { EXAM, type ExamId } from "@/content/govt/exams";
import { CALENDAR, CAL_KIND, monthName, monthsOf, upcomingEvents } from "@/content/govt/calendar";
import { CUTOFFS } from "@/content/govt/cutoffs";
import { STATE } from "@/content/govt/states";
import { bestCombos, jobLadder, recommend, suggestedPlan, syllabusShare, type Combo, type Tier } from "@/lib/govt/recommend";
import { courseInfo, planExams, type GovtSettings } from "@/lib/govt/plan";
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

const LEVEL: Record<"easy" | "medium" | "hard", { en: string; hi: string; tone: string }> = {
  easy: { en: "Easy", hi: "आसान", tone: "bg-ok/15 text-ok" },
  medium: { en: "Medium", hi: "मध्यम", tone: "bg-warn/20 text-fg" },
  hard: { en: "Hard", hi: "कठिन", tone: "bg-bad/15 text-bad" },
};
const CHANCE: Record<"high" | "medium" | "low", { en: string; hi: string; tone: string }> = {
  high: { en: "High", hi: "ज़्यादा", tone: "bg-ok/15 text-ok" },
  medium: { en: "Medium", hi: "मध्यम", tone: "bg-warn/20 text-fg" },
  low: { en: "Low", hi: "कम", tone: "bg-bad/15 text-bad" },
};
const COMBO: Record<Combo["key"], { en: string; hi: string; desc: string; descHi: string }> = {
  single: { en: "One exam only", hi: "सिर्फ़ एक exam", desc: "Shortest course, full focus on your easiest permanent job.", descHi: "सबसे छोटा course, आपकी सबसे आसान permanent job पर पूरा focus." },
  pair: { en: "Best pair", hi: "सबसे अच्छी जोड़ी", desc: "Two exams with the most shared syllabus — a second chance for little extra study.", descHi: "सबसे ज़्यादा common syllabus वाले दो exams — थोड़ी extra पढ़ाई में दूसरा मौक़ा।" },
  best: { en: "Recommended plan", hi: "सुझाया गया plan", desc: "Best balance of chances, pay and extra study.", descHi: "मौक़े, वेतन और extra पढ़ाई का सबसे अच्छा balance." },
  max: { en: "Maximum chances", hi: "ज़्यादा से ज़्यादा मौक़े", desc: "Every exam with a fair chance — longer course, more exams to write.", descHi: "हर exam जिसमें अच्छा मौक़ा है — लंबा course, ज़्यादा exams देने होंगे।" },
};
const Pill = ({ tone, children }: { tone: string; children: React.ReactNode }) => <span className={clsx("whitespace-nowrap rounded-md px-1.5 py-0.5 text-[12px] font-semibold", tone)}>{children}</span>;

/**
 * Jobs from easiest to hardest for this profile, and ready combinations (single exam or several) that can be applied
 * to the study plan in one click — the timetable then follows that choice.
 */
export function JobLadder({ profile, settings, onApply }: { profile: Profile; settings: GovtSettings | null; onApply: (v: { exam: ExamId; also: ExamId[] }) => Promise<void> }) {
  const t = useT();
  const L = useL();
  const today = localToday();
  const rows = jobLadder(profile, today);
  const combos = bestCombos(profile, today);
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const base: GovtSettings = settings ?? { exam: combos[0]?.exam ?? "ibps-so-it", start: today, restDay: null, pace: 1, hours: 5 };
  const current = settings ? planExams(settings) : [];
  const same = (c: Combo) => current.length === 1 + c.also.length && current[0] === c.exam && c.also.every((x) => current.includes(x));
  const len = (c: Combo) => courseInfo({ ...base, exam: c.exam, also: c.also });
  const single = combos[0] ? len(combos[0]).total : 0;
  return (
    <div className="space-y-4">
      <div>
        <h3 className="mb-1 text-[15px] font-bold">🪜 {t("Jobs for you — easiest first", "आपके लिए jobs — सबसे आसान पहले")}</h3>
        <p className="mb-2 text-[13px] text-muted">{t("Competition = how many people fight for a seat. New syllabus = what your degree does not already cover. Chance = how likely selection is once you finish the whole course and follow the daily timetable (estimate, not a promise).", "Competition = एक seat के लिए कितने लोग लड़ते हैं। नया syllabus = जो आपकी degree में पहले से नहीं आता। Chance = पूरा course और रोज़ का timetable पूरा करने के बाद selection कितना संभव है (अनुमान, वादा नहीं)।")}</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>{t("Exam", "परीक्षा")}</th><th>{t("Competition", "Competition")}</th><th>{t("New syllabus to learn", "नया syllabus सीखना")}</th><th>{t("Chance after the course", "Course के बाद chance")}</th><th>{t("Pay / month", "वेतन / महीना")}</th><th>{t("Held", "कब होता है")}</th></tr></thead>
            <tbody>
              {rows.map((r, i) => {
                const f = FREQ[CALENDAR[r.examId].frequency];
                const k = current.indexOf(r.examId);
                return (
                  <tr key={r.examId} className={clsx(k >= 0 && "bg-accent/5")}>
                    <td className="font-bold">{i + 1}</td>
                    <td><div className="font-semibold">{EXAM[r.examId].short}{k >= 0 && <span className="ml-1.5 text-[11px] font-semibold text-ok">{k === 0 ? `★ ${t("main", "मुख्य")}` : `✓ ${t("in plan", "plan में")}`}</span>}</div><div className="text-[12.5px] text-muted">{L(r.reasons[0] ?? "")}</div></td>
                    <td><Pill tone={LEVEL[r.compete].tone}>{t(LEVEL[r.compete].en, LEVEL[r.compete].hi)}</Pill></td>
                    <td><Pill tone={LEVEL[r.learn].tone}>{t(LEVEL[r.learn].en, LEVEL[r.learn].hi)}</Pill></td>
                    <td><Pill tone={CHANCE[r.chance].tone}>{t(CHANCE[r.chance].en, CHANCE[r.chance].hi)}</Pill></td>
                    <td className="whitespace-nowrap text-[13.5px]">{r.gross ? `₹${r.gross.toLocaleString("en-IN")}+` : "—"}</td>
                    <td className="whitespace-nowrap text-[13.5px]">{t(f[0], f[1])}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div>
        <h3 className="mb-1 text-[15px] font-bold">🧩 {t("Best combinations — single or together", "सबसे अच्छे combinations — अकेला या साथ में")}</h3>
        <p className="mb-2 text-[13px] text-muted">{t("Choose one — the daily timetable, chapters, tests and job plan are rebuilt for it. Exams with a shared syllabus are learnt once.", "कोई एक चुनो — रोज़ का timetable, chapters, tests और job plan उसी के लिए दोबारा बनते हैं। Common syllabus वाले exams एक बार में सीखे जाते हैं।")}</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {combos.map((c) => {
            const info = len(c);
            const on = same(c);
            return (
              <div key={c.key} className={clsx("flex flex-col rounded-xl border-2 p-3", on ? "border-ok bg-ok/5" : c.key === "best" ? "border-accent" : "border-border")}>
                <div className="font-bold">{t(COMBO[c.key].en, COMBO[c.key].hi)}{c.key === "best" && <span className="ml-1 text-[12px] font-semibold text-accent">★ {t("suggested", "सुझाया")}</span>}</div>
                <div className="mt-1 flex flex-wrap gap-1">{[c.exam, ...c.also].map((x, i) => <span key={x} className={clsx("rounded-full px-2 py-0.5 text-[12.5px] font-medium", i === 0 ? "bg-accent text-accent-fg" : "bg-panel-2 ring-1 ring-border")}>{i === 0 && "★ "}{EXAM[x].short}</span>)}</div>
                <p className="mt-1.5 text-[13px] text-muted">{t(COMBO[c.key].desc, COMBO[c.key].descHi)}</p>
                <ul className="mt-1.5 space-y-0.5 text-[13px]">
                  <li>📅 {t(`Course: ${info.total} study days`, `Course: ${info.total} दिन`)}{info.total > single && <span className="text-muted"> ({t(`+${info.total - single} days`, `+${info.total - single} दिन`)})</span>}</li>
                  {c.also.length > 0 && <li>🔗 {t(`${c.shared}% of the other exams' marks share your main exam's syllabus`, `बाक़ी exams के ${c.shared}% marks का syllabus main exam जैसा`)}</li>}
                  <li>🎯 {t(`${1 + c.also.length} chance(s) a year to get selected`, `selection के ${1 + c.also.length} मौक़े हर साल`)}</li>
                </ul>
                <div className="mt-auto pt-2">
                  {on ? <span className="text-[13.5px] font-semibold text-ok">✓ {t("Your current plan", "आपका अभी का plan")}</span>
                    : <button disabled={!!busy} onClick={async () => { setBusy(c.key); try { await onApply({ exam: c.exam, also: c.also }); setDone(c.key); } finally { setBusy(null); } }} className="inline-flex h-9 items-center rounded-lg bg-accent px-3 text-[13.5px] font-semibold text-accent-fg disabled:opacity-50">{busy === c.key ? t("Saving…", "सेव हो रहा है…") : t("Use this", "यही लगाओ")}</button>}
                  {done === c.key && !on && <span className="ml-2 text-[13px] text-ok">✓</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
