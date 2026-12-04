"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import clsx from "clsx";
import { api, useApi } from "@/lib/client";
import { EN_COURSE, EN_COURSE_MAP, EN_LEVEL_MAP } from "@/content/englishCourse";
import { buildQuiz, neighbours, speechScore, type CourseLesson, type Row } from "@/lib/course";
import type { CourseProgress } from "@/app/api/english-course/route";
import { aiHref } from "@/lib/englishPlan";
import { Badge, Button, Empty } from "@/components/ui";
import { Markdown } from "@/components/Markdown";
import { ImportantNote, ListenButton } from "@/components/Speak";
import { Dictation } from "@/components/Speech";
import { PlayAllEn, SayEn, useCourseLang } from "@/components/CourseSay";

let saving: Promise<unknown> = Promise.resolve();

type Step = "learn" | "words" | "phrases" | "dialogue" | "mistakes" | "speak" | "quiz";
type Tr = (en: string, hi: string) => string;
type Lang = "hi" | "en";

export default function EnglishLessonPage() {
  const { id } = useParams<{ id: string }>();
  const lesson = EN_COURSE_MAP.get(id);
  const [lang, setLang] = useCourseLang();
  const L: Tr = (en, hi) => (lang === "hi" ? hi : en);
  const { data: progress, mutate } = useApi<CourseProgress>("/api/english-course");
  if (!lesson) return <Empty>{L("Lesson not found.", "पाठ नहीं मिला।")} <Link className="text-accent underline" href="/english/course">{L("All lessons", "सभी पाठ")}</Link></Empty>;
  const st = progress?.[lesson.id];
  const steps = new Set(st?.steps ?? []);
  const mark = async (step: Step, percent?: number) => {
    if (steps.has(step) && percent === undefined) return;
    // one save at a time, so two quick steps never overwrite each other
    saving = saving.then(() => api("/api/english-course", { body: { lessonId: lesson.id, step, percent } })).then(() => mutate()).catch(() => { /* progress is a convenience */ });
    await saving;
  };
  const { prev, next, index } = neighbours(EN_COURSE, lesson.id);
  const lv = EN_LEVEL_MAP.get(lesson.level as never);
  const hasDialogue = !!lesson.dialogue?.length;
  const all: [Step, string][] = [["learn", L("Understand", "समझें")], ["words", L("Words", "शब्द")], ["phrases", L("Sentences", "वाक्य")], ...(hasDialogue ? [["dialogue", L("Conversation", "बातचीत")] as [Step, string]] : []), ["mistakes", L("Mistakes", "ग़लतियाँ")], ["speak", L("Speak", "बोलें")], ["quiz", L("Quiz", "क्विज़")]];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Link href="/english/course" data-same-tab className="text-accent hover:underline">← {L("All lessons", "सभी पाठ")}</Link>
        <span className="text-muted">·</span>
        <Badge tone="accent">{lesson.level}{lv ? ` · ${lv.cefr}` : ""}</Badge>
        <span className="text-muted">{L("Lesson", "पाठ")} {index + 1} / {EN_COURSE.length}</span>
        {st?.completed && <Badge tone="ok">✓ {L("Completed", "पूरा")}</Badge>}
        <div className="ml-auto flex items-center gap-1 rounded-lg border border-border p-0.5 text-xs">
          {(["hi", "en"] as const).map((x) => (
            <button key={x} type="button" onClick={() => setLang(x)} aria-pressed={lang === x} className={clsx("rounded-md px-2 py-0.5", lang === x ? "bg-accent text-accent-fg" : "hover:bg-panel-2")}>{x === "hi" ? "हिंदी" : "English"}</button>
          ))}
        </div>
      </div>
      <header>
        <h1 className="text-2xl font-semibold">{lang === "hi" ? lesson.title.hi : lesson.title.en}</h1>
        {lang === "hi" && <div className="mt-1 flex items-center gap-2 text-sm italic text-muted">{lesson.title.en} <SayEn text={lesson.title.en} size="xs" slow={false} /></div>}
        <p className="mt-2 rounded-lg bg-panel-2 px-3 py-2 text-sm">🎯 {L("Goal", "लक्ष्य")}: {lang === "hi" ? lesson.goal.hi : lesson.goal.en}</p>
        <nav className="mt-3 flex flex-wrap gap-1.5" aria-label={L("Lesson steps", "पाठ के चरण")}>
          {all.map(([s, label], i) => (
            <a key={s} href={`#step-${s}`} data-same-tab className={clsx("rounded-full border px-2.5 py-1 text-xs", steps.has(s) ? "border-ok/40 bg-ok/10 text-ok" : "border-border hover:bg-panel-2")}>
              {steps.has(s) ? "✓" : i + 1}. {label}
            </a>
          ))}
        </nav>
      </header>

      <Learn lesson={lesson} lang={lang} L={L} done={steps.has("learn")} onDone={() => mark("learn")} />
      <RowsSection id="words" title={L("Words", "शब्द")} icon="🔤" rows={lesson.words} lang={lang} L={L} done={steps.has("words")} onDone={() => mark("words")} />
      <RowsSection id="phrases" title={L("Useful sentences", "काम के वाक्य")} icon="💬" rows={lesson.phrases} lang={lang} L={L} done={steps.has("phrases")} onDone={() => mark("phrases")} />
      {hasDialogue && <Dialogue lesson={lesson} L={L} done={steps.has("dialogue")} onDone={() => mark("dialogue")} />}
      <Mistakes lesson={lesson} lang={lang} L={L} done={steps.has("mistakes")} onDone={() => mark("mistakes")} />
      <Speaking lesson={lesson} lang={lang} L={L} done={steps.has("speak")} onDone={() => mark("speak")} />
      <Quiz lesson={lesson} L={L} best={st?.best ?? 0} onFinish={(pct) => mark("quiz", pct)} />

      <section className="rounded-xl border border-border bg-panel p-4">
        <h2 className="text-sm font-semibold">🤖 {L("Practise this lesson in a real conversation", "इस पाठ का असली बातचीत में अभ्यास")}</h2>
        <p className="mt-1 text-sm text-muted">{L("The AI partner talks with you in English about this lesson's topic and corrects your mistakes gently. With Hindi selected in the header, it explains corrections in Hindi.", "AI पार्टनर इस पाठ के विषय पर आपसे अंग्रेज़ी में बात करता है और ग़लतियाँ प्यार से सुधारता है। ऊपर हिंदी चुनी हो तो सुधार हिंदी में समझाता है।")}</p>
        <Link href={aiHref(lesson)} className="mt-2 inline-block rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-fg hover:opacity-90">{L("Talk with the AI in English", "AI से अंग्रेज़ी में बात करें")} →</Link>
      </section>

      <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
        {prev ? <Link href={`/english/course/${prev.id}`} data-same-tab className="rounded-md border border-border px-3 py-2 text-sm hover:bg-panel-2">← {lang === "hi" ? prev.title.hi : prev.title.en}</Link> : <span />}
        {next && <Link href={`/english/course/${next.id}`} data-same-tab className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-fg hover:opacity-90">{L("Next lesson", "अगला पाठ")}: {lang === "hi" ? next.title.hi : next.title.en} →</Link>}
      </div>
    </div>
  );
}

