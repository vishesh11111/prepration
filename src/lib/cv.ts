import type { ProfileData } from "@/content/profile";

type P = ProfileData & { email: string; phone: string; linkedin: string; github: string };

const monthEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmt(ym: string) {
  const m = /^(\d{4})-(\d{2})$/.exec(ym);
  if (!m) return ym;
  return `${monthEn[Number(m[2]) - 1]} ${m[1]}`;
}

/** English CV as Markdown, generated only from profile data. */
export function cvEnglish(p: P): string {
  const contact = [p.location, p.email, p.phone, p.linkedin, p.github].filter(Boolean).join(" · ");
  return [
    `# ${p.fullName}`,
    p.headline,
    contact,
    "",
    "## Summary",
    `Full Stack Developer with ${yearsOfExperience(p)}+ years of professional experience building and deploying web applications with ${topSkills(p).join(", ")}. ${p.goal}`,
    "",
    "## Experience",
    ...p.experience.flatMap((e) => [`### ${e.title} — ${e.company}`, `${fmt(e.from)} – ${fmt(e.to)}`, ...e.bullets.map((b) => `- ${b}`), ""]),
    "## Key achievements",
    ...p.achievements.map((a) => `- ${a.text}`),
    "",
    "## Projects",
    ...p.projects.map((x) => `- **${x.name}** — ${x.description}${x.tech.length ? ` (${x.tech.join(", ")})` : ""}`),
    "",
    "## Skills",
    ...p.skills.map((s) => `- **${s.category}:** ${s.items.join(", ")}`),
    "",
    "## Education",
    ...p.education.map((e) => `- ${e.degree}, ${e.institution} (${e.from}–${e.to}) — ${e.grade}`),
    "",
    "## Certifications",
    ...p.certifications.map((c) => `- ${c.name} — ${c.issuer}`),
    "",
    "## Languages",
    ...p.languages.map((l) => `- ${l.name}: ${l.level}`),
  ].join("\n");
}

export function yearsOfExperience(p: P): number {
  let months = 0;
  for (const e of p.experience) {
    const a = /^(\d{4})-(\d{2})$/.exec(e.from);
    const b = /^(\d{4})-(\d{2})$/.exec(e.to);
    if (a && b) months += (Number(b[1]) - Number(a[1])) * 12 + (Number(b[2]) - Number(a[2])) + 1;
  }
  return Math.max(0, Math.floor(months / 12));
}

function topSkills(p: P) {
  return ["JavaScript", "TypeScript", "React", "Next.js", "Node.js"].filter((s) => p.skills.some((c) => c.items.some((i) => i.toLowerCase().startsWith(s.toLowerCase()))));
}

export function coverLetter(p: P, opts: { company: string; role: string; contact: string; reason: string }): string {
  const yrs = yearsOfExperience(p);
  const recent = p.experience[0];
  return [
    `${p.fullName}\n${p.location}\n${p.email}`,
    "",
    `Application: ${opts.role}`,
    "",
    `Dear ${opts.contact || "Hiring Team"},`,
    "",
    `I am applying for the ${opts.role} position at ${opts.company}. I am a Full Stack Developer with over ${yrs} years of professional experience building and deploying web applications with ${topSkills(p).join(", ")}.`,
    "",
    recent ? `Most recently, as ${recent.title} at ${recent.company}, ${lowerFirst(recent.bullets.join(" "))}` : "",
    "",
    p.achievements.length ? `Highlights from my work: ${p.achievements.slice(0, 3).map((a) => a.text.replace(/\.$/, "")).join("; ")}.` : "",
    "",
    `What attracts me to ${opts.company}: ${opts.reason || "[your specific reason — please complete]"}`,
    "",
    "I am preparing to relocate to Germany and would welcome the opportunity to discuss how I can contribute to your team.",
    "",
    "Kind regards,",
    p.fullName,
  ].join("\n");
}

const lowerFirst = (s: string) => (s ? s[0]!.toLowerCase() + s.slice(1) : s);
