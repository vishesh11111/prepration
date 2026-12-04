import type { Month } from "../types";
import { enLessonsOf } from "../englishCourse";
import { englishTopic } from "@/lib/englishDeep";

/** Months 7–10: English fluency (Hindi → English course) + technical maintenance + job campaign. */
const mod = (id: string, title: string, levels: string[]) => ({ id, title, topics: levels.flatMap((lv) => enLessonsOf(lv).map(englishTopic)) });

export const month7: Month = {
  n: 7,
  title: "English Foundations & Technical Maintenance",
  phase: "language",
  goal: "Speak and understand everyday English with confidence (course Levels 1–2) while keeping technical skills interview-ready.",
  deliverables: ["Course Levels 1–2 completed (quizzes ≥ 70 %)", "Self-introduction in English spoken without notes", "10 recorded speaking samples", "Updated GitHub & CV", "Month 7 assessment"],
  techMaintenance: ["JavaScript revision (closures, event loop, promises)", "React & TypeScript revision", "Coding interview practice (2 problems/day)", "Capstone improvements", "GitHub profile & CV polish"],
  career: ["Update English CV with capstone projects", "Polish GitHub READMEs and pinned repos"],
  modules: [mod("m7-english", "English Levels 1–2 (Foundation → Elementary)", ["L1", "L2"])],
};

export const month8: Month = {
  n: 8,
  title: "English for Work & Interview Training",
  phase: "language",
  goal: "Handle meetings, stand-ups and project explanations in English (course Level 3) and pass technical mock interviews.",
  deliverables: ["Course Level 3 completed", "3 STAR stories spoken in English", "Technical mock interviews (≥3)", "Project explanation scripts", "Month 8 assessment"],
  techMaintenance: ["Node.js & database revision", "Backend architecture revision", "System design revision (1 problem / 2 days)", "Project explanation practice", "Technical mock interviews"],
  career: ["Start target company list (Germany)", "Practise project explanations in English"],
  modules: [mod("m8-english", "English Level 3 (Intermediate)", ["L3"])],
};

export const month9: Month = {
  n: 9,
  title: "Professional English & Germany Job Campaign",
  phase: "language",
  goal: "Speak professional English in interviews and presentations (course Level 4) and run an active, tracked job campaign.",
  deliverables: ["Course Level 4 completed", "English CV + Germany-format CV (in English)", "LinkedIn & GitHub updated", "Cover letter templates", "≥15 tracked applications (target)", "Month 9 assessment"],
  techMaintenance: ["Mixed coding practice", "System design mock interviews", "Project architecture presentations"],
  career: ["English CV", "Germany-format CV (tabular, in English)", "LinkedIn optimisation", "GitHub portfolio", "Cover letters", "Recruiter messages", "Employer research", "Job applications", "Salary & offer evaluation"],
  modules: [mod("m9-english", "English Level 4 (Upper-intermediate)", ["L4"])],
};

export const month10: Month = {
  n: 10,
  title: "Fluent English & Full Job Readiness",
  phase: "language",
  goal: "Reach fluent, natural English (course Level 5), run full interview simulations and execute targeted applications and relocation planning.",
  deliverables: ["Course Level 5 completed", "2-minute impromptu talks recorded (weekly)", "Full-stack & system design mock interviews in English", "Targeted applications", "Document checklist completed", "Relocation plan", "Final assessment"],
  techMaintenance: ["Full-stack mock interviews", "JS/TS, React, Node, database interview questions", "System design interviews", "Project architecture presentations", "Coding tests & debugging exercises"],
  career: ["Targeted applications (English-speaking teams in Germany)", "Recruiter communication", "Employer interview preparation", "Employment documents", "Visa eligibility research (official sources)", "Offer evaluation", "Relocation planning"],
  modules: [mod("m10-english", "English Level 5 (Advanced → Fluent)", ["L5"])],
};
