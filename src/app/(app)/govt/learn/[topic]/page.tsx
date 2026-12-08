"use client";
import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import clsx from "clsx";
import { Badge, Button, Card, PageHeader, ProgressBar } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { useL } from "@/components/govt/GovtLang";
import { useAskAI } from "@/components/SelectionTools";
import { PRIORITY_STYLE, SubjectDot, useGovt } from "@/components/govt/common";
import { useMyExams } from "@/components/govt/Profile";
import { EXAM, EXAMS, examTopicsMerged as examTopics } from "@/content/govt/exams";
import { BOOK } from "@/content/govt/book";
import { EASY } from "@/content/govt/easy";
import { LESSON_LINKS, type VideoLink } from "@/content/govt/links/lessons";
import { playlistsFor, playlistUrl } from "@/content/govt/links/playlists";
import { LESSON_STEPS } from "@/content/govt/lessons";
import { QUESTIONS_BY_TOPIC } from "@/content/govt/questions";
import { SUBJECT, TOPIC } from "@/content/govt/topics";
import { isGenerated } from "@/lib/govt/aptitude";
import { topicOrder, planExams, withVideos } from "@/lib/govt/plan";
import { MAX_COUNTED_VIDEO, fmtMin, lessonEffort, videoMinutes } from "@/lib/govt/effort";
import { topicMarks } from "@/lib/govt/marks";

/** Paragraphs (blank line) + bullet lines ("• …" or "1. …"). */
function Prose({ text, className }: { text: string; className?: string }) {
  return (
    <div className={clsx("space-y-3", className)}>
      {text.split("\n\n").map((para, i) => {
        const lines = para.split("\n");
        const isItem = (l: string) => /^\s*(•|\d+\.)\s/.test(l);
        return (
          <div key={i} className="space-y-1">
            {lines.map((l, j) =>
              isItem(l) ? (
                <div key={j} className="flex gap-2 pl-1"><span className="shrink-0 text-accent">{/^\s*\d+\./.test(l) ? l.trim().split(" ")[0] : "•"}</span><span>{l.replace(/^\s*(•|\d+\.)\s/, "")}</span></div>
              ) : (
                <p key={j}>{l}</p>
              ),
            )}
          </div>
        );
      })}
    </div>
  );
}

