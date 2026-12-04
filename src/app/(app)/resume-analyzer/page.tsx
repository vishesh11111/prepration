import Link from "next/link";
import { currentUserId } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { masteryMap } from "@/lib/services/plan";
import { TOPIC_MAP } from "@/content/curriculum";
import { MASTERY_LABEL } from "@/lib/mastery";
import type { ProfileData } from "@/content/profile";

/** Maps resume skill keywords to curriculum topics that provide evidence for them. */
const SKILL_EVIDENCE: { skill: RegExp; label: string; topics: string[] }[] = [
  { skill: /javascript/i, label: "JavaScript", topics: ["js-closures", "js-event-loop", "js-promises", "js-this"] },
  { skill: /typescript/i, label: "TypeScript", topics: ["ts-generics", "ts-narrowing", "ts-utility-types"] },
  { skill: /react/i, label: "React", topics: ["react-hooks-effects", "react-rendering", "react-testing"] },
  { skill: /next\.?js/i, label: "Next.js", topics: ["next-server-client", "next-rendering"] },
  { skill: /node/i, label: "Node.js", topics: ["node-runtime", "express-architecture"] },
  { skill: /rest api/i, label: "REST APIs", topics: ["rest-design", "validation"] },
  { skill: /graphql/i, label: "GraphQL", topics: ["graphql"] },
  { skill: /websocket/i, label: "WebSockets", topics: ["websockets"] },
  { skill: /jwt|authentication/i, label: "Authentication / JWT", topics: ["auth-jwt"] },
  { skill: /rbac|authorization/i, label: "RBAC", topics: ["authorization-rbac"] },
  { skill: /microservice/i, label: "Microservices", topics: ["monolith-microservices", "event-driven-saga"] },
  { skill: /postgres|mysql/i, label: "SQL databases", topics: ["sql-joins-aggregation", "sql-indexes-explain", "sql-transactions"] },
  { skill: /mongo/i, label: "MongoDB", topics: ["mongo-modelling"] },
  { skill: /redis/i, label: "Redis", topics: ["redis"] },
  { skill: /prisma/i, label: "Prisma", topics: ["prisma-orm"] },
  { skill: /docker/i, label: "Docker", topics: ["docker"] },
  { skill: /aws|ec2|s3|lambda/i, label: "AWS", topics: ["aws-core"] },
  { skill: /ci\/cd|github actions|gitlab/i, label: "CI/CD", topics: ["cicd-ops"] },
  { skill: /jest|testing/i, label: "Testing", topics: ["test-unit-integration", "test-e2e-playwright"] },
  { skill: /nginx|linux/i, label: "Linux / Nginx", topics: ["linux-ops", "nginx-troubleshooting"] },
];

const MARKET_GAPS = [
  { label: "System design (distributed systems)", topics: ["sd-cap-consistency", "sd-replication-sharding", "sd-queues-kafka", "sd-ex-url-shortener"], why: "Expected for mid/senior roles in German product companies." },
  { label: "Kubernetes fundamentals", topics: ["kubernetes-basics"], why: "Common in German job ads for backend/full-stack roles." },
  { label: "Message queues (Kafka/RabbitMQ)", topics: ["sd-queues-kafka", "background-jobs"], why: "Event-driven architectures are widespread." },
  { label: "E2E testing (Playwright)", topics: ["test-e2e-playwright"], why: "Supports your QA-time-reduction claim with modern tooling." },
  { label: "Accessibility (WCAG)", topics: ["react-accessibility"], why: "EU accessibility requirements increase demand." },
  { label: "Fluent professional English", topics: ["en-e3-06-describe-work", "en-e4-05-interview", "en-e5-07-fluency-capstone"], why: "Interviews, meetings and documentation in international teams happen in English." },
];

