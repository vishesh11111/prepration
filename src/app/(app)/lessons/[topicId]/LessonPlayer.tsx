"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { api } from "@/lib/client";
import { Badge, Button, Card, ErrorText, Textarea } from "@/components/ui";
import { QuizRunner } from "@/components/QuizRunner";
import { InlineMd, Markdown } from "@/components/Markdown";
import { SaveToNotebook } from "@/components/SaveToNotebook";
import { CodeBlock } from "@/components/CodeBlock";
import { SpeakButton } from "@/components/Speech";
import { MASTERY_LABEL, type MasteryResult } from "@/lib/mastery";
import { ImportantNote, ListenButton } from "@/components/Speak";
import { usePrefs, useT } from "@/components/Prefs";
import { LangSwitchBar, useBilingual } from "@/components/Bilingual";

type Lesson = {
  id: string; title: string; month: number; moduleTitle: string; kind: string; hi: string; terms: string[]; points: string[];
  example: { lang: string; code: string } | null; realWorld: string; assignment: string;
  deps: { id: string; title: string; level: string }[]; exercises: { id: string; title: string }[];
  deep: string | null;
  deepHi: string | null;
  topicHi: { points: string[]; realWorld: string; assignment: string } | null;
};

/** Extracts one "### Heading" section from a deep-dive Markdown text. */
function section(md: string | null, title: string): string | null {
  if (!md) return null;
  const start = md.indexOf(`### ${title}\n`);
  if (start < 0) return null;
  const rest = md.slice(start + title.length + 5);
  const end = rest.indexOf("\n### ");
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}

const STEPS = [
  ["explain", "1. Explanation (Hinglish)", "1. आसान भाषा में समझें"],
  ["deep", "2. Deep dive: how, syntax, code", "2. गहराई से: कैसे, सिंटैक्स, कोड"],
  ["terms", "3. Professional terminology", "3. प्रोफेशनल शब्द"],
  ["example", "4. Practical example", "4. Practical उदाहरण"],
  ["realworld", "5. Real-world usage", "5. असली प्रोजेक्ट में इस्तेमाल"],
  ["assignment", "6. Assignment", "6. असाइनमेंट"],
  ["quiz", "7. Quiz & evaluation", "7. क्विज़ और मूल्यांकन"],
] as const;