function VideoCard({ v, lang, role }: { v: VideoLink; lang: "hi" | "en"; role?: "main" | "alt" }) {
  const t = useT();
  return (
    <a href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener noreferrer" className="group flex gap-3 rounded-xl border border-border bg-panel p-2.5 transition hover:border-accent/50 hover:shadow-sm">
      <div className="relative h-[68px] w-[120px] shrink-0 overflow-hidden rounded-lg bg-panel-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute inset-0 grid place-items-center"><span className="grid h-7 w-7 place-items-center rounded-full bg-red-600/90 text-[11px] text-white shadow">▶</span></span>
        {v.length && <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1 text-[10px] text-white">{v.length}</span>}
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-wide text-red-600 dark:text-red-400">{lang === "hi" ? t("Video · Hindi", "वीडियो · हिंदी") : t("Video · English", "वीडियो · अंग्रेज़ी")}</div>
        <div className="line-clamp-2 text-[13px] font-medium leading-snug group-hover:text-accent">{v.title}</div>
        <div className="mt-0.5 text-xs text-muted">{v.channel}</div>
        {role === "main" && <div className="mt-1 inline-block rounded bg-ok/15 px-1.5 py-0.5 text-[11px] font-semibold text-ok">✓ {t("Lesson video — counted in your timetable", "Lesson video — आपके timetable में गिना गया")}</div>}
        {role === "alt" && <div className="mt-1 inline-block rounded bg-panel-2 px-1.5 py-0.5 text-[11px] font-semibold text-muted">{t("Same lesson in English — watch it only instead of the Hindi video, not in addition", "यही lesson English में — Hindi video की जगह देखो, साथ में नहीं")}</div>}
        {videoMinutes(v.length) > MAX_COUNTED_VIDEO && <div className="mt-1 inline-block rounded bg-warn/15 px-1.5 py-0.5 text-[11px] font-semibold text-warn">{t("Full lecture — optional: watch only the part on this lesson", "पूरा lecture — वैकल्पिक: सिर्फ़ इस lesson वाला हिस्सा देखें")}</div>}
      </div>
    </a>
  );
}

export default function LearnTopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic: topicId } = use(params);
  const t = useT();
  const L = useL();
  const g = useGovt();
  const { openAsk } = useAskAI();
  const mine = useMyExams();
  const taskId = useSearchParams().get("task");
  const topic = TOPIC[topicId];
  const s = g.data?.settings;
  const order = useMemo(() => (s ? topicOrder(s) : []), [s]);
  const steps = LESSON_STEPS[topicId] ?? [];
  const stepId = (i: number) => `lesson:${topicId}:${i}`;
  const firstOpen = steps.findIndex((_, i) => !g.done.has(stepId(i)));
  const [sel, setSel] = useState<number | null>(null);

  // open the lesson named in the URL hash (#lesson-3); otherwise the first unfinished one
  useEffect(() => {
    const m = /^#lesson-(\d+)$/.exec(window.location.hash);
    if (m && steps.length) setSel(Math.min(Math.max(Number(m[1]) - 1, 0), steps.length - 1));
  }, [steps.length]);
  const cur = sel ?? (g.data ? Math.max(firstOpen, 0) : 0);
  const go = (i: number) => {
    setSel(i);
    history.replaceState(null, "", `#lesson-${i + 1}`);
    document.getElementById("lesson")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!topic) return <p className="text-sm text-muted">{t("Unknown topic.", "अज्ञात टॉपिक।")}</p>;

  const chapter = BOOK[topicId];
  const easy = EASY[topicId]?.[cur];
  const sec = chapter?.sections[cur];
  const links = LESSON_LINKS[topicId]?.[cur];
  const playlists = playlistsFor(topicId, topic.subject);
  const doneSteps = steps.filter((_, i) => g.done.has(stepId(i))).length;
  const curDone = g.done.has(stepId(cur));
  const usedIn = EXAMS.filter((e) => mine.ids.includes(e.id)).map((e) => ({ e, w: examTopics(e.id).find((x) => x.topicId === topicId) })).filter((x) => x.w);
  const bank = isGenerated(topicId) ? t("fresh questions every time", "हर बार नए प्रश्न") : t(`${QUESTIONS_BY_TOPIC[topicId]?.length ?? 0} questions`, `${QUESTIONS_BY_TOPIC[topicId]?.length ?? 0} प्रश्न`);
  const pos = order.findIndex((x) => x.topicId === topicId);
  const next = pos >= 0 ? order[pos + 1] : undefined;
  const prev = pos > 0 ? order[pos - 1] : undefined;
  const examName = s ? planExams(s).map((e) => EXAM[e].short).join(" + ") : "IBPS SO IT";
  const learnedTask = taskId ? g.done.has(taskId) : false;
  /** Ask a doubt: the AI gets the exams, chapter, lesson and the lesson's own text, and answers as an exam teacher. */
  const doubt = () => {
    const planned = s ? planExams(s) : [];
    const weight = usedIn.filter(({ e }) => planned.includes(e.id)).map(({ e }) => topicMarks(e.id, topicId).map((m) => `${e.short}, ${m.stage.split(" (")[0]}: ${m.questions !== null ? `about ${m.questions} questions${m.perQ ? ` × ${m.perQ} marks` : ""}` : `about ${m.marks} marks`}`).join("; ")).filter(Boolean).join(" | ");
    const clip = (x: string | undefined, n: number) => (x ? (x.length > n ? `${x.slice(0, n)}…` : x) : "");
    const context = [
      `I am preparing for: ${examName}.`,
      `Chapter: ${topic.name} (subject: ${SUBJECT[topic.subject].name}).`,
      `Lesson ${cur + 1} of ${steps.length}: ${steps[cur]}.`,
      weight ? `How this chapter is asked: ${weight}.` : "",
      "Lesson text from my course:",
      easy ? `- In simple words: ${clip(easy.simple, 900)}` : "",
      sec ? `- Explanation: ${clip(sec.explain, 2600)}` : "",
      sec?.example ? `- Example: ${clip(sec.example, 500)}` : "",
      easy?.solved ? `- Solved example: ${clip(easy.solved.problem, 300)} → ${clip(easy.solved.answer, 200)}` : "",
      easy ? `- Remember: ${easy.remember}` : "",
    ].filter(Boolean).join(String.fromCharCode(10));
    const full = "Explain this lesson fully for my exam: simple explanation, deep understanding with a worked exam-style example, what is most important for the exam, what I should write in my notebook, and 3 MCQs to check myself.";
    openAsk(`${topic.name} — ${t("Lesson", "Lesson")} ${cur + 1}: ${steps[cur]}`, {
      mode: "exam_doubt",
      topicId,
      threadPrefix: `doubt:${topicId}:${cur}`,
      title: t("Lesson doubt — AI teacher", "Lesson doubt — AI teacher"),
      subtitle: `${topic.name} · ${t("Lesson", "Lesson")} ${cur + 1}/${steps.length}`,
      context,
      autoSend: full,
      suggestions: [
        { icon: "📘", en: "Explain this lesson fully (recommended)", hi: "यह lesson पूरा समझाओ (सुझाया गया)", prompt: full },
        { icon: "🤔", en: "I still don't understand — explain even more simply", hi: "अभी भी समझ नहीं आया — और आसान करके समझाओ", prompt: "I still don't understand. Explain this lesson even more simply, step by step, with a very easy everyday example, then one small solved example." },
        { icon: "🎯", en: "What is most important for the exam?", hi: "Exam के लिए सबसे ज़रूरी क्या है?", prompt: "What exactly is most important from this lesson for my exam? List facts/formulas, the usual question types, how they are asked and the traps." },
        { icon: "📒", en: "What should I write in my notebook?", hi: "Notebook में क्या लिखूँ?", prompt: "Give me the exact notebook lines for this lesson: 5–8 short lines (definitions, formulas, mnemonics, one solved line) that I can copy." },
        { icon: "📝", en: "5 more exam-style MCQs with answers", hi: "5 और exam जैसे MCQs उत्तर के साथ", prompt: "Give me 5 more exam-style MCQs on this lesson, of increasing difficulty, then the answers with a one-line reason each." },
        { icon: "⚠️", en: "Common mistakes and traps", hi: "आम ग़लतियाँ और traps", prompt: "What are the common mistakes students make in this lesson and the traps in exam questions? Show each with a wrong vs right example." },
        { icon: "📊", en: "Explain with a table or diagram", hi: "Table या diagram से समझाओ", prompt: "Explain this lesson with a comparison table or a simple diagram, then walk me through it." },
      ],
    });
  };
  const understood = () => {
    g.toggle(stepId(cur), !curDone);
    if (!curDone && cur < steps.length - 1) go(cur + 1);
  };
  const q = links?.q ?? steps[cur] ?? topic.name;
  const yt = (extra: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${q} ${extra}`)}`;

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="text-xs text-muted"><Link href="/govt" className="hover:underline">{t("Govt exam prep", "सरकारी परीक्षा तैयारी")}</Link> › <Link href="/govt/roadmap" className="hover:underline">{t("Roadmap", "रोडमैप")}</Link> › {SUBJECT[topic.subject].name}</div>
      <PageHeader title={topic.name} subtitle={<span className="flex flex-wrap items-center gap-1.5"><SubjectDot id={topic.subject} />{SUBJECT[topic.subject].name} · {SUBJECT[topic.subject].hi}{pos >= 0 && <Badge tone="info">{t(`Chapter ${pos + 1} of ${order.length} in your plan`, `आपके प्लान का अध्याय ${pos + 1}/${order.length}`)}</Badge>}</span>} />

      <div className="flex flex-wrap gap-2">
        {usedIn.map(({ e, w }) => (
          <span key={e.id} className={clsx("rounded-md px-2 py-1 text-xs ring-1", PRIORITY_STYLE[w!.priority])}>
            {e.short}: ≈ {e.unit === "marks" ? `${w!.weight} ${t("marks", "अंक")}` : `${w!.weight} ${t("questions", "प्रश्न")} (${topicMarks(e.id, topicId).reduce((a, m) => a + m.marks, 0)} ${t("marks", "अंक")})`} · {w!.priority === "high" ? t("high chance", "ज़्यादा संभावना") : w!.priority === "medium" ? t("medium", "मध्यम") : t("low", "कम")}
          </span>
        ))}
      </div>

      {chapter && (
        <div className="grid gap-4 @3xl:grid-cols-[1fr_340px]">
          <Card title={t("Why this chapter matters", "यह अध्याय क्यों ज़रूरी है")}>
            <p className="text-[15px] leading-7">{chapter.intro}</p>
            <div className="mt-3 grid gap-1.5">
              {chapter.uses.map((u, i) => <div key={i} className="flex gap-2 rounded-lg bg-ok/5 px-3 py-2 text-[14px] ring-1 ring-ok/15"><span>🏦</span>{u}</div>)}
            </div>
          </Card>
          {playlists.length > 0 && (
            <Card title={t("Full video course (free)", "पूरा वीडियो कोर्स (मुफ़्त)")} listen={false}>
              <p className="mb-2 text-xs text-muted">{t("Complete playlists from trusted teachers. Each lesson below also has its own video.", "भरोसेमंद शिक्षकों की पूरी प्लेलिस्ट। हर पाठ का अपना वीडियो भी नीचे है।")}</p>
              <div className="space-y-2">
                {playlists.map((p) => (
                  <a key={p.id} href={playlistUrl(p.id)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg border border-border px-3 py-2 hover:border-accent/50">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-red-600 text-xs text-white">▶</span>
                    <span className="min-w-0"><span className="block truncate text-[13px] font-medium">{p.title}</span><span className="text-xs text-muted">{p.channel} · {p.lang === "hi" ? "हिंदी" : "English"}</span></span>
                  </a>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      <div className="grid gap-5 @3xl:grid-cols-[260px_1fr]">
        <aside className="@3xl:sticky @3xl:top-4 @3xl:self-start">
          <div className="rounded-2xl border border-border bg-panel p-3">
            <div className="mb-2 flex items-center justify-between px-1"><span className="text-sm font-semibold">{t("Lessons", "पाठ")}</span><span className="text-xs tabular-nums text-muted">{doneSteps}/{steps.length}</span></div>
            <ProgressBar value={steps.length ? (doneSteps / steps.length) * 100 : 0} tone="ok" />
            <ol className="mt-3 space-y-0.5">
              {steps.map((st, i) => (
                <li key={i}>
                  <button onClick={() => go(i)} className={clsx("flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] leading-snug transition", i === cur ? "bg-accent/10 font-medium text-accent" : "hover:bg-panel-2")}>
                    <span className={clsx("mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px]", g.done.has(stepId(i)) ? "bg-ok text-white" : i === cur ? "bg-accent text-accent-fg" : "ring-1 ring-border")}>{g.done.has(stepId(i)) ? "✓" : i + 1}</span>
                    <span>{st}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <section id="lesson" className="min-w-0 scroll-mt-4 space-y-4">
          <div className="rounded-2xl border border-border bg-panel p-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted">{t(`Lesson ${cur + 1} of ${steps.length}`, `पाठ ${cur + 1}/${steps.length}`)}{curDone && <span className="ml-2 text-ok">✓ {t("understood", "समझ गया")}</span>}</div>
            <h2 className="mt-1 text-xl font-semibold leading-snug">{steps[cur]}</h2>
            {(() => {
              const wv = withVideos(g.data?.settings ?? { pace: 1 });
              const ef = lessonEffort(topicId, cur, wv);
              return (
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12.5px]">
                  <span className="rounded-full bg-accent/10 px-2 py-0.5 font-semibold text-accent">⏱ {t(`About ${fmtMin(ef.total)}`, `लगभग ${fmtMin(ef.total)}`)}</span>
                  <span className="text-muted">{ef.video ? t(`read & understand ${ef.understand} · solve ${ef.solve} · video ${ef.video} · notebook ${ef.notes} min`, `पढ़ना-समझना ${ef.understand} · हल करना ${ef.solve} · video ${ef.video} · notebook ${ef.notes} min`) : t(`read & understand ${ef.understand} · solve ${ef.solve} · notebook ${ef.notes} min`, `पढ़ना-समझना ${ef.understand} · हल करना ${ef.solve} · notebook ${ef.notes} min`)}</span>
                  {ef.longVideo > 0 && <span className="text-muted">· {t(`the ${fmtMin(ef.longVideo)} lecture below is optional`, `नीचे का ${fmtMin(ef.longVideo)} lecture वैकल्पिक है`)}</span>}
                </div>
              );
            })()}
          </div>

          {easy && (
            <div className="rounded-2xl border-2 border-amber-300/70 bg-amber-50 p-5 dark:border-amber-500/40 dark:bg-amber-500/10">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300"><span className="text-lg">💡</span>{t("In simple words", "आसान शब्दों में")}</div>
              <Prose text={L(easy.simple)}className="text-[15.5px] leading-7" />
            </div>
          )}

          {sec && (
            <div className="rounded-2xl border border-border bg-panel p-5">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><span className="text-lg">📖</span>{t("Full explanation", "पूरी व्याख्या")}</div>
              <Prose text={sec.explain} className="text-[15px] leading-7" />
              {sec.example && (
                <div className="mt-4 rounded-xl border-l-4 border-sky-500 bg-sky-500/5 p-3">
                  <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-300">{t("Example", "उदाहरण")}</div>
                  <p className="whitespace-pre-line text-[14.5px] leading-7">{sec.example}</p>
                </div>
              )}
              {sec.use && (
                <div className="mt-3 rounded-xl border-l-4 border-emerald-500 bg-emerald-500/5 p-3 text-[14px] leading-6">
                  <span className="font-semibold text-emerald-700 dark:text-emerald-300">🏦 {t("Real-world use", "असल उपयोग")}: </span>{sec.use}
                </div>
              )}
            </div>
          )}

          {easy?.solved && (
            <div className="rounded-2xl border border-border bg-panel p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><span className="text-lg">✍️</span>{t("Solved example — step by step", "हल किया गया उदाहरण — चरण दर चरण")}</div>
              <div className="whitespace-pre-line rounded-xl bg-panel-2 p-3 text-[14.5px] font-medium leading-7"><span className="mr-1 text-accent">Q.</span>{easy.solved.problem}</div>
              <ol className="mt-3 space-y-2">
                {easy.solved.steps.map((st, i) => (
                  <li key={i} className="flex gap-3 text-[14.5px] leading-7">
                    <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent/10 text-xs font-semibold text-accent">{i + 1}</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-3 rounded-xl bg-ok/10 p-3 text-[14.5px] font-semibold leading-7 text-ok ring-1 ring-ok/30">✅ {t("Answer", "उत्तर")}: {easy.solved.answer}</div>
            </div>
          )}

          {easy && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className={clsx("rounded-2xl border border-violet-300/60 bg-violet-50 p-4 dark:border-violet-500/30 dark:bg-violet-500/10", !easy.traps?.length && "md:col-span-2")}>
                <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-violet-800 dark:text-violet-300"><span>🧠</span>{t("Remember", "याद रखें")}</div>
                <p className="text-[14.5px] leading-7">{L(easy.remember)}</p>
              </div>
              {easy.traps && easy.traps.length > 0 && (
                <div className="rounded-2xl border border-rose-300/60 bg-rose-50 p-4 dark:border-rose-500/30 dark:bg-rose-500/10">
                  <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-rose-800 dark:text-rose-300"><span>⚠️</span>{t("Exam traps", "परीक्षा में ग़लतियाँ")}</div>
                  <ul className="space-y-1 text-[14px] leading-6">{easy.traps.map((x, i) => <li key={i} className="flex gap-2"><span className="text-rose-500">✗</span><span>{x}</span></li>)}</ul>
                </div>
              )}
            </div>
          )}

          <div className="rounded-2xl border border-border bg-panel p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><span className="text-lg">🔗</span>{t("Learn more from the internet", "इंटरनेट से और सीखें")}</div>
            <div className="grid gap-3 md:grid-cols-2">
              {links?.hi && <VideoCard v={links.hi} lang="hi" role="main" />}
              {links?.en && <VideoCard v={links.en} lang="en" role={links.hi ? "alt" : "main"} />}
              {links?.article && (
                <a href={links.article.url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 rounded-xl border border-border bg-panel p-3 transition hover:border-accent/50 hover:shadow-sm md:col-span-2">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-emerald-600 text-lg text-white">📄</span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">{t("Article with examples", "उदाहरण सहित लेख")} · {links.article.site}</span>
                    <span className="block truncate text-[14px] font-medium group-hover:text-accent">{links.article.title}</span>
                    <span className="block truncate text-xs text-muted">{links.article.url.replace(/^https?:\/\/(www\.)?/, "")}</span>
                  </span>
                </a>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              <span>{t("More videos:", "और वीडियो:")}</span>
              <a className="text-accent hover:underline" href={yt("in hindi")} target="_blank" rel="noopener noreferrer">{t("search in Hindi", "हिंदी में खोजें")} ↗</a>
              <a className="text-accent hover:underline" href={yt("lecture")} target="_blank" rel="noopener noreferrer">{t("search in English", "अंग्रेज़ी में खोजें")} ↗</a>
            </div>
          </div>

          <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-panel/95 p-3 shadow-lg backdrop-blur">
            <Button variant="secondary" disabled={cur === 0} onClick={() => go(cur - 1)}>← {t("Previous", "पिछला")}</Button>
            <button onClick={understood} className={clsx("rounded-md px-4 py-2 text-sm font-medium ring-1", curDone ? "ring-border hover:bg-panel-2" : "bg-ok text-white ring-ok hover:opacity-90")}>{curDone ? t("✓ Understood (undo)", "✓ समझ गया (वापस लें)") : cur < steps.length - 1 ? t("I understood → next lesson", "समझ गया → अगला पाठ") : t("I understood this ✓", "यह समझ गया ✓")}</button>
            <button onClick={doubt} className="rounded-md bg-violet-500/10 px-3 py-2 text-sm font-medium text-violet-700 ring-1 ring-violet-400/40 hover:bg-violet-500/15 dark:text-violet-300">👩‍🏫 {t("Ask a doubt", "संदेह पूछें")}</button>
            <span className="flex-1" />
            {cur < steps.length - 1 && <Button variant="secondary" onClick={() => go(cur + 1)}>{t("Next", "अगला")} →</Button>}
          </div>
        </section>
      </div>

      <Card title={t("Chapter summary — revise this before the exam", "अध्याय सारांश — परीक्षा से पहले दोहराएँ")}>
        <ul className="space-y-2">{topic.notes.map((n, i) => <li key={i} className="flex gap-2 text-[14.5px] leading-relaxed"><span className="mt-0.5 text-accent">★</span><span>{L(n)}</span></li>)}</ul>
      </Card>

      <Card title={t("Test yourself", "अपनी जाँच करें")} listen={false}>
        <div className="flex flex-wrap gap-2">
          <Link href={`/govt/test?topic=${topicId}`} className="inline-flex h-9 items-center rounded-md bg-accent px-3.5 text-sm font-medium text-accent-fg hover:opacity-90">✍️ {t("Practice quiz", "अभ्यास क्विज़")} ({bank})</Link>
          <Link href={`/govt/notebook?topic=${topicId}`} className="inline-flex h-9 items-center rounded-md px-3.5 text-sm font-medium ring-1 ring-border hover:bg-panel-2">📒 {t("Notebook summary", "नोटबुक सारांश")}</Link>
          {taskId && <Button variant={learnedTask ? "secondary" : "primary"} onClick={() => g.toggle(taskId, !learnedTask)}>{learnedTask ? t("✓ Today's chapter done", "✓ आज का अध्याय पूरा") : t("Mark today's chapter done", "आज का अध्याय पूरा करें")}</Button>}
        </div>
        <p className="mt-2 text-xs text-muted">{t("Score below 60%? Re-read the lessons you found hard, watch the videos, and take the quiz again tomorrow.", "60% से कम? कठिन पाठ फिर पढ़ें, वीडियो देखें और कल दोबारा क्विज़ दें।")}</p>
        <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
          {prev ? <Link href={`/govt/learn/${prev.topicId}`} className="text-accent hover:underline">← {TOPIC[prev.topicId]!.name}</Link> : <span />}
          {next && <Link href={`/govt/learn/${next.topicId}`} className="text-accent hover:underline">{t("Next chapter", "अगला अध्याय")}: {TOPIC[next.topicId]!.name} →</Link>}
        </div>
      </Card>
    </div>
  );
}
