import { describe, it, expect } from "vitest";
import { EXAMS, examTopics } from "@/content/govt/exams";
import { GOVT_QUESTIONS, QUESTIONS_BY_TOPIC } from "@/content/govt/questions";
import { TOPIC, TOPICS } from "@/content/govt/topics";
import { GENERATORS, generate, isGenerated } from "@/lib/govt/aptitude";
import { buildTest, findTask, planDay, planRange, roundInfo, scoreTest, studyDayNumber, topicOrder, type GovtSettings } from "@/lib/govt/plan";
import { addDays } from "@/lib/schedule/dates";

describe("govt question bank", () => {
  it("has unique ids, 4 distinct options and a valid answer", () => {
    const ids = new Set<string>();
    for (const q of GOVT_QUESTIONS) {
      expect(ids.has(q.id), q.id).toBe(false);
      ids.add(q.id);
      expect(TOPIC[q.topicId], q.id).toBeTruthy();
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size, q.id).toBe(4);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(4);
      expect(q.explain.length).toBeGreaterThan(5);
    }
  });
  it("every exam topic has practice questions (bank or generator)", () => {
    for (const e of EXAMS) for (const t of examTopics(e.id)) {
      const n = isGenerated(t.topicId) ? 99 : (QUESTIONS_BY_TOPIC[t.topicId]?.length ?? 0);
      expect(n, `${e.id}:${t.topicId}`).toBeGreaterThanOrEqual(5);
    }
  });
  it("every topic has revision notes", () => {
    for (const t of TOPICS) expect(t.notes.length, t.id).toBeGreaterThanOrEqual(4);
  });
});

describe("aptitude generators", () => {
  it("produce valid, deterministic questions for many seeds", () => {
    for (const topicId of Object.keys(GENERATORS)) for (let s = 0; s < 60; s++) {
      const qs = generate(topicId, 6, `seed${s}`);
      expect(qs.length, topicId).toBe(6);
      for (const q of qs) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size, `${q.q} ${q.options}`).toBe(4);
        expect(q.answer, q.q).toBeGreaterThanOrEqual(0);
        expect(q.options.every((o) => !/NaN|Infinity|undefined/.test(o)), q.q).toBe(true);
      }
      expect(generate(topicId, 6, `seed${s}`)).toEqual(qs);
    }
  });
  it("computes arithmetic answers correctly", () => {
    const qs = generate("quant-arith", 40, "check");
    for (const q of qs) {
      const m = /^What is (\d+)% of (\d+)\?$/.exec(q.q);
      if (m) expect(Number(q.options[q.answer])).toBe((Number(m[1]) * Number(m[2])) / 100);
      const si = /^Simple interest on ₹(\d+) at (\d+)% per annum for (\d+) years\?$/.exec(q.q);
      if (si) expect(Number(q.options[q.answer])).toBe((Number(si[1]) * Number(si[2]) * Number(si[3])) / 100);
    }
  });
});

describe("exam weightage", () => {
  const total = (id: string, stage = 0) => Object.values(EXAMS.find((e) => e.id === id)!.weights[stage]!.topics).reduce((s, n) => s + n, 0);
  it("matches the paper size", () => {
    expect(total("ibps-so-it", 0)).toBe(50); // Mains PK (CRP SPL-XVI)
    expect(total("ibps-so-it", 1)).toBe(25); // Prelims PK
    expect(total("ibps-so-it", 2)).toBe(75); // Prelims English + Reasoning + Quant
    expect(total("gate-cse")).toBe(100);
    expect(total("isro-cs")).toBe(80);
    expect(total("ugc-net-cs")).toBe(100);
  });
  it("orders topics by weight without repeating a subject back to back", () => {
    for (const e of EXAMS) {
      const o = topicOrder(e.id);
      expect(o.length).toBeGreaterThan(10);
      for (let i = 1; i < o.length; i++) if (o.some((t, j) => j >= i && t.subject !== o[i - 1]!.subject)) expect(o[i]!.subject).not.toBe(o[i - 1]!.subject);
    }
  });
});

