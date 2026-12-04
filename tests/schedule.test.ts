import { describe, it, expect } from "vitest";
import {
  generateSchedule, validateDay, buildCalendar, buildUnits, behindMinutes, weeklyTotals,
  MANDATORY_MINUTES, type ScheduleSettings,
} from "@/lib/schedule/engine";
import { validateCurriculum, ALL_TOPICS } from "@/content/curriculum";
import { addDays, addMonths, todayIn, fmtHHMM, parseHHMM } from "@/lib/schedule/dates";

const base: ScheduleSettings = { programStart: "2026-12-01", startTime: "14:00", dailyMinutes: 240, restDay: 0, breakMinutes: 15 };

describe("curriculum", () => {
  it("has a valid dependency graph and quizzes", () => {
    expect(validateCurriculum()).toEqual([]);
    expect(ALL_TOPICS.length).toBeGreaterThan(100);
  });
});

describe("dates", () => {
  it("adds months with clamping", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
  it("formats times", () => {
    expect(fmtHHMM(parseHHMM("14:00") + 255)).toBe("18:15");
  });
  it("computes today in a timezone", () => {
    expect(todayIn("Asia/Kolkata", new Date("2026-11-25T20:00:00Z"))).toBe("2026-11-26");
  });
});

describe("calendar", () => {
  it("has 6 study days per week and one rest day", () => {
    const cal = buildCalendar(base);
    const firstWeek = cal.slice(0, 7);
    expect(firstWeek.filter((d) => d.isStudy).length).toBe(6);
    expect(firstWeek.filter((d) => d.isRest).length).toBe(1);
  });
  it("marks weekly and monthly assessment days", () => {
    const cal = buildCalendar(base);
    expect(cal.filter((d) => d.dayType === "monthly_assessment").length).toBe(10);
    expect(cal.some((d) => d.dayType === "weekly_assessment")).toBe(true);
  });
});

describe("schedule generation", () => {
  for (const dailyMinutes of [240, 285, 300, 360]) {
    it(`every day: exactly 240 mandatory minutes, valid totals (${dailyMinutes} min availability)`, () => {
      const res = generateSchedule({ settings: { ...base, dailyMinutes }, from: base.programStart });
      expect(res.days.length).toBeGreaterThan(240);
      expect(res.days.flatMap(validateDay)).toEqual([]);
      for (const d of res.days) {
        expect(d.totals.mandatory).toBe(MANDATORY_MINUTES);
        expect(d.totals.optional).toBe(Math.min(120, dailyMinutes - 240));
      }
    });
  }

  it("breaks are labelled separately and not counted as study", () => {
    const d = generateSchedule({ settings: base, from: base.programStart }).days[1]!;
    expect(d.items.filter((x) => x.kind === "break").length).toBeGreaterThan(0);
    expect(d.totals.study).toBe(240);
    expect(d.totals.spanMinutes).toBe(240 + d.totals.breaks);
  });

  it("covers every curriculum topic in the original plan", () => {
    const res = generateSchedule({ settings: base, from: base.programStart });
    const scheduled = new Set(res.days.flatMap((d) => d.items.flatMap((i) => (i.kind === "task" && i.unitId && i.mandatory ? [i.topicId!] : []))));
    expect(ALL_TOPICS.filter((t) => !scheduled.has(t.id)).map((t) => t.id)).toEqual([]);
    expect(res.remainingTech + res.remainingLanguage).toBe(0);
  });

  it("every week ends with revision round 2 covering ALL topics studied that week", () => {
    const res = generateSchedule({ settings: base, from: base.programStart });
    let checkedWeeks = 0;
    for (const d of res.days.filter((x) => x.dayType === "weekly_assessment")) {
      const weekDays = res.days.filter((x) => x.week === d.week && x.date <= d.date);
      const studied = new Set(weekDays.flatMap((x) => x.items.flatMap((i) => (i.kind === "task" && i.mandatory && i.unitId && i.topicId ? [i.topicId] : []))));
      if (!studied.size) continue;
      const round2 = d.items.find((i) => i.kind === "task" && /Revision round 2 of 2/.test(i.title));
      expect(round2, `week ${d.week} has no revision round 2`).toBeTruthy();
      const covered = new Set(round2!.kind === "task" ? round2!.topicIds : []);
      for (const t of studied) expect(covered.has(t), `week ${d.week}: ${t} not revised`).toBe(true);
      checkedWeeks++;
    }
    expect(checkedWeeks).toBeGreaterThan(35);
  });

  it("EVERY week with studied topics gets a round-2 revision on its last study day (also before monthly tests)", () => {
    const res = generateSchedule({ settings: base, from: base.programStart });
    const weeks = [...new Set(res.days.map((d) => d.week))];
    let n = 0;
    for (const w of weeks) {
      const days = res.days.filter((d) => d.week === w);
      const studied = days.some((d) => d.items.some((i) => i.kind === "task" && i.mandatory && i.unitId));
      if (!studied) continue;
      const lastDay = days.at(-1)!;
      expect(lastDay.items.some((i) => i.kind === "task" && /Revision round 2 of 2/.test(i.title)), `week ${w} (${lastDay.date})`).toBe(true);
      n++;
    }
    expect(n).toBeGreaterThan(38);
  });

  it("revision round 1 happens mid-week (3rd study day) with all topics so far", () => {
    const res = generateSchedule({ settings: base, from: base.programStart });
    const round1Days = res.days.filter((d) => d.items.some((i) => i.kind === "task" && /Revision round 1 of 2/.test(i.title)));
    expect(round1Days.length).toBeGreaterThan(30);
    for (const d of round1Days) {
      const r1 = d.items.find((i) => i.kind === "task" && /Revision round 1 of 2/.test(i.title));
      const before = res.days.filter((x) => x.week === d.week && x.date < d.date)
        .flatMap((x) => x.items.flatMap((i) => (i.kind === "task" && i.mandatory && i.unitId && i.topicId ? [i.topicId] : [])));
      const covered = new Set(r1 && r1.kind === "task" ? r1.topicIds : []);
      for (const t of before) expect(covered.has(t)).toBe(true);
    }
    // still exactly 240 mandatory minutes on those days
    expect(round1Days.flatMap(validateDay)).toEqual([]);
  });

  it("with Sunday rest: weeks run Mon–Sat, round 1 on Wednesday, round 2 on Saturday", () => {
    const res = generateSchedule({ settings: { ...base, programStart: "2026-11-30" }, from: "2026-11-30" }); // a Monday
    const dow = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay();
    const r2 = res.days.filter((d) => d.items.some((i) => i.kind === "task" && /Revision round 2 of 2/.test(i.title)));
    const r1 = res.days.filter((d) => d.items.some((i) => i.kind === "task" && /Revision round 1 of 2/.test(i.title)));
    expect(r2.length).toBeGreaterThan(30);
    expect(r2.filter((d) => d.dayType === "weekly_assessment").every((d) => dow(d.date) === 6)).toBe(true);   // end of week = Saturday
    expect(r1.every((d) => dow(d.date) === 3)).toBe(true);   // Wednesday
  });

  it("every study day includes English speaking practice (daily drill or weekly speaking assessment)", () => {
    const res = generateSchedule({ settings: base, from: base.programStart });
    const missing = res.days.filter((d) => d.dayType !== "monthly_assessment" &&
      !d.items.some((i) => i.kind === "task" && i.mandatory && /English speaking (drill|assessment)/.test(i.title)));
    expect(missing.map((d) => d.date)).toEqual([]);
    // drills progress through the 48-drill course
    const first = res.days[0]!.items.find((i) => i.kind === "task" && /English speaking drill/.test(i.title));
    expect(first?.kind === "task" && first.title).toMatch(/drill 1\/48/);
  });

  it("extra hours (4.5–6 h) start with extra English speaking in the technical phase", () => {
    const res = generateSchedule({ settings: { ...base, dailyMinutes: 300 }, from: base.programStart });
    const d = res.days.find((x) => x.dayType === "regular" && x.phase === "technical")!;
    const firstOptional = d.items.find((i) => i.kind === "task" && !i.mandatory);
    expect(firstOptional?.kind === "task" && firstOptional.title).toMatch(/Extra English speaking/);
  });

  it("no rest day (-1): every calendar day is a study day, weeks Mon–Sun, round 2 on Sunday", () => {
    const settings = { ...base, restDay: -1, programStart: "2026-11-30" };   // a Monday
    const cal = buildCalendar(settings);
    expect(cal.filter((d) => d.isRest).length).toBe(0);
    expect(cal.every((d) => d.isStudy)).toBe(true);
    const res = generateSchedule({ settings, from: settings.programStart });
    expect(res.days.flatMap(validateDay)).toEqual([]);
    expect(res.remainingTech + res.remainingLanguage).toBe(0);
    const dow = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay();
    const r2 = res.days.filter((d) => d.dayType === "weekly_assessment");
    expect(r2.length).toBeGreaterThan(35);
    expect(r2.every((d) => dow(d.date) === 0)).toBe(true);                    // Sunday ends the week
    expect(weeklyTotals(res.days)[1]!.mandatory).toBe(7 * 240);              // 28 h per full week
  });

  it("a fresh programme with nothing missed needs no extension days", () => {
    for (const dailyMinutes of [240, 360]) {
      const res = generateSchedule({ settings: { ...base, dailyMinutes }, from: base.programStart });
      expect(res.days.filter((d) => d.isExtension).length).toBe(0);
    }
  });

  it("daily activities change (no repeated identical day)", () => {
    const res = generateSchedule({ settings: base, from: base.programStart });
    const sigs = new Set(res.days.map((d) => d.items.map((i) => (i.kind === "task" ? i.title : "b")).join("|")));
    expect(sigs.size).toBe(res.days.length);
  });

  it("months 1–6 technical; months 7–10 English-fluency with 150 English minutes", () => {
    const res = generateSchedule({ settings: base, from: base.programStart });
    expect(res.days.find((d) => d.month === 3 && d.dayType === "regular")!.phase).toBe("technical");
    const m8 = res.days.find((d) => d.month === 8 && d.dayType === "regular")!;
    expect(m8.phase).toBe("language");
    const englishMin = m8.items
      .filter((i) => i.kind === "task" && i.mandatory && (i.category === "language" || i.category === "language_practice"))
      .reduce((a, i) => a + i.minutes, 0);
    expect(englishMin).toBe(150);
    // no German anywhere in the plan
    expect(JSON.stringify(res.days)).not.toMatch(/German (lesson|phase|mock|speaking)|Deutsch|\/german/);
  });

  it("starts with a diagnostic assessment", () => {
    const d1 = generateSchedule({ settings: base, from: base.programStart }).days[0]!;
    expect(d1.items.some((i) => i.kind === "task" && /Diagnostic/.test(i.title))).toBe(true);
  });

  it("missed days keep progress and re-flow unfinished work without increasing daily load", () => {
    const original = generateSchedule({ settings: base, from: base.programStart });
    const progress: Record<string, number> = {};
    for (const it of original.days[0]!.items) if (it.kind === "task" && it.unitId) progress[it.unitId] = (progress[it.unitId] ?? 0) + it.minutes;
    const resumeFrom = original.days[6]!.date;
    const live = generateSchedule({ settings: base, from: resumeFrom, progress });
    const day2First = original.days[1]!.items.find((i) => i.kind === "task" && i.unitId);
    const liveFirst = live.days[0]!.items.find((i) => i.kind === "task" && i.unitId);
    expect(liveFirst?.kind === "task" && liveFirst.unitId).toBe(day2First?.kind === "task" && day2First.unitId);
    expect(live.days.flatMap(validateDay)).toEqual([]);
    expect(behindMinutes(base, resumeFrom, progress)).toBeGreaterThan(0);
    expect(live.remainingTech + live.remainingLanguage).toBe(0);
  });

  it("diagnostic fast-tracking reduces time on known topics", () => {
    const sum = (f: Record<string, number>) => buildUnits(base, f).filter((u) => u.topicId === "js-closures").reduce((a, u) => a + u.baseline, 0);
    expect(sum({ "js-closures": 0.4 })).toBeLessThan(sum({}));
  });

  it("respects availability overrides (day off)", () => {
    const off = "2026-12-02";
    const res = generateSchedule({ settings: base, from: base.programStart, availability: { [off]: 0 } });
    expect(res.days.some((d) => d.date === off)).toBe(false);
  });

  it("weekly totals: 24h mandatory, max 12h optional", () => {
    const res = generateSchedule({ settings: { ...base, dailyMinutes: 360 }, from: base.programStart });
    const w = weeklyTotals(res.days)[1]!;
    expect(w.mandatory).toBe(24 * 60);
    expect(w.optional).toBe(12 * 60);
  });
});
