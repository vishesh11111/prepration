/**
 * "Teacher" layer on top of the planner: a phase roadmap with real dates, a readiness score built from the
 * student's own results, and short rule-based coaching notes for today.
 */
import { EXAM, examTopicsMerged as examTopics } from "@/content/govt/exams";
import { SUBJECT, TOPIC, type SubjectId } from "@/content/govt/topics";
import { addDays, diffDays } from "@/lib/schedule/dates";
import { courseInfo, planDay, topicOrder, topicStats, type Attempt, type GovtSettings, planTopics } from "./plan";

export type Phase = {
  id: string; title: string; hi: string; goal: string; from: string; to: string;
  status: "done" | "current" | "upcoming"; progress: number;
  subjects: { id: SubjectId; topics: string[] }[];
  checklist: string[];
};

/** Learned-topic dates: first study day each topic of round 1 / round 2 is scheduled. */
function schedule(s: GovtSettings) {
  const len = topicOrder(s).length;
  const firstDay = new Map<string, string>();
  const round2 = new Map<string, string>();
  let d = s.start, guard = 0, r1End = s.start, r2End = s.start;
  while (guard++ < 800 && round2.size < len) {
    const p = planDay(s, d);
    if (p) for (const t of p.topicIds) {
      if (!firstDay.has(t)) { firstDay.set(t, d); r1End = d; } else if (!round2.has(t)) { round2.set(t, d); r2End = d; }
    }
    d = addDays(d, 1);
  }
  return { firstDay, round2, r1End, r2End };
}

export function roadmap(s: GovtSettings, today: string, done: Set<string>): Phase[] {
  const order = topicOrder(s);
  const { firstDay, r1End, r2End } = schedule(s);
  const half = order[Math.ceil(order.length / 2) - 1]!;
  const halfDate = firstDay.get(half.topicId) ?? r1End;
  const examEnd = s.examDate && s.examDate > s.start ? s.examDate : undefined;
  const mockFrom = examEnd ? addDays(examEnd, -14) : addDays(r2End, 1);
  const mockTo = examEnd ?? addDays(r2End, 21);
  const learnDone = (topicId: string) => [...done].some((x) => x.includes(`|learn|${topicId}`));
  const group = (ids: string[]) => {
    const m = new Map<SubjectId, string[]>();
    for (const id of ids) { const sub = TOPIC[id]!.subject; (m.get(sub) ?? m.set(sub, []).get(sub)!).push(id); }
    return [...m.entries()].map(([id, topics]) => ({ id, topics }));
  };
  const firstHalf = order.slice(0, Math.ceil(order.length / 2)).map((t) => t.topicId);
  const secondHalf = order.slice(Math.ceil(order.length / 2)).map((t) => t.topicId);
  const prog = (ids: string[]) => (ids.length ? Math.round((ids.filter(learnDone).length / ids.length) * 100) : 0);
  const exam = EXAM[s.exam];

  const phases: Omit<Phase, "status">[] = [
    { id: "p0", title: "Step 0 — Know your exam", hi: "चरण 0 — अपनी परीक्षा को जानें", goal: "Understand the pattern, check your eligibility and see where you stand before studying.",
      from: s.start, to: s.start, progress: 0, subjects: [],
      checklist: ["Read the exam pattern and topic weightage (Syllabus page)", "Check eligibility & age limit with your date of birth (Eligibility page)", "Take one full mock test today as a baseline — don't worry about the score", "Arrange an OBC-NCL certificate in the central format if you don't have a recent one"] },
    { id: "p1", title: "Phase 1 — Foundation: high-weightage subjects", hi: "चरण 1 — नींव: सबसे ज़्यादा अंक वाले विषय", goal: `Learn the topics that carry the most questions in ${exam.short} first, one topic per day, with a quiz the same day.`,
      from: s.start, to: halfDate, progress: prog(firstHalf), subjects: group(firstHalf),
      checklist: ["Every day: lesson steps → key points → practice quiz", "Every 3rd day: one test per subject", "Every 7th day: weekly exam"] },
    { id: "p2", title: "Phase 2 — Complete the syllabus", hi: "चरण 2 — पूरा सिलेबस", goal: "Finish every remaining topic so nothing in the paper is new to you.",
      from: addDays(halfDate, 1), to: r1End, progress: prog(secondHalf), subjects: group(secondHalf),
      checklist: ["Keep the daily revision of older topics", "Redo the practice quiz of any topic below 60%"] },
    { id: "p3", title: "Phase 3 — Second round: revise & strengthen", hi: "चरण 3 — दूसरा दौर: दोहराव और मज़बूती", goal: "Go through all topics again in the same order, faster, focusing on weak topics and numericals.",
      from: addDays(r1End, 1), to: r2End < mockFrom ? r2End : addDays(mockFrom, -1), progress: 0, subjects: [],
      checklist: ["Attempt every subject test under time pressure", "Make a one-page formula/fact sheet per subject", "Solve previous-year papers from the official site / books"] },
    { id: "p4", title: "Phase 4 — Mock tests & final revision", hi: "चरण 4 — मॉक टेस्ट और अंतिम दोहराव", goal: "Full-length mocks with negative marking, analyse every mock, revise only weak areas.",
      from: mockFrom, to: mockTo, progress: 0, subjects: [],
      checklist: ["2–3 full mocks per week; analyse mistakes the same day", "Target: 65–70%+ accuracy with few wrong answers", "Sleep well the last two days — no new topics"] },
    { id: "p5", title: "Phase 5 — After the exam: documents & interview", hi: "चरण 5 — परीक्षा के बाद: दस्तावेज़ और इंटरव्यू", goal: s.exam === "ibps-so-it" ? "Prepare for the IBPS interview (100 marks) and document verification." : "Keep documents ready for counselling / verification.",
      from: addDays(mockTo, 1), to: addDays(mockTo, 60), progress: 0, subjects: [],
      checklist: ["Valid OBC-NCL certificate (central format), Aadhaar, degree & mark sheets, photo ID", "Interview: your M.Sc. project, DBMS/networking/security basics, banking technology (UPI, CBS, cyber security), current affairs", "Practise in the Mock interviews page of this app"] },
  ];
  // when the exam comes before the course would end, keep the phases in order (each starts no earlier than the previous one)
  let prevFrom = phases[0]!.from;
  for (const p of phases) { if (p.from < prevFrom) p.from = prevFrom; if (p.to < p.from) p.to = p.from; prevFrom = p.from; }
  return phases.map((p) => ({ ...p, status: today > p.to ? "done" : today >= p.from ? "current" : "upcoming" }));
}

