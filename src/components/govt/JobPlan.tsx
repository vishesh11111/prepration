"use client";
import { useState } from "react";
import clsx from "clsx";
import { useT } from "@/components/Prefs";
import { useL } from "./GovtLang";
import { localToday, useGovt } from "./common";
import { useMyExams } from "./Profile";
import { ExamCalendarView, TIER_LABEL } from "./Recommend";
import { EXAM, type ExamId } from "@/content/govt/exams";
import { CALENDAR, monthName, upcomingEvents, type CalKind } from "@/content/govt/calendar";
import { STATE } from "@/content/govt/states";
import { CATEGORIES } from "@/lib/govt/eligibility";
import { PERMANENT, recommend, suggestedPlan } from "@/lib/govt/recommend";
import { planExams } from "@/lib/govt/plan";

const ageOn = (dob: string, on: string) => {
  let a = Number(on.slice(0, 4)) - Number(dob.slice(0, 4));
  if (on.slice(5) < dob.slice(5)) a--;
  return a;
};

const ACTION: Record<CalKind, [string, string]> = {
  notify: ["Apply on the official site the week it opens — keep photo, signature and category certificate ready", "Form खुलते ही उसी हफ़्ते official site पर apply करो — photo, signature और category certificate तैयार रखो"],
  exam: ["Exam month — last 3 weeks: one full mock a day in the timetable", "Exam का महीना — आख़िरी 3 हफ़्ते: timetable में रोज़ एक full mock"],
  interview: ["Interview / document verification — revise your degree subjects, current affairs and keep documents ready", "Interview / document verification — degree subjects, current affairs दोहराओ और documents तैयार रखो"],
  result: ["Result / joining — if not selected, the next cycle is already in this plan", "Result / joining — select न हो तो अगली cycle इसी plan में है"],
};

