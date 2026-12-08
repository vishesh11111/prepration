"use client";
import clsx from "clsx";
import { Field, Input, Select } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { EXAM, EXAMS } from "@/content/govt/exams";
import { CATEGORIES, DEGREES, GENDERS, checkEligibility, eligibleExamIds, type Profile } from "@/lib/govt/eligibility";
import { STATES } from "@/content/govt/states";
import { localToday, useGovt } from "./common";
import { useL } from "./GovtLang";

/** The student's profile (saved, or the built-in defaults) and the exams they are eligible for. */
export function useMyExams() {
  const g = useGovt();
  const profile = g.data?.settings?.profile ?? DEFAULT_PROFILE;
  const ids = eligibleExamIds(profile, localToday());
  return { profile, ids, exams: EXAMS.filter((e) => ids.includes(e.id)) };
}

/** Defaults = this student's own details (M.Sc. CS, OBC-NCL, marks 55 / 56 / 60 / 70) — editable on the Eligibility page. */
export const DEFAULT_PROFILE: Profile = { degree: "msc-cs", category: "obc-ncl", tenth: 55, twelfth: 56, grad: 60, percent: 70 };

export function ProfileForm({ value, onChange }: { value: Profile; onChange: (p: Profile) => void }) {
  const t = useT();
  const pg = ["msc-cs", "mca", "mtech-cs", "mba", "pg-other"].includes(value.degree);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={t("Your highest degree", "आपकी सबसे ऊँची डिग्री")} hint={t("Graduation stream decides which exams you can take.", "Graduation की stream से तय होता है कि कौन-से exams दे सकते हो।")}>
        <Select value={value.degree} onChange={(e) => { const degree = e.target.value as Profile["degree"]; const pgNow = ["msc-cs", "mca", "mtech-cs", "mba", "pg-other"].includes(degree); onChange({ ...value, degree, percent: pgNow ? value.percent : undefined }); }}>
          <optgroup label={t("Computer science / IT", "Computer science / IT")}>{DEGREES.filter((d) => d.group === "cs").map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</optgroup>
          <optgroup label={t("Other streams", "दूसरी streams")}>{DEGREES.filter((d) => d.group === "other").map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</optgroup>
        </Select>
      </Field>
      <Field label={t("Category", "श्रेणी")} hint={t("OBC only if Non-Creamy Layer (family income under the limit).", "OBC केवल नॉन-क्रीमी लेयर होने पर।")}>
        <Select value={value.category} onChange={(e) => onChange({ ...value, category: e.target.value as Profile["category"] })}>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </Field>
      <Field label={t("State / UT (domicile)", "State / UT (domicile)")} hint={t("Used for state-wise bank clerk vacancies, the language test and your state PSC.", "State-wise bank clerk vacancies, language test और आपके state PSC के लिए।")}>
        <Select value={value.state ?? ""} onChange={(e) => onChange({ ...value, state: e.target.value || undefined })}>
          <option value="">{t("Choose your state", "अपना state चुनो")}</option>
          {STATES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </Select>
      </Field>
      <Field label={t("Gender", "लिंग")} hint={t("Women get fee waivers (SSC, Railways) and +5 years for UGC NET JRF.", "महिलाओं को fee में छूट (SSC, Railways) और UGC NET JRF में +5 साल।")}>
        <Select value={value.gender ?? ""} onChange={(e) => onChange({ ...value, gender: (e.target.value || undefined) as Profile["gender"] })}>
          <option value="">{t("Prefer not to say", "नहीं बताना")}</option>
          {GENDERS.map((x) => <option key={x.id} value={x.id}>{t(x.name, x.id === "male" ? "पुरुष" : x.id === "female" ? "महिला" : "ट्रांसजेंडर / अन्य")}</option>)}
        </Select>
      </Field>
      <Field label={t("Date of birth", "जन्म तिथि")} hint={t("Used only to calculate age limits.", "सिर्फ़ आयु सीमा के लिए।")}>
        <Input type="date" value={value.dob ?? ""} onChange={(e) => onChange({ ...value, dob: e.target.value || undefined })} />
      </Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm">
        <input type="checkbox" className="h-4 w-4" checked={!!value.pwd} onChange={(e) => onChange({ ...value, pwd: e.target.checked || undefined })} />
        {t("Person with benchmark disability (PwBD, 40%+) — +10 years age relaxation", "Benchmark disability (PwBD, 40%+) — age में +10 साल की छूट")}
      </label>
      <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-4">
        {([["tenth", t("10th %", "10वीं %")], ["twelfth", t("12th %", "12वीं %")], ["grad", t("Graduation %", "स्नातक %")], ...(pg ? [["percent", t("Post-graduation %", "स्नातकोत्तर %")]] : [])] as [keyof Profile, string][]).map(([k, label]) => (
          <Field key={k} label={label}>
            <Input type="number" min={0} max={100} step={0.1} value={(value[k] as number | undefined) ?? ""} onChange={(e) => onChange({ ...value, [k]: e.target.value === "" ? undefined : Number(e.target.value) })} />
          </Field>
        ))}
      </div>
    </div>
  );
}

const TONE = { eligible: "border-ok/40 bg-ok/5", check: "border-warn/40 bg-warn/5", "not-eligible": "border-bad/40 bg-bad/5" } as const;
const ICON = { eligible: "✅", check: "⚠️", "not-eligible": "❌" } as const;

export function EligibilityCards({ profile, today, compact }: { profile: Profile; today: string; compact?: boolean }) {
  const t = useT();
  const L = useL();
  const all = checkEligibility(profile, today);
  const res = all.filter((r) => r.status !== "not-eligible");
  const hidden = all.length - res.length;
  return (
    <div className={clsx("grid gap-3", !compact && "md:grid-cols-2")}>
      {res.map((r) => (
        <div key={r.examId} className={clsx("rounded-xl border p-3", TONE[r.status])}>
          <div className="flex items-start justify-between gap-2">
            <div className="font-semibold">{EXAM[r.examId].name}</div>
            <span className="max-w-[55%] text-right text-sm">{ICON[r.status]} {L(r.headline)}</span>
          </div>
          {r.lastYear && <div className="mt-1 text-xs font-medium">{t(`Age-eligible until the ${r.lastYear} cycle`, `${r.lastYear} चक्र तक आयु-पात्र`)}</div>}
          <ul className="mt-1.5 space-y-1 text-[13px]">{r.reasons.map((x, i) => <li key={i} className="flex gap-1.5"><span className="text-muted">•</span>{L(x)}</li>)}</ul>
          {!compact && r.ageRule && <div className="mt-1.5 text-xs text-muted">{t("Age rule", "आयु नियम")}: {L(r.ageRule)}</div>}
        </div>
      ))}
      {hidden > 0 && <p className="text-xs text-muted md:col-span-2">{t(`${hidden} exam(s) you are not eligible for are hidden from the whole app.`, `${hidden} परीक्षा(एँ) जिनके लिए आप पात्र नहीं हैं, पूरे ऐप से हटा दी गई हैं।`)}</p>}
    </div>
  );
}