/* ------------------------------------------------------------------ readiness */

export function readiness(s: GovtSettings, today: string, done: Set<string>, attempts: Attempt[]) {
  const weights = planTopics(s).filter((t) => !["quant", "reasoning", "english"].includes(t.subject));
  const total = weights.reduce((a, t) => a + t.weight, 0) || 1;
  const learned = weights.filter((t) => [...done].some((x) => x.includes(`|learn|${t.topicId}`)));
  const coverage = learned.reduce((a, t) => a + t.weight, 0) / total;
  const tests = attempts.filter((a) => /govt-(sectional|weekly|mock|practice|revision|apt)/.test(a.kind)).slice(0, 15);
  const accuracy = tests.length ? tests.reduce((a, t) => a + t.percent, 0) / tests.length / 100 : 0;
  let planned = 0, ticked = 0;
  for (let i = 1; i <= 14; i++) { const p = planDay(s, addDays(today, -i)); if (p) { planned += p.tasks.length; ticked += p.tasks.filter((t) => done.has(t.id)).length; } }
  const consistency = planned ? ticked / planned : 0;
  const score = Math.round(100 * (0.4 * coverage + 0.4 * accuracy + 0.2 * consistency));
  const level = score >= 75 ? { en: "Selection-ready zone", hi: "चयन-तैयार क्षेत्र", tone: "ok" as const }
    : score >= 60 ? { en: "Competitive", hi: "प्रतिस्पर्धी", tone: "ok" as const }
    : score >= 40 ? { en: "On track", hi: "सही राह पर", tone: "warn" as const }
    : { en: "Building foundation", hi: "नींव बन रही है", tone: "bad" as const };
  return { score, coverage: Math.round(coverage * 100), accuracy: Math.round(accuracy * 100), consistency: Math.round(consistency * 100), testsTaken: tests.length, level };
}

/* ------------------------------------------------------------------ teacher's notes */

export type Note = { tone: "info" | "ok" | "warn" | "bad"; en: string; hi: string; href?: string };

