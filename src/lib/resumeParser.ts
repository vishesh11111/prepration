/**
 * Heuristic resume text parser. It only extracts what is literally present in the text —
 * it never invents experience, achievements or levels. Results are suggestions the student
 * reviews before saving.
 */
export type ParsedResume = {
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  skills: string[];
  sections: Record<string, string[]>;
  experienceLines: string[];
  educationLines: string[];
  certificationLines: string[];
  achievementLines: string[];
};

const KNOWN_SKILLS = [
  "JavaScript", "TypeScript", "React", "React.js", "Next.js", "Angular", "Vue", "Node.js", "Express", "Express.js", "NestJS",
  "GraphQL", "REST", "WebSockets", "Socket.IO", "MongoDB", "PostgreSQL", "MySQL", "Redis", "Prisma", "Sequelize",
  "AWS", "EC2", "S3", "Lambda", "CloudFront", "GCP", "Azure", "Docker", "Kubernetes", "CI/CD", "GitHub Actions",
  "GitLab", "Nginx", "Vercel", "Netlify", "PM2", "Linux", "Jest", "Vitest", "Playwright", "Cypress", "Postman",
  "Tailwind", "Material UI", "ShadCN", "Framer Motion", "HTML5", "CSS3", "PWA", "Jira", "Scrum", "Agile", "Figma",
  "Python", "Java", "Go", "Kafka", "RabbitMQ", "Elasticsearch", "Terraform", "JWT", "RBAC", "Microservices",
];

const SECTION_HEADERS: Record<string, RegExp> = {
  summary: /^(summary|profile|about)\b/i,
  experience: /^(experience|work experience|professional experience|employment)\b/i,
  education: /^(education|academics)\b/i,
  skills: /^(skills|technical skills|tech stack)\b/i,
  projects: /^(projects|key projects)\b/i,
  certifications: /^(certifications?|certificates?)\b/i,
  achievements: /^(achievements|accomplishments|highlights)\b/i,
  languages: /^(languages)\b/i,
};

export function parseResume(text: string): ParsedResume {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const sections: Record<string, string[]> = {};
  let current = "header";
  for (const line of lines) {
    const header = Object.entries(SECTION_HEADERS).find(([, re]) => re.test(line.replace(/[:\-–]+$/, "")) && line.length < 40);
    if (header) {
      current = header[0];
      continue;
    }
    (sections[current] ??= []).push(line);
  }
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0];
  const phone = text.match(/\+?\d[\d\s-]{8,}\d/)?.[0]?.trim();
  const linkedin = text.match(/(https?:\/\/)?(www\.)?linkedin\.com\/[\w\-/]+/i)?.[0];
  const github = text.match(/(https?:\/\/)?(www\.)?github\.com\/[\w\-]+/i)?.[0];
  const lower = text.toLowerCase();
  const skills = KNOWN_SKILLS.filter((s) => lower.includes(s.toLowerCase()));
  return {
    email, phone, linkedin, github, skills, sections,
    experienceLines: sections.experience ?? [],
    educationLines: sections.education ?? [],
    certificationLines: sections.certifications ?? [],
    achievementLines: (sections.achievements ?? []).concat(lines.filter((l) => /\d+\s?%|\d+\+/.test(l) && !(sections.achievements ?? []).includes(l))).slice(0, 30),
  };
}
