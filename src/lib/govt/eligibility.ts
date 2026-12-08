/**
 * Eligibility checker for government CS/IT exams from the student's profile.
 * Rules follow recent official notifications; reference dates (age cut-off days) are approximations of the usual
 * cycle — the UI always tells the student to confirm with the exact notification.
 */
import type { ExamId } from "@/content/govt/exams";
import { addDays } from "@/lib/schedule/dates";

export type DegreeId =
  | "msc-cs" | "mca" | "mtech-cs" | "btech-cs" | "bsc-cs" | "bca"
  | "btech-other" | "bsc-other" | "ba" | "bcom" | "bba" | "mba" | "pg-other";
export type Category = "obc-ncl" | "general" | "ews" | "sc" | "st";
export type Gender = "male" | "female" | "other";
/** percent = marks in the highest degree (PG for M.Sc.); tenth/twelfth/grad = school and graduation marks */
export type Profile = {
  degree: DegreeId; dob?: string; percent?: number; tenth?: number; twelfth?: number; grad?: number; category: Category; finalYear?: boolean;
  /** state / UT of domicile (id from content/govt/states) — decides state-wise vacancies, language test and state PSC */
  state?: string; gender?: Gender; /** person with benchmark disability (40%+) */ pwd?: boolean;
};

export const DEGREES: { id: DegreeId; name: string; group: "cs" | "other" }[] = [
  { id: "msc-cs", name: "M.Sc. Computer Science / IT", group: "cs" },
  { id: "mca", name: "MCA", group: "cs" },
  { id: "mtech-cs", name: "M.Tech / M.E. (CS / IT)", group: "cs" },
  { id: "btech-cs", name: "B.Tech / B.E. (CS / IT)", group: "cs" },
  { id: "bsc-cs", name: "B.Sc. Computer Science", group: "cs" },
  { id: "bca", name: "BCA", group: "cs" },
  { id: "btech-other", name: "B.Tech / B.E. (other branch — ECE, EE, ME, Civil …)", group: "other" },
  { id: "bsc-other", name: "B.Sc. (other subjects — Maths, Physics, Chemistry, Bio …)", group: "other" },
  { id: "ba", name: "B.A.", group: "other" },
  { id: "bcom", name: "B.Com", group: "other" },
  { id: "bba", name: "BBA / BMS", group: "other" },
  { id: "mba", name: "MBA / PGDM", group: "other" },
  { id: "pg-other", name: "M.A. / M.Sc. / M.Com (other subjects)", group: "other" },
];
export const GENDERS: { id: Gender; name: string }[] = [
  { id: "male", name: "Male" },
  { id: "female", name: "Female" },
  { id: "other", name: "Transgender / other" },
];
export const CATEGORIES: { id: Category; name: string; ageRelax: number }[] = [
  { id: "obc-ncl", name: "OBC (Non-Creamy Layer)", ageRelax: 3 },
  { id: "general", name: "General (UR)", ageRelax: 0 },
  { id: "ews", name: "EWS", ageRelax: 0 },
  { id: "sc", name: "SC", ageRelax: 5 },
  { id: "st", name: "ST", ageRelax: 5 },
];
const relax = (c: Category) => CATEGORIES.find((x) => x.id === c)!.ageRelax;
/** Postgraduate in CS / Computer Applications / IT. */
const isPG = (d: DegreeId) => d === "msc-cs" || d === "mca" || d === "mtech-cs";
/** Any computer-science degree (UG or PG). */
export const isCsDegree = (d: DegreeId) => DEGREES.find((x) => x.id === d)?.group === "cs";
/** Any master's degree (CS or not). */
export const isMasters = (d: DegreeId) => isPG(d) || d === "mba" || d === "pg-other";

export type Eligibility = {
  examId: ExamId;
  status: "eligible" | "not-eligible" | "check";
  headline: string;
  reasons: string[];
  /** last exam cycle (year) you are age-eligible for, if the age limit applies */
  lastYear?: number;
  ageRule?: string;
};