export function coachNotes(s: GovtSettings, today: string, done: Set<string>, attempts: Attempt[]): Note[] {
  const notes: Note[] = [];
  const p = planDay(s, today);
  const exam = EXAM[s.exam];
  if (p?.topicIds.length) {
    const t = TOPIC[p.topicIds[0]!]!;
    notes.push({ tone: "info", en: `Start here: today's topic is "${t.name}" (${SUBJECT[t.subject].name}). Open the lesson, finish the steps in order, then take the practice quiz.`, hi: `यहाँ से शुरू करें: आज का टॉपिक "${t.name}" है। पाठ खोलें, चरण क्रम से पूरे करें, फिर अभ्यास क्विज़ दें।`, href: `/govt/learn/${t.id}` });
  }
  if (p?.weekly) notes.push({ tone: "warn", en: "Today is your weekly exam. Sit for it in one go with the timer, like the real exam — then read every explanation.", hi: "आज साप्ताहिक परीक्षा है। असली परीक्षा की तरह टाइमर के साथ एक बार में दें — फिर हर व्याख्या पढ़ें।" });
  if (p?.sectional) notes.push({ tone: "warn", en: "Subject tests today: one separate test per subject you studied in the last 3 days.", hi: "आज विषय टेस्ट हैं: पिछले 3 दिनों में पढ़े हर विषय का अलग टेस्ट।" });

  let pending = 0;
  for (let i = 1; i <= 21; i++) { const d = planDay(s, addDays(today, -i)); if (d) pending += d.tasks.filter((t) => !done.has(t.id)).length; }
  if (pending > 6) notes.push({ tone: "bad", en: `You have ${pending} pending tasks from the last 3 weeks. Don't try everything at once: do today's lesson first, then clear 2–3 old tasks per day — subject tests first.`, hi: `पिछले 3 हफ़्तों के ${pending} काम बाकी हैं। सब एक साथ न करें: पहले आज का पाठ, फिर रोज़ 2–3 पुराने काम — पहले विषय टेस्ट।` });

  const weak = topicStats(attempts).filter((x) => x.weak).sort((a, b) => a.percent - b.percent)[0];
  if (weak) notes.push({ tone: "bad", en: `Weakest topic: ${TOPIC[weak.topicId]?.name} (${weak.percent}%). Re-read its lesson steps today and retake its practice quiz before the next subject test.`, hi: `सबसे कमज़ोर टॉपिक: ${TOPIC[weak.topicId]?.name} (${weak.percent}%)। आज इसके पाठ के चरण दोबारा पढ़ें और अभ्यास क्विज़ फिर दें।`, href: `/govt/learn/${weak.topicId}` });

  const last = attempts.find((a) => /sectional|weekly|mock/.test(a.kind));
  if (last) notes.push(last.percent >= 70
    ? { tone: "ok", en: `Last test: ${last.percent}% — that's a safe-zone score. Keep this level under time pressure.`, hi: `पिछला टेस्ट: ${last.percent}% — सुरक्षित स्कोर। समय के दबाव में भी यही स्तर बनाए रखें।` }
    : { tone: "warn", en: `Last test: ${last.percent}%. Aim for 65–70%+ with few wrong answers (negative marking). Skip questions you are unsure about.`, hi: `पिछला टेस्ट: ${last.percent}%। 65–70%+ का लक्ष्य रखें और गलत उत्तर कम रखें (नेगेटिव मार्किंग)। अनिश्चित प्रश्न छोड़ें।` });

  if (s.examDate) {
    const left = diffDays(s.examDate, today);
    const r = courseInfo(s);
    if (left >= 0 && r.ends > s.examDate && (s.pace ?? 1) === 1) notes.push({ tone: "bad", en: `Your ${r.total}-day course (learning + revision + mocks) ends on ${r.ends}, after your exam (${s.examDate}). Study more hours a day, or choose Fast track (skip lesson videos) in "Change plan".`, hi: `आपका ${r.total} दिन का कोर्स ${r.ends} को ख़त्म होगा, जो परीक्षा (${s.examDate}) के बाद है। रोज़ ज़्यादा घंटे पढ़ें, या "प्लान बदलें" में फ़ास्ट ट्रैक (lesson videos छोड़कर) चुनें।` });
    if (left >= 0 && left <= 14) notes.push({ tone: "warn", en: `${left} days left — no new topics now. Full mocks, error analysis and your formula sheets only.`, hi: `${left} दिन बाकी — अब कोई नया टॉपिक नहीं। सिर्फ़ मॉक, गलतियों का विश्लेषण और फ़ॉर्मूला शीट।` });
  } else notes.push({ tone: "info", en: `Add your expected exam date (${exam.timeline.split("·")[1]?.trim() ?? "see syllabus"}) so the plan can schedule mocks and warn you if time is short.`, hi: "अपनी संभावित परीक्षा तारीख जोड़ें ताकि प्लान मॉक तय कर सके और समय कम होने पर बताए।" });

  if (!attempts.length) notes.push({ tone: "info", en: "Take one full mock test first (even unprepared) — it shows your starting point, and the readiness score starts from there.", hi: "सबसे पहले एक पूरा मॉक टेस्ट दें (बिना तैयारी के भी) — इससे आपकी शुरुआती स्थिति पता चलेगी।", href: "/govt/test?mock=1" });
  return notes;
}
