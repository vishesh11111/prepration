"use client";
import { useState } from "react";
import clsx from "clsx";
import { useT } from "@/components/Prefs";
import { useL } from "./GovtLang";
import { localToday, useGovt } from "./common";
import { useMyExams } from "./Profile";
import { CAREER_EXAMS, CAREER_PHASES, ROLE_LABEL } from "@/content/govt/career";
import { EXAM } from "@/content/govt/exams";
import { checkEligibility, CATEGORIES } from "@/lib/govt/eligibility";
import { planExams } from "@/lib/govt/plan";

const ageOn = (dob: string, on: string) => {
  let a = Number(on.slice(0, 4)) - Number(dob.slice(0, 4));
  if (on.slice(5) < dob.slice(5)) a--;
  return a;
};

/** The student's personal plan to a ₹35,000+ government job: which exams, in what order, and when. */
export function JobPlan() {
  const t = useT();
  const L = useL();
  const g = useGovt();
  const { profile } = useMyExams();
  const s = g.data?.settings ?? null;
  const [saved, setSaved] = useState(false);
  const today = localToday();
  const elig = new Map(checkEligibility(profile, today).map((e) => [e.examId, e]));
  const rows = CAREER_EXAMS.filter((c) => elig.get(c.examId)?.status !== "not-eligible");
  const cat = CATEGORIES.find((c) => c.id === profile.category);
  const age2027 = profile.dob ? ageOn(profile.dob, "2027-08-01") : null;
  const chosen = s ? planExams(s) : [];

  const apply = async (withOptional: boolean) => {
    if (!s) return;
    const list = rows.filter((r) => r.role !== "optional" || (withOptional && (r.examId === "ibps-po" || r.examId === "lic-aao"))).map((r) => r.examId);
    const main = list.includes("ibps-so-it") ? "ibps-so-it" : list[0]!;
    await g.saveSettings({ ...s, exam: main, also: list.filter((x) => x !== main) });
    setSaved(true);
  };

  return (
    <section className="rounded-2xl border-2 border-accent/40 bg-gradient-to-br from-accent/10 via-panel to-panel p-4 sm:p-5">
      <h2 className="sec-title">🧭 {t("My job plan for 2027", "2027 के लिए मेरा job plan")}</h2>
      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl bg-panel p-3 ring-1 ring-border"><div className="text-[13px] text-muted">{t("Target", "लक्ष्य")}</div><div className="font-bold">{t("Government job, ₹35,000+ a month", "सरकारी नौकरी, ₹35,000+ महीना")}</div></div>
        <div className="rounded-xl bg-panel p-3 ring-1 ring-border"><div className="text-[13px] text-muted">{t("Category", "श्रेणी")}</div><div className="font-bold">{cat?.name ?? profile.category}{cat?.ageRelax ? ` (+${cat.ageRelax} ${t("years age relaxation", "साल age छूट")})` : ""}</div></div>
        <div className="rounded-xl bg-panel p-3 ring-1 ring-border"><div className="text-[13px] text-muted">{t("Age on 1 Aug 2027", "1 Aug 2027 को age")}</div><div className="font-bold">{age2027 === null ? t("Add your date of birth below", "नीचे अपनी date of birth डालो") : t(`${age2027} years — inside every limit below`, `${age2027} साल — नीचे की हर limit के अंदर`)}</div></div>
      </div>

      <div className="table-wrap mb-4">
        <table>
          <thead><tr><th>#</th><th>{t("Exam", "परीक्षा")}</th><th>{t("Role in your plan", "आपके plan में भूमिका")}</th><th>{t("When (expected)", "कब (अनुमानित)")}</th><th>{t("Result / income", "Result / आमदनी")}</th><th>{t("Eligible till", "कब तक eligible")}</th><th>{t("Salary", "वेतन")}</th></tr></thead>
          <tbody>
            {rows.map((r, i) => {
              const e = EXAM[r.examId];
              const el = elig.get(r.examId);
              const role = ROLE_LABEL[r.role];
              return (
                <tr key={r.examId}>
                  <td className="font-bold">{i + 1}</td>
                  <td><div className="font-semibold">{e.short}{chosen.includes(r.examId) && <span className="ml-1.5 rounded bg-ok/15 px-1.5 py-0.5 text-[11px] font-semibold text-ok">✓ {t("in plan", "plan में")}</span>}</div><div className="text-[13px] text-muted">{L(r.why)}</div></td>
                  <td><span className={clsx("whitespace-nowrap rounded-md px-2 py-0.5 text-[12.5px] font-semibold", role.tone)}>{t(role.en, role.hi)}</span></td>
                  <td className="text-[13.5px]">{L(r.when)}</td>
                  <td className="text-[13.5px]">{L(r.resultBy)}</td>
                  <td className="whitespace-nowrap text-[13.5px]">{el?.lastYear ? t(`${el.lastYear} cycle`, `${el.lastYear} cycle`) : r.examId === "ugc-net-cs" ? t("No limit (Asst Prof)", "कोई limit नहीं (Asst Prof)") : r.examId === "gate-cse" ? t("No limit", "कोई limit नहीं") : "—"}</td>
                  <td className="text-[13.5px]">{e.salary ? L(e.salary) : "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h3 className="mb-2 text-[16px] font-bold">{t("Step by step", "क़दम दर क़दम")}</h3>
      <ol className="mb-4 grid gap-3 md:grid-cols-2">
        {CAREER_PHASES.map((p, i) => (
          <li key={p.title} className="rounded-xl bg-panel p-3 ring-1 ring-border">
            <div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-[13px] font-bold text-accent-fg">{i + 1}</span><span className="font-bold">{L(p.title)}</span></div>
            <div className="mt-0.5 text-[13px] font-semibold text-accent">{L(p.when)}</div>
            <ul className="mt-1.5 space-y-1 text-[14px]">{p.points.map((x, k) => <li key={k} className="flex gap-2"><span className="text-accent">▸</span><span>{L(x)}</span></li>)}</ul>
          </li>
        ))}
      </ol>

      <div className="rounded-xl bg-warn/10 p-3 text-[14px] ring-1 ring-warn/30">
        ⓘ {t("Bank exams of the 2027 cycle usually finish with joining in early 2028; UGC NET June 2027 (JRF ₹37,000 a month) and an early-2027 SBI PO/SO notification are the fastest routes to income within 2027. Dates are expected from recent cycles — watch the official sites.", "2027 cycle के bank exams में आम तौर पर joining 2028 की शुरुआत में होती है; 2027 के अंदर आमदनी के सबसे तेज़ रास्ते UGC NET June 2027 (JRF ₹37,000 महीना) और 2027 की शुरुआत में आने वाला SBI PO/SO notification हैं। Dates पिछली cycles से अंदाज़न हैं — official sites देखते रहो।")}
      </div>

      {s && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button onClick={() => apply(false)} className="inline-flex h-10 items-center rounded-xl bg-accent px-4 text-[14.5px] font-semibold text-accent-fg">{t("Use this plan: IBPS SO + NET + SBI SO", "यह plan लगाओ: IBPS SO + NET + SBI SO")}</button>
          <button onClick={() => apply(true)} className="inline-flex h-10 items-center rounded-xl px-4 text-[14.5px] font-semibold ring-1 ring-accent/50 hover:bg-accent/10">{t("+ Bank PO and LIC AAO too", "+ Bank PO और LIC AAO भी")}</button>
          {saved && <span className="text-[14px] font-semibold text-ok">✓ {t("Plan updated — open Today or Timetable", "Plan update हो गया — आज या Timetable खोलो")}</span>}
        </div>
      )}
    </section>
  );
}
