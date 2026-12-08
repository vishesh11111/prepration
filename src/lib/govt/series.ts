/**
 * Test series: numbered full mocks, sectional tests, subject/unit tests and question-type tests per exam,
 * built to the official pattern (IBPS SO IT CRP SPL-XVI; UGC NET CS code 87; GATE CS).
 * Every test is deterministic from its id ("series|<group>|<n>"), so a test can be re-opened and reviewed.
 */
import { EXAM, examTopicsMerged as examTopics, type ExamId, type WeightedTopic } from "@/content/govt/exams";
import { QUESTIONS_BY_TOPIC } from "@/content/govt/questions";
import { QKIND_LABEL, type QKind } from "@/content/govt/packs/types";
import { SUBJECT, TOPIC, type SubjectId } from "@/content/govt/topics";
import { isGenerated } from "./aptitude";
import { proportional, type GovtSettings, type GovtTask, type TaskKind, type TestSpec } from "./plan";

export type SeriesTest = { id: string; n: number; title: string; questions: number; minutes: number; negative: number; spec: TestSpec; kind: TaskKind };
export type SeriesGroup = { key: string; title: string; hi: string; desc: string; tests: SeriesTest[]; topicLinks?: { topicId: string; name: string }[] };

const APT: SubjectId[] = ["quant", "reasoning", "english", "paper1"];

/** Rotate which topics get questions so test k and test k+1 differ (whole syllabus over the series). */
function rotate(topics: WeightedTopic[], n: number, k: number) {
  if (topics.length <= n) return proportional(topics, n);
  const sorted = [...topics].sort((a, b) => b.weight - a.weight);
  const off = (k * n) % sorted.length;
  return Array.from({ length: n }, (_, i) => ({ topicId: sorted[(off + i) % sorted.length]!.topicId, n: 1 }));
}

/** Questions available in the bank for a topic (generated aptitude topics are unlimited). */
const available = (topicId: string, kinds?: QKind[]) => (isGenerated(topicId) ? (!kinds || kinds.includes(TOPIC[topicId]?.subject === "quant" ? "num" : "mcq") ? 999 : 0) : (QUESTIONS_BY_TOPIC[topicId] ?? []).filter((q) => !kinds || kinds.includes(q.kind ?? "mcq")).length);

/** Cap each topic at what the bank holds and move the overflow to topics with spare questions. */
function capToBank(topics: { topicId: string; n: number }[], kinds?: QKind[]) {
  const out = topics.map((t) => ({ ...t, cap: available(t.topicId, kinds) }));
  let extra = 0;
  for (const t of out) if (t.n > t.cap) { extra += t.n - t.cap; t.n = t.cap; }
  for (let guard = 0; extra > 0 && guard < 50; guard++) {
    const spare = out.filter((t) => t.n < t.cap);
    if (!spare.length) break;
    for (const t of spare) { if (extra <= 0) break; t.n++; extra--; }
  }
  return out.filter((t) => t.n > 0).map(({ topicId, n }) => ({ topicId, n }));
}

function make(group: string, n: number, title: string, spec: TestSpec, kind: TaskKind): SeriesTest {
  const fitted: TestSpec = { ...spec, topics: capToBank(spec.topics, spec.kinds) };
  return { id: `series|${group}|${n}`, n, title, questions: fitted.topics.reduce((a, t) => a + t.n, 0), minutes: fitted.minutes, negative: fitted.negative, spec: fitted, kind };
}

/** Topics of a subject group with available bank questions of the given kinds. */
function typeTopics(exam: ExamId, kinds: QKind[]) {
  return examTopics(exam)
    .map((t) => ({ t, have: isGenerated(t.topicId) ? (kinds.includes(TOPIC[t.topicId]?.subject === "quant" ? "num" : "mcq") ? 99 : 0) : (QUESTIONS_BY_TOPIC[t.topicId] ?? []).filter((q) => kinds.includes(q.kind ?? "mcq")).length }))
    .filter((x) => x.have > 0);
}

/** UGC NET Paper 2 units (code 87) → topics. */
export const NET_UNITS: { unit: number; name: string; topics: string[] }[] = [
  { unit: 1, name: "Discrete Structures & Optimization", topics: ["discrete", "discrete-adv", "engmath", "optimization"] },
  { unit: 2, name: "Computer System Architecture", topics: ["digital-logic", "coa-arith", "coa-arch", "coa-micro", "coa-parallel"] },
  { unit: 3, name: "Programming Languages & Computer Graphics", topics: ["prog-c", "prog-oop", "prog-lang", "web-basics", "cg", "cg-advanced"] },
  { unit: 4, name: "Database Management Systems", topics: ["dbms-er", "dbms-normal", "dbms-sql", "dbms-theory", "dbms-txn", "dbms-index", "dbms-adv", "dwdm"] },
  { unit: 5, name: "System Software & Operating System", topics: ["syssoft", "os-process", "os-sync", "os-memory", "os-storage", "os-advanced", "os-linux"] },
  { unit: 6, name: "Software Engineering", topics: ["se-sdlc", "se-testing", "se-advanced"] },
  { unit: 7, name: "Data Structures & Algorithms", topics: ["ds-linear", "ds-trees", "ds-graphs", "ds-advanced", "algo-sort", "algo-design", "algo-advanced"] },
  { unit: 8, name: "Theory of Computation & Compilers", topics: ["toc", "toc-advanced", "compiler", "compiler-backend"] },
  { unit: 9, name: "Data Communication & Computer Networks", topics: ["cn-physical", "cn-models", "cn-ip", "cn-transport", "cn-datalink", "cn-advanced", "cn-app", "cn-mobile", "sec-crypto", "cloud"] },
  { unit: 10, name: "Artificial Intelligence", topics: ["ai-basics", "ai-advanced", "ai-knowledge"] },
];

