import Link from "next/link";
import { JOB_SEARCH_TIPS, OFFICIAL_SOURCES, SALARY_GUIDE, TARGET_ROLES } from "@/content/career";
import { CAREER_MICRO_TASKS } from "@/content/activities";
import { MONTHS } from "@/content/curriculum";

const TOPICS = [
  ["German IT job market", "Demand is strongest for experienced full-stack, backend and cloud engineers in cities such as Berlin, Munich, Hamburg, Frankfurt and Cologne. Research current demand yourself on job boards and company career pages — this app does not list openings."],
  ["English-speaking employers", "International product companies and scale-ups often work in English. Filter job ads by language and confirm in the interview which language the team uses."],
  ["German-speaking employers", "Many Mittelstand and enterprise employers expect German. This plan focuses on English-speaking teams, so filter for English job ads and confirm the team language early; never claim a language level you do not have."],
  ["CV for German employers", "Keep it reverse-chronological, factual and 1–2 pages; a photo and date of birth are optional. Your English CV is generated from your profile in the CV generator."],
  ["Recruiter communication", "Short, specific messages; reply within 1–2 working days; follow up politely after about a week. Templates in Cover letters → Recruiter message."],
  ["Technical & HR interviews", "Expect coding, system design, project deep-dives and behavioural questions. German companies value structure, honesty and clear reasoning."],
  ["Gross vs net salary", "Offers are quoted as gross annual salary (Brutto). Net (Netto) depends on tax class and contributions — estimate with the official BMF calculator."],
  ["Employment contracts", "Check probation period (Probezeit), notice period (Kündigungsfrist), permanent vs fixed-term (unbefristet/befristet), working hours, vacation days, and relocation support."],
  ["Degree recognition", "Check your university and degree in anabin; some routes require a ZAB Statement of Comparability. Record what you find in Visa & documents."],
  ["Visa routes", "EU Blue Card, residence permit for IT specialists, skilled worker routes and the Opportunity Card each have their own requirements — read them on the official pages and record the date you checked."],
  ["Relocation planning", "Temporary housing, address registration (Anmeldung), bank account, health insurance, tax ID and budget for the first months."],
] as const;

export default function CareerPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Germany job preparation</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">Starts in small steps in month 1 and grows into a full application campaign in months 9–10. No job placement or visa approval is guaranteed; rules and numbers must come from official sources.</p>
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        {[["/cv", "CV generator"], ["/cover-letter", "Cover letters"], ["/jobs", "Application tracker"], ["/visa", "Visa & documents"], ["/mock-interview", "Mock interviews"], ["/resume-analyzer", "Resume analyser"]].map(([h, l]) => h && l && <Link key={h} href={h} className="rounded-md border border-border px-3 py-1.5 hover:bg-panel-2">{l}</Link>)}
      </div>
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="text-sm font-semibold">Target roles</h2>
        <ul className="mt-2 space-y-1 text-sm">{TARGET_ROLES.map((r) => <li key={r.role}><span className="font-medium">{r.role}</span> — <span className="text-muted">{r.why}</span></li>)}</ul>
      </section>
      <section className="grid gap-3 md:grid-cols-2">
        {TOPICS.map(([t, d]) => <div key={t} className="rounded-lg border border-border bg-panel p-3"><div className="text-sm font-medium">{t}</div><p className="mt-1 text-sm text-muted">{d}</p></div>)}
      </section>
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="text-sm font-semibold">Salary research</h2>
        <ul className="mt-2 list-disc pl-5 text-sm">{SALARY_GUIDE.map((s) => <li key={s}>{s}</li>)}</ul>
        <div className="mt-2 flex flex-wrap gap-3 text-sm">{OFFICIAL_SOURCES.filter((s) => ["brutto-netto", "entgeltatlas"].includes(s.id)).map((s) => <a key={s.id} className="text-accent underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a>)}</div>
      </section>
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="text-sm font-semibold">Employer search</h2>
        <ul className="mt-2 list-disc pl-5 text-sm">{JOB_SEARCH_TIPS.map((s) => <li key={s}>{s}</li>)}</ul>
      </section>
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="text-sm font-semibold">Progressive career steps in the schedule</h2>
        <ul className="mt-2 space-y-1 text-sm">{CAREER_MICRO_TASKS.map((c) => <li key={c.title}><span className="text-xs text-muted">Month {c.month}:</span> {c.title.replace("Career: ", "")}</li>)}</ul>
        <ul className="mt-2 space-y-1 text-sm">{MONTHS.filter((m) => m.career).map((m) => <li key={m.n}><span className="text-xs text-muted">Month {m.n}:</span> {m.career!.join(" · ")}</li>)}</ul>
      </section>
    </div>
  );
}