describe("daily plan", () => {
  const s: GovtSettings = { exam: "ibps-so-it", start: "2026-12-01", restDay: null };
  it("follows the 3-day subject test and 7-day weekly exam rules", () => {
    const days = planRange(s, s.start, addDays(s.start, 41)).filter((d) => d.phase === "learn");
    expect(days.length).toBeGreaterThan(30);
    for (const d of days) {
      const kinds = d.tasks.map((t) => t.kind);
      if (d.n % 7 === 0) { expect(kinds).toContain("weekly"); expect(kinds).not.toContain("learn"); }
      else expect(kinds).toContain("learn");
      if (d.n % 3 === 0 && d.n % 7 !== 0) {
        const sect = d.tasks.filter((t) => t.kind === "sectional");
        expect(sect.length).toBeGreaterThanOrEqual(2);
        expect(new Set(sect.map((t) => t.subject)).size).toBe(sect.length); // one separate test per subject
      } else expect(kinds).not.toContain("sectional");
      expect(kinds).toContain("apt"); // IBPS has a daily aptitude drill
    }
  });
  it("covers every core topic in the first round", () => {
    const { studyDays, topics } = roundInfo(s);
    const learned = new Set(planRange(s, s.start, addDays(s.start, studyDays - 1)).flatMap((d) => d.topicIds));
    expect(learned.size).toBe(topics);
  });
  it("builds every test with questions and finds tasks by id", () => {
    for (const d of planRange(s, s.start, addDays(s.start, 30))) for (const t of d.tasks) {
      expect(findTask(s, t.id)?.id).toBe(t.id);
      if (t.test) expect(buildTest(t.test, t.id).length, t.id).toBeGreaterThan(0);
    }
  });
  it("skips the rest day and turns weekly exams into full mocks near the exam", () => {
    const r: GovtSettings = { exam: "gate-cse", start: "2026-12-01", restDay: 0, examDate: "2027-01-10" };
    expect(studyDayNumber(r, "2026-12-06")).toBe(0); // a Sunday
    expect(planDay(r, "2026-12-06")).toBeNull();
    const late = planRange(r, "2026-12-28", "2027-01-10").find((d) => d.weekly)!;
    expect(late.tasks.map((t) => t.kind)).toContain("mock");
  });
  it("scores with negative marking", () => {
    const qs = buildTest({ topics: [{ topicId: "dbms-sql", n: 4 }], minutes: 5, negative: 0.25 }, "x");
    const chosen = { [qs[0]!.id]: qs[0]!.answer, [qs[1]!.id]: (qs[1]!.answer + 1) % 4 };
    const r = scoreTest(qs, chosen, 0.25);
    expect(r).toMatchObject({ correct: 1, wrong: 1, skipped: 2, marks: 0.75 });
  });
});

import { LESSON_STEPS } from "@/content/govt/lessons";
import { ageOk, checkEligibility } from "@/lib/govt/eligibility";
import { coachNotes, readiness, roadmap } from "@/lib/govt/coach";

describe("eligibility (M.Sc. CS, OBC-NCL)", () => {
  it("uses the notification age convention", () => {
    // 20–30 on 1 Aug 2024 → born not earlier than 02.08.1994 and not later than 01.08.2004
    expect(ageOk("1994-08-02", "2024-08-01", 20, 30)).toBe(true);
    expect(ageOk("1994-08-01", "2024-08-01", 20, 30)).toBe(false);
    expect(ageOk("2004-08-01", "2024-08-01", 20, 30)).toBe(true);
    expect(ageOk("2004-08-02", "2024-08-01", 20, 30)).toBe(false);
  });
  it("gives OBC-NCL +3 years for IBPS and blocks ISRO for M.Sc.", () => {
    const dob = "2000-05-10";
    const obc = checkEligibility({ degree: "msc-cs", category: "obc-ncl", dob, percent: 62 }, "2026-12-03");
    const gen = checkEligibility({ degree: "msc-cs", category: "general", dob, percent: 62 }, "2026-12-03");
    const ibpsObc = obc.find((e) => e.examId === "ibps-so-it")!, ibpsGen = gen.find((e) => e.examId === "ibps-so-it")!;
    expect(ibpsObc.status).toBe("eligible");
    expect(ibpsObc.lastYear! - ibpsGen.lastYear!).toBe(3);
    // cycle 2033 (cut-off 1 Aug 2033, OBC upper 33) needs "born not earlier than 02.08.2000" → 10 May 2000 is too early; last cycle is 2032
    expect(ibpsObc.lastYear).toBe(2032);
    expect(obc.find((e) => e.examId === "isro-cs")!.status).toBe("not-eligible");
    expect(obc.find((e) => e.examId === "gate-cse")!.status).toBe("eligible");
  });
  it("applies the 50% (OBC) vs 55% (General) UGC NET rule", () => {
    const p = { degree: "msc-cs" as const, dob: "2000-05-10", percent: 52 };
    expect(checkEligibility({ ...p, category: "obc-ncl" }, "2026-12-03").find((e) => e.examId === "ugc-net-cs")!.status).toBe("eligible");
    expect(checkEligibility({ ...p, category: "general" }, "2026-12-03").find((e) => e.examId === "ugc-net-cs")!.status).toBe("not-eligible");
  });
});