/** The test series of one exam. Tests of an exam other than the main one carry it in their id ("series|group|n|exam"). */
export function testSeries(exam: ExamId, main: ExamId = exam): SeriesGroup[] {
  const groups = testSeriesOf(exam);
  if (exam === main) return groups;
  return groups.map((g) => ({ ...g, tests: g.tests.map((t) => ({ ...t, id: `${t.id}|${exam}` })) }));
}

function testSeriesOf(exam: ExamId): SeriesGroup[] {
  const e = EXAM[exam];
  const all = examTopics(exam);
  const core = all.filter((t) => !APT.includes(t.subject));
  const sub = (s: SubjectId) => all.filter((t) => t.subject === s);
  const groups: SeriesGroup[] = [];
  const range = (k: number) => Array.from({ length: k }, (_, i) => i + 1);

  if (exam === "ibps-so-it") {
    groups.push({
      key: "pre", title: "Prelims full mocks", hi: "प्रीलिम्स पूरे मॉक", desc: "Exactly like the exam: English 25 + Reasoning 25 + Quant 25 + Professional Knowledge 25 = 100 questions in 80 minutes, −¼ for a wrong answer.",
      tests: range(10).map((k) => make("pre", k, `Prelims Mock ${k}`, { topics: [...proportional(sub("english"), 25), ...proportional(sub("reasoning"), 25), ...proportional(sub("quant"), 25), ...rotate(core, 25, k)], minutes: 80, negative: 0.25 }, "prelims")),
    });
    groups.push({
      key: "prepk", title: "Prelims Professional Knowledge sectionals", hi: "प्रीलिम्स प्रोफ़ेशनल नॉलेज सेक्शनल", desc: "25 questions in 20 minutes (each worth 2 marks in the real exam) — the section that carries 40% of Prelims marks.",
      tests: range(10).map((k) => make("prepk", k, `PK Sectional ${k}`, { topics: rotate(core, 25, k + 20), minutes: 20, negative: 0.25 }, "sectional")),
    });
    groups.push({
      key: "mains", title: "Mains Professional Knowledge mocks", hi: "मेन्स प्रोफ़ेशनल नॉलेज मॉक", desc: "50 questions in 40 minutes — the paper that decides your merit (−0.50 per wrong answer on 2-mark questions = −¼).",
      tests: range(10).map((k) => make("mains", k, `Mains PK Mock ${k}`, { topics: proportional(core, 50), minutes: 40, negative: 0.25 }, "mock")),
    });
    groups.push({
      key: "mapt", title: "Mains aptitude (qualifying) sectionals", hi: "मेन्स अभियोग्यता सेक्शनल", desc: "Mains-length qualifying tests: Reasoning 40 Q / 35 min, Quant 30 Q / 25 min, English 30 Q / 25 min.",
      tests: [
        ...range(3).map((k) => make("mapt", k, `Mains Reasoning ${k}`, { topics: proportional(sub("reasoning"), 40), minutes: 35, negative: 0.25 }, "sectional")),
        ...range(3).map((k) => make("mapt", 3 + k, `Mains Quant ${k}`, { topics: proportional(sub("quant"), 30), minutes: 25, negative: 0.25 }, "sectional")),
        ...range(3).map((k) => make("mapt", 6 + k, `Mains English ${k}`, { topics: proportional(sub("english").filter((t) => t.topicId !== "eng-descriptive"), 30), minutes: 25, negative: 0.25 }, "sectional")),
      ],
    });
  } else if (exam === "ugc-net-cs") {
    const p1 = sub("paper1");
    groups.push({
      key: "full", title: "Full NET mocks (Paper 1 + Paper 2)", hi: "पूरे नेट मॉक", desc: "150 questions (50 + 100) in 180 minutes, one sitting, no negative marking — exactly like the CBT.",
      tests: range(5).map((k) => make("full", k, `Full NET Mock ${k}`, { topics: [...proportional(p1, 50), ...proportional(core, 100)], minutes: 180, negative: 0 }, "mock")),
    });
    groups.push({ key: "p2", title: "Paper 2 mocks", hi: "पेपर 2 मॉक", desc: "100 questions on all 10 units in 120 minutes.", tests: range(10).map((k) => make("p2", k, `Paper 2 Mock ${k}`, { topics: proportional(core, 100), minutes: 120, negative: 0 }, "mock")) });
    groups.push({ key: "p1", title: "Paper 1 mocks", hi: "पेपर 1 मॉक", desc: "50 questions on all 10 Paper 1 units in 60 minutes.", tests: range(10).map((k) => make("p1", k, `Paper 1 Mock ${k}`, { topics: proportional(p1, 50), minutes: 60, negative: 0 }, "paper1")) });
    groups.push({
      key: "unit", title: "Paper 2 unit tests", hi: "पेपर 2 यूनिट टेस्ट", desc: "One test per syllabus unit — 20 questions, 25 minutes.",
      tests: NET_UNITS.map((u) => make("unit", u.unit, `Unit ${u.unit}: ${u.name}`, { topics: proportional(u.topics.filter((t) => TOPIC[t]).map((t) => ({ topicId: t, weight: 1 })), 20), minutes: 25, negative: 0 }, "sectional")),
    });
  } else {
    groups.push({
      key: "full", title: `${e.short} full mocks`, hi: "पूरे मॉक", desc: `${e.stages[0]?.sections.reduce((a, x) => a + x.questions, 0) ?? 65} questions in the exam pattern with the exam's negative marking.`,
      tests: range(10).map((k) => make("full", k, `${e.short} Mock ${k}`, { topics: proportional(all, e.stages[0]?.sections.reduce((a, x) => a + x.questions, 0) ?? 65), minutes: e.stages[0]?.minutes ?? 180, negative: e.negative }, "mock")),
    });
  }

  // subject tests (2 per core subject)
  const subjects = [...new Set(core.map((t) => t.subject))];
  groups.push({
    key: "subj", title: "Subject tests", hi: "विषय टेस्ट", desc: "Two 20-question tests for every subject in your syllabus (20 minutes each).",
    tests: subjects.flatMap((s, i) => [1, 2].map((k) => make("subj", i * 2 + k, `${SUBJECT[s].name} — Test ${k}`, { topics: proportional(core.filter((t) => t.subject === s).map((t) => ({ topicId: t.topicId, weight: 1 })), 20), minutes: 20, negative: e.negative }, "sectional"))),
  });

  // question-type practice
  const types: { kinds: QKind[]; label: string }[] = [
    { kinds: ["ar"], label: QKIND_LABEL.ar }, { kinds: ["stmt"], label: QKIND_LABEL.stmt }, { kinds: ["match"], label: QKIND_LABEL.match },
    { kinds: ["order"], label: QKIND_LABEL.order }, { kinds: ["num"], label: QKIND_LABEL.num }, { kinds: ["output"], label: QKIND_LABEL.output },
  ];
  groups.push({
    key: "type", title: "Question-type practice", hi: "प्रश्न-प्रकार अभ्यास", desc: "Master every format the examiners use: Assertion–Reason, statement-based, match the following, sequence, numericals and code output — 20 questions each.",
    tests: types.map((tp, i) => {
      const avail = typeTopics(exam, tp.kinds);
      const total = Math.min(20, avail.reduce((a, x) => a + Math.min(x.have, 3), 0));
      const alloc: { topicId: string; n: number }[] = [];
      let left = total;
      for (let round = 0; left > 0 && round < 5; round++) for (const x of avail) { if (left <= 0) break; const cur = alloc.find((a) => a.topicId === x.t.topicId); const used = cur?.n ?? 0; if (used < x.have && used <= round) { if (cur) cur.n++; else alloc.push({ topicId: x.t.topicId, n: 1 }); left--; } }
      return make("type", i + 1, `${tp.label} practice`, { topics: alloc, minutes: Math.round(total * 1.2), negative: e.negative, kinds: tp.kinds }, "sectional");
    }).filter((t) => t.questions > 0),
  });

  groups.push({
    key: "topic", title: "Topic tests", hi: "टॉपिक टेस्ट", desc: "10 questions on any single chapter — use after finishing a chapter.", tests: [],
    topicLinks: all.map((t) => ({ topicId: t.topicId, name: TOPIC[t.topicId]!.name })),
  });
  return groups;
}

/** Resolve a series test id into a runnable task. */
export function seriesTask(s: Pick<GovtSettings, "exam">, id: string): GovtTask | null {
  const [, group, nStr, examPart] = id.split("|");
  const exam = (examPart && examPart in EXAM ? examPart : s.exam) as ExamId;
  const t = testSeries(exam, s.exam).find((g) => g.key === group)?.tests.find((x) => String(x.n) === nStr);
  if (!t) return null;
  return { id: t.id, date: "", kind: t.kind, title: t.title, hi: t.title, topicIds: t.spec.topics.map((x) => x.topicId), minutes: t.minutes, test: t.spec };
}