/** The same calendar day `years` earlier. */
const yearsBefore = (d: string, years: number) => `${Number(d.slice(0, 4)) - years}${d.slice(4)}`;

/**
 * Notification convention ("born not earlier than … and not later than …"): for age limits lower–upper counted on
 * ref, eligible if born on/before ref − lower years and on/after (ref − upper years) + 1 day.
 */
export function ageOk(dob: string, ref: string, lower: number, upper: number) {
  return dob <= yearsBefore(ref, lower) && dob >= addDays(yearsBefore(ref, upper), 1);
}

/** Last cycle year (from `from`) in which the person is still within the age limit at month-day `md`. */
function lastCycle(dob: string, md: string, lower: number, upper: number, from: number) {
  let last: number | undefined;
  for (let y = from; y <= from + 25; y++) if (ageOk(dob, `${y}-${md}`, lower, upper)) last = y;
  return last;
}

export function checkEligibility(p: Profile, today: string): Eligibility[] {
  const year = Number(today.slice(0, 4));
  // central-government age relaxation: category + 10 years for PwBD (bank and SSC rules)
  const r = relax(p.category) + (p.pwd ? 10 : 0);
  const female = p.gender === "female" || p.gender === "other";
  const pct = p.percent;
  const out: Eligibility[] = [];

  // ---------------- IBPS SO IT Officer
  {
    const reasons: string[] = [];
    let status: Eligibility["status"] = "eligible";
    if (isPG(p.degree) || p.degree === "btech-cs") reasons.push(p.degree === "btech-cs" ? "A 4-year engineering degree in CS/IT qualifies." : "A postgraduate degree in Computer Science / Computer Applications / IT qualifies (M.Sc. CS, MCA, M.Tech).");
    else if (p.degree === "btech-other") { status = "check"; reasons.push("Only Electronics / ECE / E&TC / E&I engineering branches qualify (besides CS/IT) — check your branch."); }
    else if (p.degree === "bsc-cs" || p.degree === "bca") { status = "check"; reasons.push("A B.Sc./BCA alone does not qualify — you also need the NIELIT (DOEACC) 'B' level certificate."); }
    else { status = "not-eligible"; reasons.push("IT Officer needs a CS/IT/Electronics engineering degree, a PG in CS/IT, or a graduation plus the NIELIT 'B' level certificate."); }
    const upper = 30 + r;
    let lastYear: number | undefined;
    if (p.dob) {
      lastYear = lastCycle(p.dob, "08-01", 20, upper, year);
      if (lastYear === undefined) { status = "not-eligible"; reasons.push(`Age limit 20–${upper} (with your category relaxation) is crossed for upcoming cycles.`); }
      else reasons.push(`By age you can apply in every cycle up to the ${lastYear} notification (age 20–${upper} with ${r ? `+${r} years ${p.category === "obc-ncl" ? "OBC-NCL" : "category"} relaxation` : "no relaxation"}).`);
    }
    out.push({ examId: "ibps-so-it", status, lastYear, ageRule: `20–30 years (+${r} for your category → up to ${upper}), counted on the cut-off date in the notification (usually 1 July/1 August).`, headline: status === "eligible" ? "You are eligible" : status === "check" ? "Eligible only with an extra certificate" : "Not eligible by age", reasons });
  }

  // ---------------- GATE CSE
  {
    const sci = isCsDegree(p.degree) || p.degree === "btech-other" || p.degree === "bsc-other";
    out.push({ examId: "gate-cse", status: sci ? "eligible" : "check", headline: sci ? "You are eligible (no age limit)" : "You may register, but the CS paper needs a CS background", ageRule: "No age limit.",
      reasons: [isPG(p.degree) ? "Master's degree holders in science/CS (and MCA) can appear. GATE score is valid for 3 years." : sci ? "Students from the 3rd year of an undergraduate degree onwards can appear." : "Since 2023 arts/commerce graduates may register for GATE, but the CS paper is engineering-level computer science and maths — rarely worth it without a CS degree.", "GATE opens M.Tech/Ph.D. admissions and PSU/research-lab jobs that recruit through GATE scores."] });
  }

  // ---------------- UGC NET CS
  {
    const reasons: string[] = [];
    const minPct = p.category === "general" || p.category === "ews" ? 55 : 50;
    let status: Eligibility["status"] = "eligible";
    if (isPG(p.degree)) {
      if (pct === undefined) { status = "check"; reasons.push(`You need at least ${minPct}% in your master's degree (${minPct === 50 ? "relaxed for OBC-NCL" : "General"}). Enter your percentage to check.`); }
      else if (pct >= minPct) reasons.push(`Your ${pct}% meets the ${minPct}% minimum in the master's degree.`);
      else { status = "not-eligible"; reasons.push(`You need at least ${minPct}% in the master's degree; you entered ${pct}%.`); }
    } else if (p.degree === "btech-cs") { status = "check"; reasons.push("Only 4-year undergraduate degree holders with at least 75% (70% for OBC-NCL/SC/ST) can apply — and only for JRF/Ph.D. eligibility as per current rules."); }
    else if (isMasters(p.degree)) { status = "not-eligible"; reasons.push("UGC NET Computer Science needs a master's in CS / Computer Applications / IT / Electronics. With your master's you can take UGC NET in your own subject instead."); }
    else { status = "not-eligible"; reasons.push("A master's degree is required."); }
    let lastYear: number | undefined;
    if (p.dob && status !== "not-eligible") {
      const jrfRelax = relax(p.category) || female || p.pwd ? 5 : 0;
      lastYear = lastCycle(p.dob, "12-01", 0, 30 + jrfRelax, year);
      reasons.push(lastYear ? `JRF (fellowship) age limit: you can attempt JRF until the ${lastYear} December cycle (30 years${jrfRelax ? " + 5 for OBC-NCL/SC/ST/PwD/women" : ""}).` : "You are above the JRF age limit, but Assistant Professor eligibility has NO age limit.");
    }
    out.push({ examId: "ugc-net-cs", status, lastYear, ageRule: "Assistant Professor: no age limit. JRF: up to 30 years (+5 for OBC-NCL/SC/ST/women → up to 35).", headline: status === "eligible" ? "You are eligible" : status === "check" ? "Check your percentage" : "Not eligible", reasons });
  }

  // ---------------- ISRO Scientist SC (CS)
  {
    const reasons: string[] = [];
    let status: Eligibility["status"] = "eligible";
    if (p.degree !== "btech-cs") { status = "not-eligible"; reasons.push("ISRO Scientist/Engineer 'SC' (Computer Science) asks for a B.E./B.Tech in Computer Science (65% / CGPA 6.84). An M.Sc. CS or MCA is not accepted for this post — don't spend time on it unless a notification says otherwise."); }
    else if (pct !== undefined && pct < 65) { status = "not-eligible"; reasons.push("Minimum 65% aggregate (CGPA 6.84/10) is required."); }
    if (p.dob && status === "eligible") {
      const upper = 28 + r;
      const ok = ageOk(p.dob, today, 0, upper);
      if (!ok) { status = "not-eligible"; reasons.push(`Age limit 28 (+${r} → ${upper}) is crossed.`); }
    }
    out.push({ examId: "isro-cs", status, ageRule: `Up to 28 years (+${r} for your category) on the closing date.`, headline: status === "eligible" ? "You are eligible" : "Not eligible for you", reasons });
  }
  // ---------------- Age-limited officer exams (Bank PO, SBI SO Systems, LIC AAO)
  const officer = (examId: ExamId, lower: number, md: string, degreeOk: boolean, degreeText: string, noDegreeText: string) => {
    const reasons: string[] = [degreeOk ? degreeText : noDegreeText];
    let status: Eligibility["status"] = degreeOk ? "eligible" : "not-eligible";
    const upper = 30 + r;
    let lastYear: number | undefined;
    if (p.dob && status === "eligible") {
      lastYear = lastCycle(p.dob, md, lower, upper, year);
      if (lastYear === undefined) { status = "not-eligible"; reasons.push(`Age limit ${lower}–${upper} (with your category relaxation) is crossed for upcoming cycles.`); }
      else reasons.push(`By age you can apply in every cycle up to the ${lastYear} notification (age ${lower}–${upper}${r ? ` with +${r} years ${p.category === "obc-ncl" ? "OBC-NCL" : "category"} relaxation` : ""}).`);
    }
    out.push({ examId, status, lastYear, ageRule: `${lower}–30 years (+${r} for your category → up to ${upper}), counted on the cut-off date in the notification.`, headline: status === "eligible" ? "You are eligible" : degreeOk ? "Not eligible by age" : "Not eligible", reasons });
  };
  officer("ibps-po", 20, "08-01", true, "Any graduate can apply — your degree qualifies (SBI PO asks 21–30; RRB PO 18–30).", "");
  officer("sbi-so-it", 21, "04-01", isPG(p.degree) || p.degree === "btech-cs", "B.E./B.Tech, MCA or M.Sc./M.Tech in CS/IT qualifies for Assistant Manager (Systems).", "A B.Sc./BCA alone does not qualify for SBI Assistant Manager (Systems).");
  officer("lic-aao", 21, "08-01", true, "Any graduate can apply for the Generalist post — your degree qualifies.", "");

  // ---------------- SSC CGL, IBPS Clerk, RRB NTPC (any graduate)
  const graduate = (examId: ExamId, lower: number, upper0: number, md: string, degreeText: string, extra: (lastYear?: number) => string[], refNextYear = false) => {
    const reasons: string[] = [degreeText];
    let status: Eligibility["status"] = "eligible";
    const upper = upper0 + r;
    let lastYear: number | undefined;
    if (p.dob) {
      const ly = lastCycle(p.dob, md, lower, upper, year + (refNextYear ? 1 : 0));
      lastYear = ly === undefined ? undefined : ly - (refNextYear ? 1 : 0);
      if (lastYear === undefined) { status = "not-eligible"; reasons.push(`Age limit ${lower}–${upper} (with your relaxation) is crossed for upcoming cycles.`); }
      else reasons.push(`By age you can apply in every cycle up to the ${lastYear} notification (age ${lower}–${upper}${r ? ` with +${r} years relaxation` : ""}).`);
    }
    reasons.push(...extra(lastYear));
    out.push({ examId, status, lastYear, ageRule: `${lower}–${upper0} years (+${r} for you → up to ${upper}), counted on ${refNextYear ? "1 January after the notification" : "the cut-off date in the notification (usually 1 August)"}.`, headline: status === "eligible" ? "You are eligible" : "Not eligible by age", reasons });
  };
  graduate("ssc-cgl", 18, 32, "08-01", "Any graduate can apply — your degree qualifies.", () => {
    const x: string[] = [];
    if (p.dob) {
      const y27 = lastCycle(p.dob, "08-01", 18, 27 + r, year);
      x.push(y27 ? `Many posts have a lower limit of 27 (+${r}) — you stay eligible for those until the ${y27} cycle; the 30/32-year posts (Inspector, ASO …) longer.` : `Posts with the 27-year limit (+${r}) are already closed for you; posts with 30/32-year limits are still open.`);
    }
    if (female || p.category === "sc" || p.category === "st" || p.pwd) x.push("No application fee for you (women, SC, ST, PwBD and ex-servicemen are exempt).");
    return x;
  });
  graduate("ibps-clerk", 20, 28, "08-01", "Any graduate with computer knowledge can apply — your degree qualifies.", () => ["You must know the official language of the state you apply for (language test unless you studied it in 10th/12th)."]);
  graduate("rrb-ntpc", 18, 33, "01-01", "Any graduate can apply for the graduate-level NTPC posts — your degree qualifies.", () => (female || p.category === "sc" || p.category === "st" || p.pwd ? ["Reduced fee ₹250 for you, refunded after you appear in CBT 1."] : []), true);
  return out;
}