describe("teacher layer", () => {
  it("has a step-by-step lesson for every topic of every exam", () => {
    for (const e of EXAMS) for (const t of examTopics(e.id)) expect(LESSON_STEPS[t.topicId]?.length ?? 0, t.topicId).toBeGreaterThanOrEqual(3);
  });
  it("fast track skips the lesson videos: a shorter course that still teaches every chapter", () => {
    const s1: GovtSettings = { exam: "ibps-so-it", start: "2026-12-01", restDay: null };
    const s2: GovtSettings = { ...s1, pace: 2 };
    expect(roundInfo(s2).studyDays).toBeLessThan(roundInfo(s1).studyDays);
    const learned = new Set(planRange(s2, s2.start, addDays(s2.start, roundInfo(s2).studyDays - 1)).flatMap((d) => d.topicIds));
    expect(learned.size).toBe(roundInfo(s2).topics);
  });
  it("builds an ordered roadmap, a 0–100 readiness score and coaching notes", () => {
    const s: GovtSettings = { exam: "ibps-so-it", start: "2026-12-01", restDay: null, examDate: "2027-02-01" };
    const r = roadmap(s, "2026-12-10", new Set());
    expect(r.map((p) => p.id)).toEqual(["p0", "p1", "p2", "p3", "p4", "p5"]);
    expect(r[1]!.status).toBe("current");
    for (let i = 1; i < r.length; i++) expect(r[i]!.from >= r[i - 1]!.from).toBe(true);
    const ready = readiness(s, "2026-12-10", new Set(), []);
    expect(ready.score).toBeGreaterThanOrEqual(0);
    expect(ready.score).toBeLessThanOrEqual(100);
    expect(coachNotes(s, "2026-12-10", new Set(), []).length).toBeGreaterThan(0);
  });
});

import { BOOK } from "@/content/govt/book";

describe("study book", () => {
  it("has a full chapter for every topic, one section per lesson step", () => {
    for (const t of TOPICS) {
      const ch = BOOK[t.id];
      expect(ch, t.id).toBeTruthy();
      expect(ch!.sections.length, `${t.id}: sections vs steps`).toBe(LESSON_STEPS[t.id]!.length);
      expect(ch!.intro.length, t.id).toBeGreaterThan(60);
      expect(ch!.uses.length, t.id).toBeGreaterThanOrEqual(2);
      for (const s of ch!.sections) expect(s.explain.length, t.id).toBeGreaterThan(120);
    }
  });
  it("hides exams the student is not eligible for (M.Sc. CS → no ISRO)", () => {
    const ids = checkEligibility({ degree: "msc-cs", category: "obc-ncl", tenth: 55, twelfth: 56, grad: 60, percent: 70 }, "2026-12-03").filter((e) => e.status !== "not-eligible").map((e) => e.examId);
    expect(ids).toEqual(["ibps-so-it", "gate-cse", "ugc-net-cs", "ibps-po", "sbi-so-it", "lic-aao", "ssc-cgl", "ibps-clerk", "rrb-ntpc"]);
  });
});

import { EASY } from "@/content/govt/easy";
import { LESSON_LINKS } from "@/content/govt/links/lessons";
import { playlistsFor } from "@/content/govt/links/playlists";

