"use client";
import clsx from "clsx";
import { Field, Input, Select } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { EXAM, EXAMS, examTopicsMerged as examTopics, type ExamId } from "@/content/govt/exams";
import { CATEGORIES, DEGREES, checkEligibility, eligibleExamIds, type Profile } from "@/lib/govt/eligibility";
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
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={t("Your highest degree", "आपकी सबसे ऊँची डिग्री")}>
        <Select value={value.degree} onChange={(e) => onChange({ ...value, degree: e.target.value as Profile["degree"] })}>
          {DEGREES.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </Select>
      </Field>
      <Field label={t("Category", "श्रेणी")} hint={t("OBC only if Non-Creamy Layer (family income under the limit).", "OBC केवल नॉन-क्रीमी लेयर होने पर।")}>
        <Select value={value.category} onChange={(e) => onChange({ ...value, category: e.target.value as Profile["category"] })}>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </Field>
      <Field label={t("Date of birth", "जन्म तिथि")} hint={t("Used only to calculate age limits.", "सिर्फ़ आयु सीमा के लिए।")}>
        <Input type="date" value={value.dob ?? ""} onChange={(e) => onChange({ ...value, dob: e.target.value || undefined })} />
      </Field>
      <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-4">
        {([["tenth", t("10th %", "10वीं %")], ["twelfth", t("12th %", "12वीं %")], ["grad", t("Graduation %", "स्नातक %")], ["percent", t("Post-graduation %", "स्नातकोत्तर %")]] as const).map(([k, label]) => (
          <Field key={k} label={label}>
            <Input type="number" min={0} max={100} step={0.1} value={value[k] ?? ""} onChange={(e) => onChange({ ...value, [k]: e.target.value === "" ? undefined : Number(e.target.value) })} />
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
            <span className="shrink-0 text-sm">{ICON[r.status]} {L(r.headline)}</span>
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

/** Share of exam B's (weighted) CS syllabus that is covered by exam A's plan. */
export function overlap(a: ExamId, b: ExamId) {
  const aSet = new Set(examTopics(a).map((x) => x.topicId));
  const bRows = examTopics(b).filter((x) => !["quant", "reasoning", "english"].includes(x.subject));
  const tot = bRows.reduce((s, x) => s + x.weight, 0) || 1;
  return Math.round((bRows.filter((x) => aSet.has(x.topicId)).reduce((s, x) => s + x.weight, 0) / tot) * 100);
}

export function RecommendedPath({ profile }: { profile: Profile }) {
  const t = useT();
  const pg = ["msc-cs", "mca", "mtech-cs"].includes(profile.degree);
  const steps = pg ? [
    { exam: "ibps-so-it" as ExamId, why: t("Main target — a permanent officer job in a public-sector bank. The Professional Knowledge paper is exactly your M.Sc. subjects (DBMS, networks, OS, security, SE…). Add daily aptitude for Prelims.", "मुख्य लक्ष्य — सरकारी बैंक में स्थायी अधिकारी की नौकरी। प्रोफ़ेशनल नॉलेज पेपर आपके M.Sc. विषय ही हैं। प्रीलिम्स के लिए रोज़ अभियोग्यता।") },
    { exam: "ugc-net-cs" as ExamId, why: t(`Take it alongside — about ${overlap("ibps-so-it", "ugc-net-cs")}% of NET Paper 2 marks come from topics your IBPS plan already covers. No negative marking, held twice a year; qualifies you for Assistant Professor (and JRF if under the age limit).`, `साथ में दें — NET पेपर 2 के लगभग ${overlap("ibps-so-it", "ugc-net-cs")}% अंक उन्हीं टॉपिक से आते हैं जो IBPS प्लान में हैं। नेगेटिव मार्किंग नहीं, साल में दो बार; असिस्टेंट प्रोफ़ेसर (और आयु सीमा में हों तो JRF) के लिए योग्य।`) },
    { exam: "gate-cse" as ExamId, why: t("Optional (February): for an M.Sc. CS, GATE mainly opens M.Tech/Ph.D. at IITs/NITs and some research-organisation posts — most PSU computer jobs ask for a B.E./B.Tech. Needs extra Theory of Computation, Compiler and Engineering Maths.", "वैकल्पिक (फ़रवरी): M.Sc. CS के लिए GATE मुख्य रूप से IIT/NIT में M.Tech/Ph.D. और कुछ शोध संस्थानों के पद खोलता है — ज़्यादातर PSU कंप्यूटर नौकरियों में B.E./B.Tech चाहिए।") },
  ] : [
    { exam: "ibps-so-it" as ExamId, why: t("Bank IT officer — check the degree condition above.", "बैंक IT अधिकारी — ऊपर डिग्री शर्त देखें।") },
    { exam: "gate-cse" as ExamId, why: t("Open to undergraduates too.", "स्नातकों के लिए भी।") },
  ];
  return (
    <ol className="space-y-2">
      {steps.map((s, i) => (
        <li key={s.exam} className="flex gap-3 rounded-xl border border-border p-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold text-accent-fg">{i + 1}</span>
          <div><div className="font-semibold">{EXAM[s.exam].name}</div><p className="text-[13px] text-muted">{s.why}</p></div>
        </li>
      ))}
    </ol>
  );
}
