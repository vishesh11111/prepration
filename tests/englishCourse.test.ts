import { describe, it, expect } from "vitest";
import { EN_COURSE, EN_LEVELS, enLessonsOf } from "@/content/englishCourse";
import { buildQuiz, neighbours, normalise, speechScore } from "@/lib/course";
import { LEVEL_HOURS, MINUTE_OPTIONS, buildSessions, isStudyDay, schedule, type PlanConfig } from "@/lib/englishPlan";
import { englishDeepMarkdown, englishTopic, englishTopicHi, lessonOfTopic } from "@/lib/englishDeep";
import { ALL_TOPICS, MONTHS } from "@/content/curriculum";

const DEV = /[ऀ-ॿ]/;

describe("Hindi → English course content", () => {
  it("goes from basic (L1) to fluent (L5) in order", () => {
    expect(EN_LEVELS.map((l) => l.level)).toEqual(["L1", "L2", "L3", "L4", "L5"]);
    expect(EN_LEVELS.map((l) => l.cefr)).toEqual(["A1", "A2", "B1", "B2", "C1"]);
    for (const l of EN_LEVELS) expect(enLessonsOf(l.level).length, l.level).toBeGreaterThanOrEqual(6);
    expect(EN_COURSE.length).toBe(40);
    const order = EN_COURSE.map((l) => Number(l.level.slice(1)));
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("every lesson is complete: Hindi explanation, deep points, words, sentences, mistakes, speaking", () => {
    expect(new Set(EN_COURSE.map((l) => l.id)).size).toBe(EN_COURSE.length);
    for (const l of EN_COURSE) {
      expect(DEV.test(l.explain.hi) && DEV.test(l.title.hi) && DEV.test(l.rule.hi) && DEV.test(l.goal.hi), l.id).toBe(true);
      expect(l.explain.en.length, l.id).toBeGreaterThan(150);
      expect(l.points.length, l.id).toBeGreaterThanOrEqual(3);
      for (const p of l.points) expect(DEV.test(p.hi) && p.en.length > 10, l.id).toBe(true);
      expect(l.words.length, l.id).toBeGreaterThanOrEqual(10);
      expect(l.phrases.length, l.id).toBeGreaterThanOrEqual(6);
      expect(l.mistakes.length, l.id).toBeGreaterThanOrEqual(3);
      expect(l.speak.length, l.id).toBeGreaterThanOrEqual(3);
    }
  });

  it("each word has a Hindi meaning and a Devanagari pronunciation; English text has no Devanagari", () => {
    for (const l of EN_COURSE) {
      for (const [en, hi, pron] of l.words) {
        expect(DEV.test(hi), `${l.id} meaning ${en}`).toBe(true);
        expect(DEV.test(pron), `${l.id} pronunciation ${en}`).toBe(true);
        expect(DEV.test(en), `${l.id} ${en}`).toBe(false);
      }
      for (const [en, hi] of l.phrases) expect(!DEV.test(en) && DEV.test(hi), `${l.id} ${en}`).toBe(true);
      for (const [wrong, right, hi, en] of l.mistakes) expect(wrong !== right && DEV.test(hi) && en.length > 3 && /[a-z]/i.test(right), `${l.id} ${right}`).toBe(true);
      for (const [hi, en, ans] of l.speak) expect(DEV.test(hi) && !!en && !DEV.test(ans), l.id).toBe(true);
      for (const [, text, hi] of l.dialogue ?? []) expect(!DEV.test(text) && DEV.test(hi), l.id).toBe(true);
      for (const row of l.rule.table ?? []) expect(row.length, l.id).toBe(l.rule.table![0]!.length);
    }
  });

  it("prev/next walks the whole course", () => {
    expect(neighbours(EN_COURSE, EN_COURSE[0]!.id).prev).toBeUndefined();
    expect(neighbours(EN_COURSE, EN_COURSE.at(-1)!.id).next).toBeUndefined();
  });
});

describe("course quiz", () => {
  it("8 questions, unique options, exactly one correct answer, incl. 'which sentence is correct?'", () => {
    for (const l of EN_COURSE) {
      const qs = buildQuiz(l);
      expect(qs, l.id).toHaveLength(8);
      expect(qs.filter((q) => q.kind === "fix").length, l.id).toBe(2);
      for (const q of qs) {
        expect(new Set(q.options).size, l.id).toBe(q.options.length);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        if (q.kind === "fix") expect(l.mistakes.some((m) => m[1] === q.options[q.answer])).toBe(true);
        else {
          const row = [...l.words, ...l.phrases].find((r) => r[0] === q.say)!;
          expect(q.options[q.answer]).toBe(q.kind === "hi-t" ? row[0] : row[1]);
        }
      }
    }
  });
});

describe("speaking score (English)", () => {
  it("ignores case, punctuation and contractions", () => {
    expect(normalise("I'm ready, aren't you?")).toBe("i am ready are not you");
    expect(speechScore("i am ready", "I'm ready.").percent).toBe(100);
    expect(speechScore("I will take care of it", "I'll take care of it.").percent).toBe(100);
  });
  it("partial credit and missing words", () => {
    const r = speechScore("I have four years", "I have four years of experience.");
    expect(r.percent).toBe(67);
    expect(r.missing).toEqual(["of", "experience"]);
    expect(speechScore("", "Hello").percent).toBe(0);
  });
});

describe("English replaces German in months 7–10", () => {
  it("months 7–10 are the English-fluency phase built from all 40 course lessons, no German left", () => {
    const lang = MONTHS.filter((m) => m.n >= 7);
    expect(lang.every((m) => m.phase === "language")).toBe(true);
    const ids = ALL_TOPICS.filter((t) => t.kind === "language").map((t) => t.id);
    expect(ids).toEqual(EN_COURSE.map((l) => `en-${l.id}`));
    expect(JSON.stringify(MONTHS)).not.toMatch(/Deutsch|German A1|German B1|Lebenslauf|Goethe/);
  });
  it("curriculum topics, deep lessons and Hindi texts come from the course", () => {
    for (const l of EN_COURSE) {
      const t = englishTopic(l);
      expect(lessonOfTopic(t.id)).toBe(l);
      expect(t.quiz.length).toBeGreaterThanOrEqual(4);
      for (const q of t.quiz) expect(q.answer).toBeLessThan(q.options.length);
      expect(englishTopicHi(l).points.length).toBe(t.points.length);
      const en = englishDeepMarkdown(l, "en"), hi = englishDeepMarkdown(l, "hi");
      for (const h of ["### How it works", "### Examples", "### When to use", "### Common mistakes"]) expect(en.includes(h) && hi.includes(h), `${l.id} ${h}`).toBe(true);
      expect(DEV.test(hi)).toBe(true);
    }
  });
});

const cfg = (p: Partial<PlanConfig> = {}): PlanConfig => ({ start: "2026-12-01", minutes: 60, daysPerWeek: 6, ...p });

describe("English study plan", () => {
  it("covers every lesson in order, then revision, 4 tests and a milestone per level", () => {
    for (const m of MINUTE_OPTIONS) {
      const s = buildSessions(m);
      expect(new Set(s.map((x) => x.id)).size).toBe(s.length);
      const firstNew = EN_COURSE.map((l) => s.findIndex((x) => x.id === `${l.id}#new`));
      expect(firstNew.every((i) => i >= 0)).toBe(true);
      expect([...firstNew].sort((a, b) => a - b)).toEqual(firstNew);
      for (const lv of EN_LEVELS) expect(s.filter((x) => x.level === lv.level && x.kind === "mock")).toHaveLength(4);
      for (const x of s) expect(x.blocks.reduce((a, b) => a + b.minutes, 0), `${x.id}@${m}`).toBe(m);
      for (const x of s) expect(DEV.test(x.title.hi) && x.blocks.every((b) => DEV.test(b.hi)), x.id).toBe(true);
    }
  });
  it("total time ≈ typical hours", () => {
    const expected = Object.values(LEVEL_HOURS).reduce((a, b) => a + b, 0);
    const hours = (buildSessions(60).length * 60) / 60;
    expect(hours).toBeGreaterThanOrEqual(expected * 0.95);
    expect(hours).toBeLessThanOrEqual(expected * 1.3);
  });
  it("skips rest days, reflows missed days, respects ticks and completed lessons", () => {
    const s = schedule(cfg(), {}, "2026-12-01");
    expect(s.sessions[0]!.date).toBe("2026-12-01");
    expect(s.sessions.every((x) => isStudyDay(x.date!, 6))).toBe(true);
    const late = schedule(cfg(), {}, "2026-12-04");
    expect(late.behind).toBe(3);
    expect(late.sessions[0]!.date).toBe("2026-12-04");
    const first = buildSessions(60)[0]!;
    const ticked = schedule(cfg(), { [first.id]: "2026-12-01" }, "2026-12-01");
    expect(ticked.doneToday).toBe(true);
    expect(ticked.sessions[1]!.date).toBe("2026-12-02");
    const auto = schedule(cfg(), {}, "2026-12-01", new Set([EN_COURSE[0]!.id]));
    expect(auto.sessions.filter((x) => x.auto).map((x) => x.id)).toEqual(expect.arrayContaining([`${EN_COURSE[0]!.id}#new`, `${EN_COURSE[0]!.id}#speak`]));
  });
});