/** Exams the student can take (anything marked not-eligible is hidden everywhere in the app). */
export const eligibleExamIds = (p: Profile, today: string): ExamId[] => checkEligibility(p, today).filter((e) => e.status !== "not-eligible").map((e) => e.examId);

/** What the student's marks mean, in plain words. */
export function marksAdvice(p: Profile): { ok: boolean; text: string }[] {
  const out: { ok: boolean; text: string }[] = [];
  const minNet = p.category === "general" || p.category === "ews" ? 55 : 50;
  if (p.percent !== undefined && isPG(p.degree)) out.push({ ok: p.percent >= minNet, text: `Post-graduation ${p.percent}%: ${p.percent >= minNet ? `clears the UGC NET minimum (${minNet}% for your category) — and the 55% needed for Assistant Professor posts` : `below the UGC NET minimum of ${minNet}%`}.` });
  out.push(isCsDegree(p.degree)
    ? { ok: true, text: "IBPS SO IT and GATE have no minimum percentage — your 10th, 12th and graduation marks do not affect eligibility." }
    : { ok: true, text: "SSC, bank (PO/Clerk), LIC and railway exams ask only for a pass in graduation — no minimum percentage." });
  if (p.grad !== undefined) out.push({ ok: p.grad >= 60, text: p.grad >= 65 ? `Graduation ${p.grad}%: meets even the 60–65% condition some PSUs and research organisations use.` : p.grad >= 60 ? `Graduation ${p.grad}%: exactly at the 60% line some organisations use — you qualify where "60% or above" is asked, not where 65% is asked. Always read that line in a notification.` : `Graduation ${p.grad}%: below the 60% that a few organisations ask for — prefer exams without a graduation cut-off (IBPS SO, UGC NET, GATE).` });
  if (p.tenth !== undefined || p.twelfth !== undefined) out.push({ ok: true, text: `10th ${p.tenth ?? "—"}% / 12th ${p.twelfth ?? "—"}%: none of your target exams use school marks. A few PSU recruitments ask for 50–60% in 10th/12th — you meet a 50% condition; check notifications that ask for 60%.` });
  return out;
}

