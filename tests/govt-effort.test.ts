import { describe, it, expect } from "vitest";
import { TOPICS } from "@/content/govt/topics";
import { LESSON_STEPS } from "@/content/govt/lessons";
import { LESSON_LINKS } from "@/content/govt/links/lessons";
import { MAX_COUNTED_VIDEO, lessonEffort, videoMinutes, fmtMin } from "@/lib/govt/effort";
import { chapterBudget, courseInfo, dateOfStudyDay, learnDays, learnUnits, MIN_PRACTICE, planTopics, sessionChunks, SESSION_SUBJECTS, type GovtSettings } from "@/lib/govt/plan";
import { buildTimetable } from "@/lib/govt/timetable";

const plan: GovtSettings = { exam: "ibps-so-it", also: ["ugc-net-cs", "sbi-so-it", "ibps-clerk"], start: "2026-12-08", restDay: 0, hours: 4, pace: 1 };

describe("honest lesson time", () => {
  it("counts reading, solving, notes and a short video; long lectures are optional", () => {
    for (const t of TOPICS) (LESSON_STEPS[t.id] ?? []).forEach((_, i) => {
      const e = lessonEffort(t.id, i);
      expect(e.total).toBeGreaterThanOrEqual(e.understand + e.solve + e.notes + e.video);
      const v = LESSON_LINKS[t.id]?.[i]?.hi ?? LESSON_LINKS[t.id]?.[i]?.en;
      if (v && videoMinutes(v.length) <= MAX_COUNTED_VIDEO) expect(e.video, `${t.id}[${i}]`).toBeGreaterThan(0);
      if (v && videoMinutes(v.length) > MAX_COUNTED_VIDEO) { expect(e.video).toBe(0); expect(e.longVideo).toBeGreaterThan(MAX_COUNTED_VIDEO); }
      expect(lessonEffort(t.id, i, false).total).toBeLessThanOrEqual(e.total); // fast track never longer
    });
    expect(videoMinutes("2:19:05")).toBeCloseTo(139.08, 1);
    expect(fmtMin(95)).toBe("1 h 35 min");
  });

  it("every lesson video fits the lesson: no video longer than the counted limit", () => {
    for (const [t, arr] of Object.entries(LESSON_LINKS)) arr.forEach((l, i) => {
      for (const v of [l.hi, l.en]) if (v) expect(videoMinutes(v.length), `${t}[${i}] ${v.channel} ${v.length}`).toBeLessThanOrEqual(MAX_COUNTED_VIDEO);
    });
  });

  it("the course gives every lesson video its full length at normal speed (one video per lesson)", () => {
    let real = 0, planned = 0;
    for (const t of planTopics(plan)) (LESSON_STEPS[t.topicId] ?? []).forEach((_, i) => { const l = LESSON_LINKS[t.topicId]?.[i]; const v = l?.hi ?? l?.en; if (v) real += videoMinutes(v.length); });
    for (const u of learnUnits(plan)) for (const i of u.lessons) planned += lessonEffort(u.topic.topicId, i).video;
    for (const sub of SESSION_SUBJECTS) { const seen = new Set<string>(); for (const c of sessionChunks(plan, sub)) { const k = `${c.topicId}|${c.li}`; if (!seen.has(k)) { seen.add(k); planned += lessonEffort(c.topicId, c.li).video; } } }
    expect(planned).toBeGreaterThanOrEqual(Math.floor(real));
  });

  it("a chapter day never asks for more lesson time than the day has (unless one lesson alone is longer)", () => {
    for (const hours of [4, 5, 6] as const) {
      const s = { ...plan, hours };
      for (const d of learnDays(s)) {
        const lessons = d.units.reduce((a, u) => a + u.lessons.length, 0);
        if (lessons > 1) expect(d.minutes).toBeLessThanOrEqual(chapterBudget(s, false));
      }
    }
  });

  it("the timetable shows each lesson with the same minutes as the lesson page, and blocks hold their lessons", () => {
    const c = courseInfo(plan);
    for (let n = 1; n <= Math.min(30, c.learnDays); n++) {
      const tt = buildTimetable(plan, dateOfStudyDay(plan, n))!;
      for (const b of tt.mains.blocks.filter((x) => x.key.startsWith("pk-"))) {
        const tid = b.key.slice(3);
        let sum = 0;
        for (const p of b.points.filter((x) => x.text.startsWith("Lesson "))) {
          const i = Number(/^Lesson (\d+)/.exec(p.text)![1]) - 1;
          const total = lessonEffort(tid, i).total;
          expect(p.text, `${tid} lesson ${i + 1}`).toContain(fmtMin(total));
          sum += total;
        }
        expect(b.minutes, `day ${n} ${b.key}`).toBeGreaterThanOrEqual(Math.min(sum, chapterBudget(plan, false)) - 1);
      }
      for (const b of tt.prelims.blocks.filter((x) => ["eng", "reason", "quant", "p1"].includes(x.key))) {
        const practice = b.points.find((p) => /practice/i.test(p.text))!;
        expect(Number(/(\d+) min/.exec(practice.text.replace(/.*questions in |.*\(/, ""))![1]), `day ${n} ${b.key}`).toBeGreaterThanOrEqual(MIN_PRACTICE);
      }
    }
  });

  it("more daily hours give a shorter course; normal pace is longer than fast track", () => {
    const d = (h: 4 | 5 | 6, pace: 1 | 2 = 1) => courseInfo({ ...plan, hours: h, pace }).total;
    expect(d(6)).toBeLessThan(d(5));
    expect(d(5)).toBeLessThan(d(4));
    expect(d(4, 2)).toBeLessThan(d(4, 1));
  });
});