export function LessonPlayer({ lesson, stepsDone, completed, mastery, prev, next, aiEnabled }: {
  lesson: Lesson; stepsDone: string[]; completed: boolean; mastery: MasteryResult;
  prev: { id: string; title: string } | null; next: { id: string; title: string } | null; aiEnabled: boolean;
}) {
  const router = useRouter();
  const t = useT();
  const { prefs } = usePrefs();
  const deepB = useBilingual(lesson.deep, lesson.deepHi);
  const hiOn = prefs.lang === "hi" && !!lesson.topicHi;
  const points = hiOn ? lesson.topicHi!.points : lesson.points;
  const realWorld = hiOn ? lesson.topicHi!.realWorld : lesson.realWorld;
  const assignment = hiOn ? lesson.topicHi!.assignment : lesson.assignment;
  const [step, setStep] = useState<(typeof STEPS)[number][0]>("explain");
  const [done, setDone] = useState(new Set(stepsDone));
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [showModel, setShowModel] = useState(false);
  const modelAnswer = section(deepB.text || lesson.deep, "Interview answer");
  const mistakes = section(deepB.text || lesson.deep, "Common mistakes");
  const [err, setErr] = useState<unknown>();
  const isLanguage = lesson.kind === "language";

  async function markStep(s: string, complete?: boolean) {
    await api("/api/lessons", { body: { topicId: lesson.id, step: s, completed: complete } });
    setDone(new Set([...done, s]));
  }

  async function submitAssignment() {
    setBusy(true);
    setErr(undefined);
    try {
      if (aiEnabled) {
        const r = await api<{ reply: string }>("/api/ai/chat", {
          body: { threadId: `assignment-${lesson.id}`, mode: "lesson", topicId: lesson.id, message: `My answer to the assignment "${lesson.assignment}":\n\n${answer}\n\nPlease review it: explain mistakes, give hints (not the full solution) and say whether I should continue or revise.` },
        });
        setFeedback(r.reply);
      } else {
        setFeedback(null);
        setShowModel(true);
      }
      await api("/api/resources/notes", { body: { title: `Assignment: ${lesson.title}`, body: `**Task:** ${lesson.assignment}\n\n**My answer:**\n${answer}`, tags: ["assignment"], topicId: lesson.id } });
      await markStep("assignment");
    } catch (e) {
      setErr(e);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href="/curriculum" className="underline">Curriculum</Link> / Month {lesson.month} / {lesson.moduleTitle}
      </div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{lesson.title}</h1>
          <div className="mt-1 flex flex-wrap gap-2">
            <Badge tone={mastery.level === "needs_revision" ? "bad" : mastery.level === "competent" || mastery.level === "interview_ready" ? "ok" : "info"}>{MASTERY_LABEL[mastery.level]}</Badge>
            {completed && <Badge tone="ok">Lesson completed</Badge>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/instructor?topic=${lesson.id}&mode=${isLanguage ? "english" : "lesson"}`} className="inline-flex h-9 items-center whitespace-nowrap rounded-md border border-border px-3 text-sm hover:bg-panel-2">Live lesson with AI instructor</Link>
          <Link href={`/flashcards?topics=${lesson.id}`} className="inline-flex h-9 items-center whitespace-nowrap rounded-md border border-accent/40 bg-accent/10 px-3 text-sm text-accent hover:bg-accent/20">🃏 {t("Flashcards", "फ़्लैशकार्ड")}</Link>
          {lesson.example && !isLanguage && <Link href={`/playground?topic=${lesson.id}`} className="inline-flex h-9 items-center whitespace-nowrap rounded-md border border-border px-3 text-sm hover:bg-panel-2">Open in playground</Link>}
        </div>
      </div>
      {isLanguage && (
        <Link href={`/english/course/${lesson.id.replace(/^en-/, "")}`} className="mb-4 block rounded-xl border border-accent/40 bg-accent/10 p-4 hover:bg-accent/15">
          <div className="text-sm font-semibold text-accent">🗣 {t("Open the full interactive lesson (recommended)", "पूरा इंटरैक्टिव पाठ खोलें (सुझाया गया)")} →</div>
          <p className="mt-1 text-sm text-muted">{t("Audio for every word and sentence, common mistakes, speaking practice with a score and the quiz. Completing it there also completes this topic.", "हर शब्द-वाक्य की आवाज़, आम ग़लतियाँ, स्कोर के साथ बोलने का अभ्यास और क्विज़। वहाँ पूरा करने पर यह टॉपिक भी पूरा हो जाता है।")}</p>
        </Link>
      )}
      {lesson.deps.length > 0 && (
        <p className="mb-3 text-sm text-muted">Prerequisites: {lesson.deps.map((d, i) => <span key={d.id}>{i > 0 && ", "}<Link className="underline" href={`/lessons/${d.id}`}>{d.title}</Link> ({MASTERY_LABEL[d.level as keyof typeof MASTERY_LABEL]})</span>)}</p>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 @3xl:grid-cols-[220px_minmax(0,1fr)]">
        <nav className="flex gap-1 overflow-x-auto @3xl:flex-col" aria-label="Lesson steps">
          {STEPS.map(([id, labelEn, labelHi]) => (
            <button key={id} onClick={() => setStep(id)} className={clsx("whitespace-nowrap rounded-md px-3 py-2 text-left text-sm", step === id ? "bg-accent/10 font-medium text-accent" : "hover:bg-panel-2")}>
              {done.has(id) ? "✓ " : ""}{t(labelEn, labelHi)}
            </button>
          ))}
        </nav>
        <div className="space-y-4">
          {step === "explain" && (
            <>
              <Card title={t("Simple explanation (Hindi/Hinglish)", "आसान भाषा में (Hindi/Hinglish)")} listen={false} actions={<ListenButton text={`${lesson.title}. ${lesson.hi}`} variant="solid" label="Listen" labelHi="सुनें" />}>
                <p className="text-base leading-relaxed"><InlineMd text={lesson.hi} /></p>
                <Button className="mt-4" onClick={() => { markStep("explain"); setStep("deep"); }}>{t("I understood — next: deep dive", "समझ गया — आगे: गहराई से")}</Button>
              </Card>
              <ImportantNote title={t("Important — remember these points", "ज़रूरी — ये पॉइंट्स याद रखें")} speakText={`${points.join(". ")}. ${mistakes ? `${t("Common mistakes", "आम गलतियाँ")}: ${mistakes}` : ""}`}>
                <ul className="list-disc space-y-1 pl-5">{points.map((p) => <li key={p}><InlineMd text={p} /></li>)}</ul>
                {mistakes && <div className="mt-2"><div className="text-xs font-semibold uppercase">{t("Common mistakes", "आम गलतियाँ")}</div><Markdown text={mistakes} speak={false} /></div>}
              </ImportantNote>
            </>
          )}
          {step === "deep" && (
            <Card title={t("Deep dive — how it works, syntax, examples, when to use, benefits, mistakes, interview answer", "गहराई से — कैसे काम करता है, सिंटैक्स, उदाहरण, कब इस्तेमाल करें, फ़ायदे, गलतियाँ, इंटरव्यू जवाब")}
              listen={false} actions={lesson.deep ? <ListenButton text={deepB.text} readClosest="section" variant="solid" label="Listen to full lesson" labelHi="पूरा लेसन सुनें" /> : undefined}>
              <p className="mb-2 text-xs text-muted">{t("Tip: every section has its own 🔊 button. Yellow boxes are important.", "टिप: हर सेक्शन का अपना 🔊 बटन है। पीले बॉक्स ज़रूरी बातें हैं।")}</p>
              {lesson.deep && <LangSwitchBar lang={deepB.lang} hasHi={deepB.hasHi} setLang={deepB.setLang} />}
              {lesson.deep ? <div lang={deepB.lang}><Markdown text={deepB.text} /></div> : <p className="text-sm text-muted">Deep-dive content for this topic is being prepared. Use the key points, example and quiz in the next steps.</p>}
              <Button className="mt-4" onClick={() => { markStep("deep"); setStep("terms"); }}>{t("Next: terminology", "आगे: प्रोफेशनल शब्द")}</Button>
            </Card>
          )}
          {step === "terms" && (
            <Card title={t("Professional English terminology & key points", "प्रोफेशनल English शब्द और मुख्य पॉइंट्स")} listen={false} actions={<ListenButton text={`${lesson.terms.join(", ")}. ${points.join(". ")}`} />}>
              <div className="flex flex-wrap gap-1.5">{lesson.terms.map((t) => <Badge key={t} tone="accent">{t}</Badge>)}</div>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">{points.map((p) => <li key={p}><InlineMd text={p} /></li>)}</ul>
              <p className="mt-3 text-xs text-muted">{t("Tip: say each term aloud in a full English sentence — interviewers listen for precise vocabulary.", "टिप: हर शब्द को पूरे English वाक्य में बोलकर देखिए — इंटरव्यू में सही शब्द बहुत मायने रखते हैं।")}</p>
              <Button className="mt-4" onClick={() => { markStep("terms"); setStep("example"); }}>Next</Button>
            </Card>
          )}
          {step === "example" && (
            <Card title={isLanguage ? t("Model sentences", "मॉडल वाक्य") : t("Practical example", "Practical उदाहरण")}>
              {lesson.example ? (
                <>
                  {isLanguage ? (
                    <div className="space-y-1 rounded-md border border-border bg-panel-2 p-3 text-sm">{lesson.example.code.split("\n").map((l, i) => <p key={i}>{l}</p>)}</div>
                  ) : (
                    <CodeBlock code={lesson.example.code} lang={lesson.example.lang} />
                  )}
                  {isLanguage && <div className="mt-2"><SpeakButton text={lesson.example.code} /></div>}
                </>
              ) : <p className="text-sm text-muted">This topic is practised through the exercises and assignment below.</p>}
              {lesson.exercises.length > 0 && (
                <div className="mt-3 text-sm">Coding exercises: {lesson.exercises.map((e, i) => <span key={e.id}>{i > 0 && " · "}<Link className="text-accent underline" href={`/assignments?exercise=${e.id}`}>{e.title}</Link></span>)}</div>
              )}
              <Button className="mt-4" onClick={() => { markStep("example"); setStep("realworld"); }}>Next</Button>
            </Card>
          )}
          {step === "realworld" && (
            <Card title={t("Real-world usage", "असली प्रोजेक्ट में इस्तेमाल")} listen={false} actions={<ListenButton text={realWorld} />}>
              <p className="text-sm"><InlineMd text={realWorld} /></p>
              <Button className="mt-4" onClick={() => { markStep("realworld"); setStep("assignment"); }}>Next: assignment</Button>
            </Card>
          )}
          {step === "assignment" && (
            <Card title={t("Assignment — your answer first", "असाइनमेंट — पहले अपना जवाब लिखें")} listen={false} actions={<ListenButton text={assignment} />}>
              <p className="text-sm"><InlineMd text={assignment} /></p>
              <Textarea className="mt-3 min-h-40 font-mono" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Write your answer, explanation or code here. The instructor reviews it and gives hints — not the full solution." />
              <ErrorText error={err} />
              <div className="mt-3 flex gap-2">
                <Button onClick={submitAssignment} disabled={busy || answer.trim().length < 10}>{busy ? "Reviewing…" : aiEnabled ? "Submit for review" : "Save answer"}</Button>
                <Button variant="secondary" onClick={() => setStep("quiz")}>Go to quiz</Button>
              </div>
              {feedback && (
                <div className="mt-4 rounded-md border border-border bg-panel-2 p-3">
                  <Markdown text={feedback} />
                  <SaveToNotebook className="mt-2" section={`Lesson · ${lesson.title}`} saveKey={`assignment:${lesson.id}`} tags={["assignment", "ai-feedback"]} topicId={lesson.id}
                    items={[{ q: `**Assignment:** ${lesson.assignment}

**My answer:**
${answer}`, a: feedback }]} label="Save feedback to notebook" />
                </div>
              )}
              {(showModel || (!aiEnabled && done.has("assignment"))) && (
                <div className="mt-4 space-y-3 rounded-md border border-ok/40 bg-ok/5 p-3">
                  <p className="text-sm font-medium">Your answer is saved in Notes. Now evaluate it yourself:</p>
                  <div>
                    <div className="text-xs font-semibold uppercase text-muted">Self-check — does your answer cover these points?</div>
                    <ul className="mt-1 space-y-1">
                      {[...lesson.points, ...lesson.terms.slice(0, 4).map((t) => `Uses the term "${t}" correctly`)].map((p) => (
                        <li key={p}><label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={!!checked[p]} onChange={(e) => setChecked({ ...checked, [p]: e.target.checked })} /><InlineMd text={p} /></label></li>
                      ))}
                    </ul>
                    <p className="mt-1 text-xs text-muted">Covered {Object.values(checked).filter(Boolean).length} of {lesson.points.length + Math.min(4, lesson.terms.length)}. Anything unchecked: re-read the deep dive before the quiz.</p>
                  </div>
                  {modelAnswer && <div><div className="text-xs font-semibold uppercase text-muted">Model answer to compare</div><Markdown text={modelAnswer} /></div>}
                  {mistakes && <details><summary className="cursor-pointer text-sm font-medium">Common mistakes to check in your answer</summary><Markdown text={mistakes} /></details>}
                </div>
              )}
            </Card>
          )}
          {step === "quiz" && (
            <div className="space-y-4">
              <QuizRunner url={`/api/quiz?kind=topic&topics=${lesson.id}`} onDone={async (r) => { await markStep("quiz", r.percent >= 70); router.refresh(); }} />
              <Card title={t("Evaluation", "मूल्यांकन")} listen={false} actions={<ListenButton getText={() => `${MASTERY_LABEL[mastery.level]}. ${mastery.reasons.join(". ")}`} />}>
                <p className="text-sm">Current level: <strong>{MASTERY_LABEL[mastery.level]}</strong></p>
                <ul className="mt-1 list-disc pl-5 text-sm text-muted">{mastery.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
                <p className="mt-2 text-sm">{mastery.level === "needs_revision" ? "Recommendation: revise this topic before moving on — it is added to your revision queue." : "Recommendation: continue to the next topic; keep practising in spaced revision."}</p>
              </Card>
            </div>
          )}
          <div className="flex justify-between text-sm">
            {prev ? <Link className="text-accent underline" href={`/lessons/${prev.id}`}>← {prev.title}</Link> : <span />}
            {next ? <Link className="text-accent underline" href={`/lessons/${next.id}`}>{next.title} →</Link> : <span />}
          </div>
        </div>
      </div>
    </div>
  );
}