export default async function ResumeAnalyzer() {
  const userId = (await currentUserId())!;
  const [profile, mastery] = await Promise.all([prisma.profile.findUnique({ where: { userId } }), masteryMap(userId)]);
  const p = profile as unknown as ProfileData & { rawResume: string; email: string; linkedin: string; github: string };
  const allSkills = p.skills.flatMap((s) => s.items).join(" | ");
  const level = (topics: string[]) => {
    const order = ["not_started", "learning", "needs_revision", "competent", "interview_ready"];
    const lv = topics.map((t) => mastery.get(t)?.level ?? "not_started");
    const competent = lv.filter((l) => l === "competent" || l === "interview_ready").length;
    return { competent, total: topics.length, worst: lv.sort((a, b) => order.indexOf(a) - order.indexOf(b))[0]! };
  };
  const claimed = SKILL_EVIDENCE.filter((s) => s.skill.test(allSkills));
  const noEvidenceAchievements = p.achievements.filter((a) => !a.evidence.trim());
  const noEvidenceProjects = p.projects.filter((x) => !x.evidence.trim());

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold">Resume skill analyser</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">Compares the skills on your resume with assessment evidence in this app, flags claims that need proof, and lists gaps for German software engineering roles. Nothing here invents experience — it only reads your profile and your results.</p>
      </div>
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="text-sm font-semibold">Resume skills vs assessed evidence</h2>
        <table className="mt-2 w-full text-sm">
          <thead><tr className="text-left text-xs text-muted"><th className="py-1">Skill on resume</th><th>Evidence topics competent</th><th>Status</th></tr></thead>
          <tbody>
            {claimed.map((s) => {
              const l = level(s.topics);
              return (
                <tr key={s.label} className="border-t border-border">
                  <td className="py-1.5">{s.label}</td>
                  <td>{s.topics.map((t, i) => <span key={t}>{i > 0 && ", "}<Link className="underline" href={`/lessons/${t}`}>{TOPIC_MAP.get(t)?.title}</Link></span>)} <span className="text-muted">({l.competent}/{l.total})</span></td>
                  <td className={l.competent === l.total ? "text-ok" : "text-warn"}>{l.competent === l.total ? "Evidenced" : `Prove it — weakest: ${MASTERY_LABEL[l.worst as keyof typeof MASTERY_LABEL]}`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="text-sm font-semibold">Gaps for German software engineering roles</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {MARKET_GAPS.map((g) => {
            const l = level(g.topics);
            return <li key={g.label}><span className="font-medium">{g.label}</span> — {l.competent}/{l.total} evidence topics competent. <span className="text-muted">{g.why}</span> <Link className="text-accent underline" href={`/lessons/${g.topics[0]}`}>Start</Link></li>;
          })}
        </ul>
      </section>
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="text-sm font-semibold">Claims that need evidence</h2>
        <p className="mt-1 text-xs text-muted">Interviewers in Germany often ask how a number was measured. Add evidence (how you measured, links, documents) in your profile.</p>
        <ul className="mt-2 list-disc pl-5 text-sm">
          {noEvidenceAchievements.map((a) => <li key={a.text}>{a.text}</li>)}
          {noEvidenceProjects.map((x) => <li key={x.name}>Project {x.name}: describe your exact contribution and tech</li>)}
          {!noEvidenceAchievements.length && !noEvidenceProjects.length && <li className="list-none text-ok">All achievements and projects have evidence notes.</li>}
        </ul>
        <Link className="mt-2 inline-block text-sm text-accent underline" href="/profile">Edit profile & add evidence →</Link>
      </section>
      <section className="rounded-lg border border-border bg-panel p-4">
        <h2 className="text-sm font-semibold">Resume hygiene checks</h2>
        <ul className="mt-2 list-disc pl-5 text-sm">
          <li>{p.email ? "✓ Email present" : "✗ Add an email address"}</li>
          <li>{p.linkedin ? "✓ LinkedIn URL present" : "✗ Add a LinkedIn URL"}</li>
          <li>{p.github ? "✓ GitHub URL present" : "✗ Add a GitHub URL (portfolio evidence matters)"}</li>
          <li>{p.languages.some((l) => /english/i.test(l.name) && l.evidence) ? "✓ English level evidenced" : "English level: state it honestly (e.g. 'professional working proficiency') and add evidence (test score, years working in English) if you have it"}</li>
          <li>{p.experience.every((e) => e.bullets.length >= 2) ? "✓ Each role has at least 2 bullets" : "Add at least 2 result-focused bullets per role (only what you actually did)"}</li>
        </ul>
      </section>
    </div>
  );
}
