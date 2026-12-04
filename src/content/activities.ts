/** Rotating activity templates. `{topic}` is replaced by the current topic title. */

export const ENGLISH_ACTIVITIES = [
  { title: "Explain {topic} aloud in English (2-minute recording)", completion: "Recording/transcript saved in English Trainer; self-score on clarity, structure, terminology.", kind: "explanation" },
  { title: "Technical vocabulary: define 8 terms from {topic} in your own words", completion: "8 definitions written in Notes, each used in a full sentence.", kind: "vocabulary" },
  { title: "STAR story practice about one of your real projects", completion: "One STAR story (Situation, Task, Action, Result) written and spoken; facts match your resume.", kind: "star" },
  { title: "Professional introduction practice (English)", completion: "Introduction spoken without reading; self-score saved.", kind: "introduction" },
  { title: "Write a 150-word technical summary of {topic}", completion: "Summary saved; checked for grammar and precise terms.", kind: "writing" },
  { title: "Interview answer: 'Tell me about a technical challenge you solved'", completion: "Answer spoken in under 2 minutes with a measurable result you can verify.", kind: "interview" },
];

/** Small career-preparation steps for months 1–6, growing over time. */
export const CAREER_MICRO_TASKS = [
  { month: 1, title: "Career: collect evidence for your resume achievements (metrics, links, screenshots)", completion: "Evidence notes added to Profile → Achievements." },
  { month: 1, title: "Career: clean up GitHub profile (photo, bio, pinned repos)", completion: "GitHub profile updated; link saved in Profile." },
  { month: 2, title: "Career: research the German IT job market — 5 target roles and their common requirements", completion: "Notes saved with sources (job boards, company pages)." },
  { month: 2, title: "Career: draft LinkedIn headline and About section in English", completion: "Draft stored in CV Generator → LinkedIn." },
  { month: 3, title: "Career: shortlist 10 German employers that hire English-speaking engineers", completion: "Added to Job Tracker with status 'researching'." },
  { month: 3, title: "Career: write the first version of your English CV", completion: "CV generated from your profile and reviewed for accuracy." },
  { month: 4, title: "Career: research degree recognition (anabin) for your MSc/BSc", completion: "Findings noted in Visa & Documents with source URL and date checked." },
  { month: 4, title: "Career: prepare 3 project explanations (2 minutes each)", completion: "Scripts saved; practised aloud once." },
  { month: 5, title: "Career: research salary ranges for your target roles from official/credible sources", completion: "Notes with source and date; no unverified numbers." },
  { month: 5, title: "Career: draft a cover letter template (English)", completion: "Template saved in Cover Letter Generator." },
  { month: 6, title: "Career: read the official visa pages (make-it-in-germany.com) and note requirements", completion: "Visa checklist items verified with today's date." },
  { month: 6, title: "Career: update CV with capstone projects", completion: "CV regenerated and reviewed." },
];

/** Rotating English skill practice for the English-fluency months (7–10). */
export const ENGLISH_SKILLS = [
  { skill: "Listening", task: "Listening: a short English video/podcast related to {topic} — once without subtitles, once with English subtitles; write 5 key points", link: "/english" },
  { skill: "Speaking", task: "Speaking: answer 6 questions aloud about {topic} (record, listen back, self-score)", link: "/english?kind=explanation" },
  { skill: "Reading", task: "Reading aloud: a tech article for 15 minutes; note 5 new phrases and use each in a sentence", link: "/notes" },
  { skill: "Writing", task: "Writing: 120–150 words using today's patterns from {topic}; ask the AI to correct and explain", link: "/instructor?mode=english" },
];

export function fill(template: string, topic: string): string {
  return template.replaceAll("{topic}", topic);
}
