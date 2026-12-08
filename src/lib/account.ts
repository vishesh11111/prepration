/**
 * Courses inside the app and the student's choice of them. The chosen courses decide which sidebar sections are
 * shown; the main course decides the home page, the app title and where "Today" points.
 */
export type CourseId = "germany-it" | "govt" | "english";

export type Course = {
  id: CourseId;
  name: string;
  hi: string;
  desc: string;
  descHi: string;
  icon: string;
  /** landing page of the course */
  home: string;
  /** sidebar groups that belong to this course */
  groups: string[];
};

export const COURSES: Course[] = [
  { id: "govt", name: "Government job preparation", hi: "सरकारी नौकरी की तैयारी", icon: "🇮🇳", home: "/govt", groups: ["Govt exams"],
    desc: "IBPS, SBI, SSC, Railway, UGC NET, GATE — exams chosen for your profile, daily timetable, chapters, tests.", descHi: "IBPS, SBI, SSC, Railway, UGC NET, GATE — आपकी profile के हिसाब से exams, रोज़ का timetable, chapters, tests." },
  { id: "germany-it", name: "Germany IT job (10-month programme)", hi: "जर्मनी IT जॉब (10 महीने का प्रोग्राम)", icon: "🇩🇪", home: "/dashboard", groups: ["Today", "Learn", "Build", "Progress", "Career"],
    desc: "Software-engineering curriculum, coding practice, system design, CV and visa steps for a job in Germany.", descHi: "Software-engineering curriculum, coding practice, system design, CV और visa के steps — जर्मनी में नौकरी के लिए।" },
  { id: "english", name: "English course (Hindi → fluent)", hi: "अंग्रेज़ी कोर्स (हिंदी → धाराप्रवाह)", icon: "🗣️", home: "/english/course", groups: ["Languages"],
    desc: "Spoken and written English from Hindi, with a daily study plan and mock interviews.", descHi: "हिंदी से बोलने और लिखने वाली अंग्रेज़ी, रोज़ के study plan और mock interviews के साथ।" },
];
export const COURSE = Object.fromEntries(COURSES.map((c) => [c.id, c])) as Record<CourseId, Course>;
export const COURSE_IDS = COURSES.map((c) => c.id);

/** Sidebar groups shown whatever the course (tools for everyone). */
export const COMMON_GROUPS = ["Explore", "Science", "Workspace"];

export type AccountPrefs = { courses: CourseId[]; main: CourseId };
/** Before the student chooses: everything visible, the original programme as home. */
export const DEFAULT_PREFS: AccountPrefs = { courses: ["germany-it", "govt", "english"], main: "germany-it" };

/** Clean up stored prefs: known ids, at least one course, main is one of them. */
export function normalisePrefs(x: unknown): AccountPrefs {
  const o = (x ?? {}) as Partial<AccountPrefs>;
  const courses = [...new Set((Array.isArray(o.courses) ? o.courses : []).filter((c): c is CourseId => COURSE_IDS.includes(c as CourseId)))];
  if (!courses.length) return DEFAULT_PREFS;
  const main = o.main && courses.includes(o.main) ? o.main : courses[0]!;
  return { courses: [main, ...courses.filter((c) => c !== main)], main };
}

/** Is a sidebar group visible for these prefs? */
export const groupVisible = (group: string, p: AccountPrefs) => COMMON_GROUPS.includes(group) || p.courses.some((c) => COURSE[c].groups.includes(group));

export const ACCOUNT_ITEM = "account:prefs";
