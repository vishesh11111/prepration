import { describe, it, expect } from "vitest";
import { EXAM } from "@/content/govt/exams";
import { CATEGORY_ORDER, CUTOFFS } from "@/content/govt/cutoffs";
import { subjectMarks, topicMarks, wrongPenalty } from "@/lib/govt/marks";

const total = (id: Parameters<typeof subjectMarks>[0], stage: string) => subjectMarks(id, stage).reduce((a, r) => a + r.marks, 0);

describe("questions and marks per subject", () => {
  it("adds up to the official paper totals", () => {
    const ibps = EXAM["ibps-so-it"].weights;
    expect(total("ibps-so-it", ibps[0]!.stage)).toBe(100); // Mains PK 50 Q × 2
    expect(total("ibps-so-it", ibps[1]!.stage)).toBe(50); // Prelims PK 25 Q × 2
    expect(total("ibps-so-it", ibps[2]!.stage)).toBe(75); // English + Reasoning + Quant
    const net = EXAM["ugc-net-cs"].weights;
    expect(total("ugc-net-cs", net[0]!.stage)).toBe(200);
    expect(total("ugc-net-cs", net[1]!.stage)).toBe(100);
    expect(total("gate-cse", EXAM["gate-cse"].weights[0]!.stage)).toBe(100);
  });
  it("gives questions × marks for a topic and the negative marking", () => {
    const m = topicMarks("ibps-so-it", "dbms-sql");
    expect(m.find((x) => x.stage.startsWith("Mains"))).toMatchObject({ questions: 3, perQ: 2, marks: 6 });
    expect(topicMarks("gate-cse", "toc")[0]).toMatchObject({ questions: null, marks: 5 });
    expect(wrongPenalty("ibps-so-it", 2)).toBe(0.5);
    expect(wrongPenalty("ugc-net-cs", 2)).toBe(0);
  });
});

describe("cut-offs and targets", () => {
  it("has a value for every category and column", () => {
    for (const c of Object.values(CUTOFFS)) {
      for (const tb of c!.tables) for (const cat of CATEGORY_ORDER) {
        expect(tb.rows[cat].length, tb.title).toBe(tb.cols.length);
        for (const v of tb.rows[cat]) if (v !== null) expect(v).toBeLessThanOrEqual(tb.outOf);
      }
      for (const tg of c!.targets) for (const cat of CATEGORY_ORDER) expect(tg.aim[cat]).toBeLessThanOrEqual(tg.outOf);
    }
  });
  it("sets every target above the latest cut-off of the same scale", () => {
    const ibps = CUTOFFS["ibps-so-it"]!;
    for (const cat of CATEGORY_ORDER) {
      expect(ibps.targets[0]!.aim[cat]).toBeGreaterThan(ibps.tables[0]!.rows[cat][0]!); // prelims
      expect(ibps.targets[2]!.aim[cat]).toBeGreaterThan(ibps.tables[2]!.rows[cat][0]!); // final
    }
    const net = CUTOFFS["ugc-net-cs"]!;
    for (const cat of CATEGORY_ORDER) {
      expect(net.targets[0]!.aim[cat]).toBeGreaterThan(net.tables[0]!.rows[cat][1]!); // Asst Prof
      expect(net.targets[1]!.aim[cat]).toBeGreaterThan(net.tables[0]!.rows[cat][0]!); // JRF
    }
    const gate = CUTOFFS["gate-cse"]!;
    for (const cat of CATEGORY_ORDER) expect(gate.targets[0]!.aim[cat]).toBeGreaterThan(gate.tables[0]!.rows[cat][0]!);
  });
});