function SectionBox({ id, icon, title, done, children, right }: { id: string; icon: string; title: string; done?: boolean; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section id={`step-${id}`} className={clsx("scroll-mt-20 rounded-xl border bg-panel p-4 sm:p-5", done ? "border-ok/30" : "border-border")}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold"><span aria-hidden>{icon}</span> {title} {done && <span className="text-sm text-ok">✓</span>}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

function DoneButton({ done, onDone, L }: { done: boolean; onDone: () => void; L: Tr }) {
  return <Button size="sm" variant={done ? "secondary" : "primary"} onClick={onDone} disabled={done} className="mt-3">{done ? `✓ ${L("Done", "हो गया")}` : L("Got it — mark as done", "समझ गया — पूरा करें")}</Button>;
}

function Learn({ lesson, lang, L, done, onDone }: { lesson: CourseLesson; lang: Lang; L: Tr; done: boolean; onDone: () => void }) {
  const text = lang === "hi" ? lesson.explain.hi : lesson.explain.en;
  const rule = lang === "hi" ? lesson.rule.hi : lesson.rule.en;
  const points = lesson.points.map((p) => (lang === "hi" ? p.hi : p.en));
  const tip = lesson.tip ? (lang === "hi" ? lesson.tip.hi : lesson.tip.en) : null;
  return (
    <SectionBox id="learn" icon="📖" title={L("Understand", "समझिए")} done={done} right={<ListenButton text={`${text}\n\n${points.join("\n")}\n\n${rule}`} label="Listen" labelHi="सुनें" />}>
      <div className="text-[15px] leading-7"><Markdown text={text} speak={false} /></div>
      <div className="mt-4 rounded-lg border border-border bg-bg p-4">
        <div className="mb-2 text-sm font-semibold">🔍 {L("Deep points", "गहरी बातें (Deep points)")}</div>
        <ul className="space-y-2 text-sm leading-6">
          {points.map((p, i) => <li key={i} className="flex gap-2"><span className="mt-0.5 text-accent">▸</span><span className="min-w-0"><Markdown text={p} speak={false} /></span></li>)}
        </ul>
      </div>
      <ImportantNote className="mt-4" title={L("Rule to remember", "याद रखने वाला नियम")} speakText={rule}>
        <div className="text-sm"><Markdown text={rule} speak={false} /></div>
        {lesson.rule.table && (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[320px] border-collapse text-sm">
              <thead><tr>{lesson.rule.table[0]!.map((h, i) => <th key={i} className="border-b border-border px-2 py-1 text-left font-semibold">{h}</th>)}</tr></thead>
              <tbody>{lesson.rule.table.slice(1).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="border-b border-border/60 px-2 py-1">{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
      </ImportantNote>
      {tip && <p className="mt-3 rounded-lg bg-accent/10 px-3 py-2 text-sm">💡 {tip}</p>}
      <DoneButton done={done} onDone={onDone} L={L} />
    </SectionBox>
  );
}

function RowsSection({ id, title, icon, rows, lang, L, done, onDone }: { id: string; title: string; icon: string; rows: Row[]; lang: Lang; L: Tr; done: boolean; onDone: () => void }) {
  return (
    <SectionBox id={id} icon={icon} title={title} done={done} right={<span className="flex gap-1"><PlayAllEn lines={rows.map((r) => r[0])} label="Play all" labelHi="सब सुनें" /><PlayAllEn lines={rows.map((r) => r[0])} label="Play all slowly" labelHi="सब धीरे सुनें" slow /></span>}>
      <p className="mb-3 text-xs text-muted">{L("Listen → pause → repeat aloud (shadowing). The Hindi-letter pronunciation is only a guide; trust the audio.", "सुनिए → रुकिए → ज़ोर से दोहराइए (shadowing)। हिंदी अक्षरों वाला उच्चारण सिर्फ़ मदद है; आवाज़ पर भरोसा कीजिए।")}</p>
      <ul className="grid gap-2 md:grid-cols-2">
        {rows.map((r, i) => (
          <li key={i} className="flex items-start gap-3 rounded-lg border border-border bg-bg p-3">
            <SayEn text={r[0]} />
            <div className="min-w-0">
              <div className="font-semibold">{r[0]}</div>
              {lang === "hi" && <div className="text-sm">{r[1]}</div>}
              {r[2] && <div className="text-xs text-info">🗣 {r[2]}</div>}
              {r[3] && <div className="text-[11px] text-muted">{r[3]}</div>}
            </div>
          </li>
        ))}
      </ul>
      <DoneButton done={done} onDone={onDone} L={L} />
    </SectionBox>
  );
}

function Dialogue({ lesson, L, done, onDone }: { lesson: CourseLesson; L: Tr; done: boolean; onDone: () => void }) {
  const [showHi, setShowHi] = useState(true);
  const d = lesson.dialogue!;
  const speakers = [...new Set(d.map((x) => x[0]))];
  return (
    <SectionBox id="dialogue" icon="🗣" title={L("Conversation", "बातचीत")} done={done} right={<span className="flex items-center gap-2"><label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={showHi} onChange={(e) => setShowHi(e.target.checked)} /> {L("Show Hindi", "हिंदी दिखाएँ")}</label><PlayAllEn lines={d.map((x) => x[1])} label="Play conversation" labelHi="पूरी बातचीत सुनें" /></span>}>
      <ol className="space-y-2">
        {d.map(([who, text, hi], i) => {
          const right = speakers.indexOf(who) % 2 === 1;
          return (
            <li key={i} className={clsx("flex", right && "justify-end")}>
              <div className={clsx("max-w-[85%] rounded-2xl px-3 py-2", right ? "rounded-tr-md bg-accent/10" : "rounded-tl-md bg-panel-2")}>
                <div className="text-[11px] font-medium text-muted">{who}</div>
                <div className="flex items-start gap-2"><span className="font-medium">{text}</span><SayEn text={text} size="xs" /></div>
                {showHi && <div className="text-sm text-muted">{hi}</div>}
              </div>
            </li>
          );
        })}
      </ol>
      <DoneButton done={done} onDone={onDone} L={L} />
    </SectionBox>
  );
}

function Mistakes({ lesson, lang, L, done, onDone }: { lesson: CourseLesson; lang: Lang; L: Tr; done: boolean; onDone: () => void }) {
  return (
    <SectionBox id="mistakes" icon="⚠️" title={L("Common mistakes — and the fix", "आम ग़लतियाँ — और सुधार")} done={done} right={<PlayAllEn lines={lesson.mistakes.map((m) => m[1])} label="Play correct versions" labelHi="सही वाक्य सुनें" />}>
      <ul className="space-y-2">
        {lesson.mistakes.map(([wrong, right, hi, en], i) => (
          <li key={i} className="rounded-lg border border-border bg-bg p-3 text-sm">
            <div className="flex flex-wrap items-start gap-2"><span className="rounded bg-bad/10 px-1.5 py-0.5 text-bad line-through decoration-bad/60">✖ {wrong}</span></div>
            <div className="mt-1.5 flex flex-wrap items-start gap-2"><span className="rounded bg-ok/10 px-1.5 py-0.5 font-medium text-ok">✔ {right}</span><SayEn text={right} size="xs" /></div>
            <div className="mt-1.5 text-muted">💡 {lang === "hi" ? hi : en}</div>
          </li>
        ))}
      </ul>
      <DoneButton done={done} onDone={onDone} L={L} />
    </SectionBox>
  );
}

function Speaking({ lesson, lang, L, done, onDone }: { lesson: CourseLesson; lang: Lang; L: Tr; done: boolean; onDone: () => void }) {
  const tasks = useMemo(() => [
    ...lesson.speak.map(([hi, en, answer]) => ({ prompt: lang === "hi" ? hi : en, answer, task: true })),
    ...lesson.mistakes.map(([wrong, right]) => ({ prompt: `${lang === "hi" ? "सही करके बोलिए" : "Say it correctly"}: “${wrong}”`, answer: right, task: true })),
    ...lesson.phrases.map((r) => ({ prompt: `${lang === "hi" ? "दोहराइए" : "Repeat"}: ${lang === "hi" ? r[1] : r[0]}`, answer: r[0], task: false })),
  ], [lesson, lang]);
  const [i, setI] = useState(0);
  const [said, setSaid] = useState("");
  const [show, setShow] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof speechScore> | null>(null);
  const cur = tasks[Math.min(i, tasks.length - 1)]!;
  const go = (n: number) => { setI(n); setSaid(""); setShow(false); setResult(null); };
  const check = (text = said) => {
    if (!text.trim()) return;
    const r = speechScore(text, cur.answer);
    setResult(r);
    if (r.percent >= 60) onDone();
  };
  const verdict = result && (result.percent >= 85 ? ["ok", L("Excellent! 🎉", "बहुत बढ़िया! 🎉")] : result.percent >= 60 ? ["ok", L("Good — almost perfect.", "अच्छा — लगभग सही।")] : result.percent >= 35 ? ["warn", L("Close. Listen once more and try again.", "क़रीब हैं। एक बार और सुनकर फिर बोलिए।")] : ["bad", L("Not yet. Listen slowly 🐢 and repeat.", "अभी नहीं। धीरे 🐢 सुनकर दोहराइए।")]);
  return (
    <SectionBox id="speak" icon="🎙" title={L("Speak — say it in English", "बोलिए — अंग्रेज़ी में कहिए")} done={done} right={<span className="text-xs text-muted">{i + 1} / {tasks.length}</span>}>
      <div className="rounded-lg border border-border bg-bg p-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-muted">{cur.task ? L("Task", "काम") : L("Repeat after me", "मेरे बाद दोहराइए")}</div>
        <p className="mt-1 text-base font-medium">{cur.prompt}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {show || !cur.task ? <><span className="font-semibold">{cur.answer}</span><SayEn text={cur.answer} /></> : <Button size="sm" variant="secondary" onClick={() => setShow(true)}>👀 {L("Show a model answer", "नमूना जवाब दिखाएँ")}</Button>}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Dictation lang="en-IN" onText={(t) => { const v = `${said} ${t}`.trim(); setSaid(v); check(v); }} />
          <input value={said} onChange={(e) => setSaid(e.target.value)} onKeyDown={(e) => e.key === "Enter" && check()} placeholder={L("…or type what you said", "…या जो बोला वो टाइप करें")} className="min-w-0 flex-1 rounded-md border border-border bg-panel px-2 py-1.5 text-sm" aria-label={L("Your answer", "आपका जवाब")} />
          <Button size="sm" onClick={() => check()} disabled={!said.trim()}>{L("Check", "जाँचें")}</Button>
          {said && <Button size="sm" variant="ghost" onClick={() => { setSaid(""); setResult(null); }}>{L("Clear", "मिटाएँ")}</Button>}
        </div>
        {result && verdict && (
          <div className={clsx("mt-3 rounded-lg border p-3 text-sm", verdict[0] === "ok" ? "border-ok/40 bg-ok/10" : verdict[0] === "warn" ? "border-warn/40 bg-warn/10" : "border-bad/40 bg-bad/10")} role="status">
            <div className="font-semibold">{result.percent}% — {verdict[1]}</div>
            <div className="mt-1">{L("Model answer", "नमूना जवाब")}: <strong>{cur.answer}</strong> <SayEn text={cur.answer} size="xs" /></div>
            {result.missing.length > 0 && result.percent < 100 && <div className="mt-1 text-muted">{L("Practise these words", "इन शब्दों का अभ्यास करें")}: {result.missing.join(", ")}</div>}
            {cur.task && <div className="mt-1 text-xs text-muted">{L("Your own correct sentence is fine too — the score compares with the model answer.", "आपका अपना सही वाक्य भी ठीक है — स्कोर नमूना जवाब से तुलना करता है।")}</div>}
          </div>
        )}
        <div className="mt-3 flex justify-between gap-2">
          <Button size="sm" variant="secondary" disabled={i === 0} onClick={() => go(i - 1)}>← {L("Previous", "पिछला")}</Button>
          <Button size="sm" variant="secondary" disabled={i >= tasks.length - 1} onClick={() => go(i + 1)}>{L("Next", "अगला")} →</Button>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">{L("The microphone works in Chrome/Edge (or with the AI voice when configured). The score compares words, not your accent. No microphone? Say it aloud anyway and mark it done.", "माइक Chrome/Edge में चलता है (या AI आवाज़ चालू हो तो)। स्कोर शब्दों की तुलना करता है, लहजे की नहीं। माइक नहीं है? फिर भी ज़ोर से बोलिए और पूरा मार्क कीजिए।")}</p>
      {!done && <Button size="sm" variant="ghost" className="mt-1" onClick={onDone}>{L("I practised speaking aloud — mark as done", "मैंने ज़ोर से बोलकर अभ्यास किया — पूरा करें")}</Button>}
    </SectionBox>
  );
}

function Quiz({ lesson, L, best, onFinish }: { lesson: CourseLesson; L: Tr; best: number; onFinish: (pct: number) => void }) {
  const [round, setRound] = useState(0);
  const qs = useMemo(() => buildQuiz(lesson, 8, `${lesson.id}-${round}`), [lesson, round]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [sent, setSent] = useState(false);
  const answered = Object.keys(answers).length;
  const correct = qs.filter((q) => answers[q.id] === q.answer).length;
  const finished = answered === qs.length;
  const pct = Math.round((correct / qs.length) * 100);
  useEffect(() => {
    if (finished && !sent) { setSent(true); onFinish(pct); }
  }, [finished, sent, pct, onFinish]);
  const ask = (k: string) => (k === "hi-t" ? L("Which is the English for:", "अंग्रेज़ी में क्या कहेंगे:") : k === "t-hi" ? L("What does this mean?", "इसका मतलब क्या है?") : L("Which sentence is correct?", "कौन-सा वाक्य सही है?"));
  return (
    <SectionBox id="quiz" icon="✅" title={L("Quick quiz", "छोटा क्विज़")} done={best >= 70} right={best > 0 ? <span className="text-xs text-muted">{L("Best", "सबसे अच्छा")}: {best}%</span> : undefined}>
      <ol className="space-y-4">
        {qs.map((q, n) => {
          const a = answers[q.id];
          return (
            <li key={q.id}>
              <div className="mb-1.5 text-sm font-medium">{n + 1}. {ask(q.kind)} {q.prompt && <span className="font-semibold">“{q.prompt}”</span>}</div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {q.options.map((o, oi) => {
                  const picked = a === oi, right = a !== undefined && oi === q.answer;
                  return (
                    <button key={oi} type="button" disabled={a !== undefined} onClick={() => setAnswers({ ...answers, [q.id]: oi })}
                      className={clsx("rounded-md border px-3 py-2 text-left text-sm", right ? "border-ok bg-ok/10" : picked ? "border-bad bg-bad/10" : "border-border hover:bg-panel-2", a !== undefined && "cursor-default")}>
                      {o} {right && "✓"}{picked && !right && "✗"}
                    </button>
                  );
                })}
              </div>
              {a !== undefined && <div className="mt-1 flex items-center gap-2 text-xs text-muted"><SayEn text={q.say} size="xs" slow={false} /> {q.say}</div>}
            </li>
          );
        })}
      </ol>
      {finished && (
        <div className={clsx("mt-4 rounded-lg border p-3", pct >= 70 ? "border-ok/40 bg-ok/10" : "border-warn/40 bg-warn/10")} role="status">
          <div className="font-semibold">{L("Score", "स्कोर")}: {correct}/{qs.length} ({pct}%)</div>
          <p className="text-sm">{pct >= 70 ? L("Passed! Do the speaking practice too and the lesson is complete.", "पास! बोलने का अभ्यास भी कर लीजिए, फिर पाठ पूरा।") : L("Revise the lesson and try a new quiz.", "पाठ दोहराइए और नया क्विज़ दीजिए।")}</p>
          <Button size="sm" variant="secondary" className="mt-2" onClick={() => { setAnswers({}); setSent(false); setRound(round + 1); }}>🔁 {L("New quiz", "नया क्विज़")}</Button>
        </div>
      )}
    </SectionBox>
  );
}