/** Other government options worth checking for an M.Sc. CS graduate (not in the built-in plan). */
export const OTHER_OPTIONS = [
  { name: "SBI SO — Assistant Manager (Systems) / Deputy Manager (Systems)", note: "Usually accepts B.E./B.Tech, MCA or M.Tech/M.Sc. in CS/IT/ECE. Professional-knowledge syllabus is the same as IBPS SO IT — your preparation here covers it." },
  { name: "RBI, NABARD, SIDBI and other banks' IT / Specialist Officer posts", note: "Irregular notifications; same IT syllabus plus some banking awareness." },
  { name: "NIELIT / MeitY Scientist 'B' and Scientific Assistant", note: "Often accept M.Sc. (CS/IT/Electronics); some recruitments are through GATE score — another reason to take GATE." },
  { name: "Assistant Professor in colleges (UGC NET + state PSC / college recruitment)", note: "M.Sc. CS + UGC NET is the standard route; no age limit." },
  { name: "KVS / NVS / State PGT Computer Science (teacher)", note: "M.Sc. CS / MCA usually qualifies; check whether a B.Ed. is required in the specific notification." },
  { name: "C-DAC, DRDO (via GATE), state electronics corporations", note: "Mostly GATE-based or own written tests for M.Sc./MCA candidates." },
];