/** The student's personal road to a ₹35,000+ government job: ranked exams, when they happen, and what to do each month. */
export function JobPlan() {
  const t = useT();
  const L = useL();
  const g = useGovt();
  const { profile } = useMyExams();
  const s = g.data?.settings ?? null;
  const [saved, setSaved] = useState(false);
  const today = localToday();
  const recs = recommend(profile, today);
  const cat = CATEGORIES.find((c) => c.id === profile.category);
  const nextYear = Number(today.slice(0, 4)) + 1;
  const ageNext = profile.dob ? ageOn(profile.dob, `${nextYear}-08-01`) : null;
  const chosen = s ? planExams(s) : [];
  const st = profile.state ? STATE[profile.state] : undefined;
  const events = upcomingEvents(chosen.length ? chosen : recs.slice(0, 3).map((r) => r.examId), today, 15);
  const byMonth = new Map<string, typeof events>();
  for (const e of events) { const k = `${e.year}-${String(e.month).padStart(2, "0")}`; byMonth.set(k, [...(byMonth.get(k) ?? []), e]); }

  const apply = async (all: boolean) => {
    if (!s) return;
    const sug = suggestedPlan(recs);
    if (!sug) return;
    const extra: ExamId[] = all ? recs.filter((r) => r.tier !== "optional" && r.status === "eligible").map((r) => r.examId) : [];
    const list = [...new Set([sug.exam, ...sug.also, ...extra])];
    await g.saveSettings({ ...s, exam: sug.exam, also: list.filter((x) => x !== sug.exam) });
    setSaved(true);
  };

  return (
    <section className="rounded-2xl border-2 border-accent/40 bg-gradient-to-br from-accent/10 via-panel to-panel p-4 sm:p-5">
      <h2 className="sec-title">🧭 {t(`My job plan for ${nextYear}`, `${nextYear} के लिए मेरा job plan`)}</h2>
      <div className="mb-4 grid gap-2 sm:grid-cols-4">
        <div className="rounded-xl bg-panel p-3 ring-1 ring-border"><div className="text-[13px] text-muted">{t("Target", "लक्ष्य")}</div><div className="font-bold">{t("Government job, ₹35,000+ a month", "सरकारी नौकरी, ₹35,000+ महीना")}</div></div>
        <div className="rounded-xl bg-panel p-3 ring-1 ring-border"><div className="text-[13px] text-muted">{t("Category", "श्रेणी")}</div><div className="font-bold">{cat?.name ?? profile.category}{profile.pwd ? " + PwBD" : ""}{cat?.ageRelax || profile.pwd ? ` (+${(cat?.ageRelax ?? 0) + (profile.pwd ? 10 : 0)} ${t("years age relaxation", "साल age छूट")})` : ""}</div></div>
        <div className="rounded-xl bg-panel p-3 ring-1 ring-border"><div className="text-[13px] text-muted">{t(`Age on 1 Aug ${nextYear}`, `1 Aug ${nextYear} को age`)}</div><div className="font-bold">{ageNext === null ? t("Add your date of birth below", "नीचे अपनी date of birth डालो") : t(`${ageNext} years`, `${ageNext} साल`)}</div></div>
        <div className="rounded-xl bg-panel p-3 ring-1 ring-border"><div className="text-[13px] text-muted">{t("State", "State")}</div><div className="font-bold">{st ? t(st.name, st.hi) : t("Not set — add below", "नहीं डाला — नीचे डालो")}</div>{st && <div className="text-[12.5px] text-muted">{st.psc}</div>}</div>
      </div>

      <div className="table-wrap mb-4">
        <table>
          <thead><tr><th>#</th><th>{t("Exam", "परीक्षा")}</th><th>{t("For you", "आपके लिए")}</th><th>{t("When (every year, expected)", "कब (हर साल, अनुमानित)")}</th><th>{t("Form → income", "Form → आमदनी")}</th><th>{t("Eligible till", "कब तक eligible")}</th><th>{t("Salary", "वेतन")}</th></tr></thead>
          <tbody>
            {recs.map((r, i) => {
              const e = EXAM[r.examId];
              const tier = TIER_LABEL[r.tier];
              const inPlan = chosen.indexOf(r.examId);
              return (
                <tr key={r.examId} className={clsx(inPlan >= 0 && "bg-accent/5")}>
                  <td className="font-bold">{i + 1}</td>
                  <td><div className="font-semibold">{e.short}{inPlan >= 0 && <span className="ml-1.5 rounded bg-ok/15 px-1.5 py-0.5 text-[11px] font-semibold text-ok">{inPlan === 0 ? `★ ${t("main", "मुख्य")}` : `✓ ${t("in plan", "plan में")}`}</span>}</div><div className="text-[13px] text-muted">{r.reasons.slice(0, 2).map((x) => L(x)).join(" · ")}</div></td>
                  <td><span className={clsx("whitespace-nowrap rounded-md px-2 py-0.5 text-[12.5px] font-semibold", tier.tone)}>{t(tier.en, tier.hi)}</span>{!PERMANENT.has(r.examId) && <div className="mt-0.5 text-[11.5px] text-muted">{t("not a permanent post", "permanent post नहीं")}</div>}</td>
                  <td className="min-w-[12rem] text-[13px]">{L(CALENDAR[r.examId].note)}</td>
                  <td className="whitespace-nowrap text-[13.5px]">{t(`~${r.monthsToJob} months`, `~${r.monthsToJob} महीने`)}</td>
                  <td className="whitespace-nowrap text-[13.5px]">{r.lastYear ? t(`${r.lastYear} cycle`, `${r.lastYear} cycle`) : r.examId === "ugc-net-cs" ? t("No limit (Asst Prof)", "कोई limit नहीं (Asst Prof)") : t("No limit", "कोई limit नहीं")}</td>
                  <td className="text-[13px]">{e.salary ? L(e.salary) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h3 className="mb-2 text-[16px] font-bold">{t("Exam calendar of your plan", "आपके plan का exam calendar")}</h3>
      <div className="mb-4 rounded-xl bg-panel p-3 ring-1 ring-border"><ExamCalendarView examIds={chosen.length ? chosen : recs.slice(0, 3).map((r) => r.examId)} /></div>

      <h3 className="mb-2 text-[16px] font-bold">{t("Month by month — what to do", "महीने दर महीने — क्या करना है")}</h3>
      <ol className="mb-4 space-y-2">
        <li className="rounded-xl bg-panel p-3 ring-1 ring-border">
          <div className="font-bold">{t("From today", "आज से")}</div>
          <div className="text-[14px]">{t("Follow the timetable every day: one chapter of the merged syllabus + daily aptitude, a test every 7th day, mistakes into the notebook. The course never skips a day you did not finish.", "रोज़ timetable follow करो: merged syllabus का एक chapter + रोज़ aptitude, हर 7वें दिन test, ग़लतियाँ notebook में। जो दिन पूरा नहीं हुआ, course उसे कभी skip नहीं करता।")}</div>
        </li>
        {[...byMonth.entries()].map(([k, evs]) => (
          <li key={k} className="rounded-xl bg-panel p-3 ring-1 ring-border">
            <div className="font-bold text-accent">{monthName(Number(k.slice(5)))} {k.slice(0, 4)}</div>
            <ul className="mt-1 space-y-1 text-[14px]">{evs.map((u) => <li key={u.key} className="flex gap-2"><span className="text-accent">▸</span><span><b>{L(u.ev.what)}</b> — {t(ACTION[u.ev.kind][0], ACTION[u.ev.kind][1])}</span></li>)}</ul>
          </li>
        ))}
      </ol>

      <div className="rounded-xl bg-warn/10 p-3 text-[14px] ring-1 ring-warn/30">
        ⓘ {t("Months are expected from recent cycles — every notification can move them. Watch the official sites (links on the Syllabus page) and keep your category certificate in the central format for the current year.", "महीने पिछली cycles से अनुमानित हैं — हर notification इन्हें बदल सकता है। Official sites देखते रहो (links Syllabus page पर) और अपना category certificate इस साल के central format में तैयार रखो।")}
      </div>

      {s && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button onClick={() => apply(false)} className="inline-flex h-10 items-center rounded-xl bg-accent px-4 text-[14.5px] font-semibold text-accent-fg">{t("Use the suggested plan", "सुझाया गया plan लगाओ")}</button>
          <button onClick={() => apply(true)} className="inline-flex h-10 items-center rounded-xl px-4 text-[14.5px] font-semibold ring-1 ring-accent/50 hover:bg-accent/10">{t("+ every 'best' and 'good' exam", "+ हर 'सबसे अच्छा' और 'अच्छा' exam")}</button>
          {saved && <span className="text-[14px] font-semibold text-ok">✓ {t("Plan updated — open Today or Timetable", "Plan update हो गया — आज या Timetable खोलो")}</span>}
        </div>
      )}
    </section>
  );
}