describe("easy layer and learning links", () => {
  it("every lesson has an 'in simple words' explanation, a memory line, and a solved example where given", () => {
    for (const [id, steps] of Object.entries(LESSON_STEPS)) {
      const e = EASY[id];
      expect(e, id).toBeDefined();
      expect(e!.length, id).toBe(steps.length);
      e!.forEach((s, i) => {
        expect(s.simple.length, `${id}[${i}]`).toBeGreaterThan(150);
        expect(s.remember.length, `${id}[${i}]`).toBeGreaterThan(20);
        if (s.solved) {
          expect(s.solved.steps.length, `${id}[${i}]`).toBeGreaterThan(0);
          expect(s.solved.answer.length, `${id}[${i}]`).toBeGreaterThan(0);
        }
      });
    }
  });
  it("learning links line up with the lessons and use https URLs / valid YouTube ids", () => {
    for (const [id, steps] of Object.entries(LESSON_STEPS)) {
      const l = LESSON_LINKS[id];
      expect(l, id).toBeDefined();
      expect(l!.length, id).toBe(steps.length);
      for (const x of l!) {
        if (x.article) expect(x.article.url).toMatch(/^https:\/\//);
        for (const v of [x.hi, x.en]) if (v) expect(v.id).toMatch(/^[\w-]{11}$/);
      }
    }
  });
  it("most lessons have an article and every subject has a course playlist", () => {
    const cs = Object.entries(LESSON_LINKS).filter(([t]) => !t.startsWith("p1-")).flatMap(([, v]) => v);
    expect(cs.filter((x) => x.article).length / cs.length).toBeGreaterThan(0.95);
    // every lesson has something to open: an article, a lesson video, or the topic's full-course playlist
    for (const [t, v] of Object.entries(LESSON_LINKS)) v.forEach((x, i) => expect(!!(x.article || x.hi || x.en) || playlistsFor(t, TOPIC[t]!.subject).length > 0, `${t}[${i}]`).toBe(true));
    for (const t of TOPICS.filter((t) => LESSON_STEPS[t.id] && !["reasoning"].includes(t.subject))) expect(playlistsFor(t.id, t.subject).length, t.id).toBeGreaterThan(0);
  });
});

import { buildTimetable, courseDays, courseDayFor } from "@/lib/govt/timetable";
import { courseInfo, prelimsPaper, dailyPaper, dateOfStudyDay } from "@/lib/govt/plan";

describe("fixed-length course + daily timetable", () => {
  const base: GovtSettings = { exam: "ibps-so-it", start: "2026-12-01", restDay: 0, pace: 1 };
  it("has a fixed number of days: learning → revision → mocks, then the plan stops", () => {
    const c = courseInfo(base);
    expect(c.total).toBe(c.learnDays + c.revisionDays + c.mockDays);
    expect(c.revisionDays).toBe(Math.ceil(c.topics / 3));
    const last = dateOfStudyDay(base, c.total);
    expect(last).toBe(c.ends);
    expect(planDay(base, last)?.phase).toBe("mock");
    expect(planDay(base, dateOfStudyDay(base, c.learnDays + 1))?.phase).toBe("revise");
    expect(planDay(base, dateOfStudyDay(base, c.total + 1))).toBeNull();
    expect(courseDays(base)).toHaveLength(c.total);
    expect(courseDayFor(base, addDays(c.ends, 3))).toBe(c.total + 1);
    // fast track (lesson videos skipped) gives a shorter course
    expect(courseInfo({ ...base, pace: 2 }).total).toBeLessThan(c.total);
    // every chapter is learned (in day-sized parts) and revised once
    const learnedTopics = new Set(courseDays(base).filter((d) => d.phase === "learn" && !d.weekly).flatMap((d) => planDay(base, d.date)!.topicIds));
    expect(learnedTopics.size).toBe(c.topics);
  });
  it("splits every day exactly in half: Prelims session + Mains session, both starting with revision", () => {
    for (const exam of ["ibps-so-it", "ugc-net-cs", "gate-cse"] as const)
      for (const hours of [4, 5, 6] as const) {
        const s = { ...base, exam, hours };
        for (const d of courseDays(s)) {
          const tt = buildTimetable(s, d.date)!;
          for (const ss of [tt.prelims, tt.mains]) {
            expect(ss.blocks.reduce((a, b) => a + b.minutes, 0), `${exam} ${hours}h day ${d.n} ${ss.track}`).toBe(hours * 30);
            ss.blocks.forEach((b, k) => { expect(b.n).toBe(k + 1); expect(b.minutes, `${exam} day ${d.n} ${ss.track} ${b.key}`).toBeGreaterThan(0); expect(b.points.length).toBeGreaterThan(0); });
            expect(ss.blocks[0]!.key).toBe("rev");
          }
        }
      }
  });
  it("Prelims session gives equal time to English, Reasoning, Quant and PK on learning days", () => {
    const tt = buildTimetable({ ...base, hours: 5 }, "2026-12-02")!;
    const secs = tt.prelims.blocks.filter((b) => ["eng", "reason", "quant", "pk"].includes(b.key)).map((b) => b.minutes);
    expect(secs).toHaveLength(4);
    expect(Math.max(...secs) - Math.min(...secs)).toBeLessThanOrEqual(3);
    const pk = tt.mains.blocks.find((b) => b.key.startsWith("pk-"))!;
    const learnTask = tt.day.tasks.find((x) => x.kind === "learn")!;
    expect(pk.points.filter((p) => p.text.startsWith("Lesson ")).length).toBe(learnTask.lessons!.length);
    expect(tt.mains.start > tt.prelims.end).toBe(true);
  });
  it("mock days use a full 100-question Prelims mock and the Mains PK mock", () => {
    const s4 = { ...base, hours: 4 as const };
    const c = courseInfo(s4);
    const tt = buildTimetable(s4, dateOfStudyDay(s4, c.total))!;
    const pre = tt.prelims.blocks.find((b) => b.key === "mock")!;
    expect(pre.title).toMatch(/100 Q/);
    const id = decodeURIComponent(pre.points[0]!.href!.split("id=")[1]!);
    expect(findTask(base, id)?.test?.topics.reduce((a, t) => a + t.n, 0)).toBe(100);
    expect(tt.mains.blocks.some((b) => b.key === "mock")).toBe(true);
    const p = prelimsPaper(base, "2027-01-10");
    expect(p.test!.topics.reduce((a, t) => a + t.n, 0)).toBe(40);
    expect(buildTest(p.test!, p.id).length).toBeGreaterThan(30);
    expect(findTask(base, dailyPaper(base, "2027-02-10").id)?.test?.topics.reduce((a, t) => a + t.n, 0)).toBe(25);
  });
});

import { testSeries, seriesTask, NET_UNITS } from "@/lib/govt/series";

describe("test series", () => {
  it("builds every test with the declared number of questions, in the official pattern", () => {
    for (const exam of ["ibps-so-it", "ugc-net-cs", "gate-cse"] as const) {
      for (const g of testSeries(exam)) for (const x of g.tests) {
        const qs = buildTest(x.spec, x.id);
        expect(qs.length, `${exam} ${x.id}`).toBe(x.questions);
        expect(new Set(qs.map((q) => q.id)).size, `${exam} ${x.id} unique`).toBe(qs.length);
        expect(seriesTask({ exam }, x.id)?.test?.topics.length).toBe(x.spec.topics.length);
        if (x.spec.kinds) for (const q of qs) expect(x.spec.kinds).toContain(q.kind);
      }
    }
    const ibps = testSeries("ibps-so-it");
    expect(ibps.find((g) => g.key === "pre")!.tests[0]!).toMatchObject({ questions: 100, minutes: 80 });
    expect(ibps.find((g) => g.key === "mains")!.tests[0]!).toMatchObject({ questions: 50, minutes: 40 });
    const net = testSeries("ugc-net-cs");
    expect(net.find((g) => g.key === "full")!.tests[0]!).toMatchObject({ questions: 150, minutes: 180, negative: 0 });
    expect(net.find((g) => g.key === "p1")!.tests[0]!.questions).toBe(50);
  });
  it("NET unit tests cover all 10 units and every Paper 2 topic", () => {
    expect(NET_UNITS).toHaveLength(10);
    const unitTopics = new Set(NET_UNITS.flatMap((u) => u.topics));
    for (const t of EXAMS.find((e) => e.id === "ugc-net-cs")!.weights[0]!.topics ? Object.keys(EXAMS.find((e) => e.id === "ugc-net-cs")!.weights[0]!.topics) : []) expect(unitTopics.has(t), t).toBe(true);
  });
  it("offers practice for every question format", () => {
    const types = testSeries("ibps-so-it").find((g) => g.key === "type")!.tests;
    expect(types.length).toBe(6);
    for (const x of types) expect(x.questions, x.title).toBeGreaterThanOrEqual(15);
  });
});

import { syllabusSections, topicNotebook, notebookMarkdown } from "@/lib/govt/notebook";

describe("exam guide & notebook", () => {
  it("arranges every exam topic into the exam's sections", () => {
    for (const exam of ["ibps-so-it", "ugc-net-cs", "gate-cse"] as const) {
      const listed = new Set(syllabusSections(exam).flatMap((s) => s.groups.flatMap((g) => g.topics.map((t) => t.topicId))));
      for (const t of examTopics(exam)) expect(listed.has(t.topicId), `${exam}:${t.topicId}`).toBe(true);
    }
    expect(syllabusSections("ibps-so-it").map((s) => s.key)).toEqual(["pk", "apt", "desc"]);
    expect(syllabusSections("ugc-net-cs").find((s) => s.key === "p2")!.groups).toHaveLength(10);
  });
  it("gives every topic important points, one notebook line per lesson, and a self-test", () => {
    for (const t of TOPICS) {
      const nb = topicNotebook(t.id);
      if (!nb || !LESSON_STEPS[t.id]) continue;
      expect(nb.important.length, t.id).toBeGreaterThanOrEqual(4);
      expect(nb.lessons.length, t.id).toBe(LESSON_STEPS[t.id]!.length);
      for (const l of nb.lessons) expect(l.remember, `${t.id} lesson ${l.n}`).toBeTruthy();
      if (!isGenerated(t.id)) expect(nb.selfTest.length, t.id).toBe(3);
      const md = notebookMarkdown(nb);
      expect(md.length, t.id).toBeLessThan(50_000);
      expect(md).toContain("Most important");
    }
  });
});
