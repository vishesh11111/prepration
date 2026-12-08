"use client";
import Link from "next/link";
import clsx from "clsx";
import { useApi } from "@/lib/client";
import { EN_COURSE, EN_LEVELS, enLessonsOf } from "@/content/englishCourse";
import type { CourseProgress } from "@/app/api/english-course/route";
import { ProgressBar } from "@/components/ui";
import { ImportantNote, ListenButton } from "@/components/Speak";
import { SayEn, useCourseLang } from "@/components/CourseSay";

/** Hindi → English course overview: Level 1 (basic) → Level 5 (fluent). */
export default function EnglishCoursePage() {
  const [lang, setLang] = useCourseLang();
  const L = (en: string, hi: string) => (lang === "hi" ? hi : en);
  const { data: progress } = useApi<CourseProgress>("/api/english-course");
  const p = progress ?? {};
  const done = EN_COURSE.filter((l) => p[l.id]?.completed).length;
  const next = EN_COURSE.find((l) => !p[l.id]?.completed) ?? EN_COURSE[0]!;
  const started = Object.keys(p).length > 0;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-panel p-5 sm:p-6">
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold uppercase tracking-wide text-accent">🗣 {L("Hindi → English course", "हिंदी से अंग्रेज़ी कोर्स")}</div>
            <h1 className="mt-1 text-2xl font-semibold">{L("English from basic to fluent", "अंग्रेज़ी — बेसिक से धाराप्रवाह (fluent) तक")}</h1>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              {L("40 step-by-step lessons explained in simple Hindi: deep points, the mistakes Indian speakers make (and how to fix them), every word with its Hindi meaning and pronunciation, male/female voice, speaking practice with a score, and quizzes. Goal: speak and understand English fluently at work.",
                "आसान हिंदी में समझाए गए 40 क़दम-दर-क़दम पाठ: गहरी बातें, भारतीयों की आम ग़लतियाँ (और उनका सुधार), हर शब्द का हिंदी अर्थ और उच्चारण, पुरुष/महिला आवाज़, स्कोर के साथ बोलने का अभ्यास और क्विज़। लक्ष्य: ऑफ़िस में धाराप्रवाह अंग्रेज़ी बोलना और समझना।")}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1 self-start rounded-lg border border-border p-0.5 text-xs" role="group" aria-label="Explanation language">
            {(["hi", "en"] as const).map((x) => (
              <button key={x} type="button" onClick={() => setLang(x)} aria-pressed={lang === x} className={clsx("rounded-md px-2.5 py-1 font-medium", lang === x ? "bg-accent text-accent-fg" : "hover:bg-panel-2")}>{x === "hi" ? "हिंदी में समझाएँ" : "Explain in English"}</button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid gap-3 @3xl:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center">
          <div>
            <div className="mb-1 flex justify-between text-xs text-muted"><span>{L("Lessons completed", "पूरे हुए पाठ")}</span><span>{done} / {EN_COURSE.length}</span></div>
            <ProgressBar value={(done / EN_COURSE.length) * 100} tone="ok" />
          </div>
          <Link href="/english/course/plan" className="inline-flex items-center justify-center gap-2 rounded-lg border border-accent/40 bg-accent/10 px-4 py-2.5 text-sm font-semibold text-accent hover:bg-accent/20">📅 {L("My study plan", "मेरा स्टडी प्लान")}</Link>
          <Link href={`/english/course/${next.id}`} className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-fg hover:opacity-90">
            {started ? L("Continue", "आगे पढ़ें") : L("Start lesson 1", "पहला पाठ शुरू करें")} → <span className="font-normal opacity-90">{lang === "hi" ? next.title.hi : next.title.en}</span>
          </Link>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 @3xl:grid-cols-4">
        {[
          ["📖", L("Understand", "समझिए"), L("Simple Hindi explanation, deep points and one rule in a yellow box.", "आसान हिंदी में समझ, गहरी बातें और पीले बॉक्स में एक नियम।")],
          ["⚠️", L("Fix mistakes", "ग़लतियाँ सुधारिए"), L("The exact mistakes Hindi speakers make — wrong vs right.", "हिंदी बोलने वालों की असली ग़लतियाँ — ग़लत बनाम सही।")],
          ["🎙", L("Speak", "बोलिए"), L("Say it into the mic and get a score; shadow every sentence.", "माइक में बोलिए, स्कोर पाइए; हर वाक्य shadow कीजिए।")],
          ["🤖", L("Talk with AI", "AI से बात"), L("Practise each lesson in a real conversation with the AI partner.", "हर पाठ का अभ्यास AI पार्टनर के साथ असली बातचीत में।")],
        ].map(([icon, h, d]) => (
          <div key={h} className="rounded-xl border border-border bg-panel p-4">
            <div className="text-xl" aria-hidden>{icon}</div>
            <div className="mt-1 text-sm font-semibold">{h}</div>
            <p className="mt-1 text-xs text-muted">{d}</p>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-panel-2 p-3 text-sm">
        <span>{L("Try it:", "आज़माइए:")}</span>
        <strong className="text-base">Very well, thank you!</strong>
        <SayEn text="Very well, thank you!" />
        <span className="text-xs text-muted">{L("Choose a male/female voice and speed with the controls in the header.", "पुरुष/महिला आवाज़ और रफ़्तार ऊपर header से चुनें।")}</span>
      </div>

      {EN_LEVELS.map((lv) => {
        const list = enLessonsOf(lv.level);
        const lvDone = list.filter((l) => p[l.id]?.completed).length;
        return (
          <section key={lv.level} aria-labelledby={`lv-${lv.level}`}>
            <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 id={`lv-${lv.level}`} className="text-lg font-semibold">{lang === "hi" ? lv.title.hi : lv.title.en} <span className="text-sm font-normal text-muted">(≈ CEFR {lv.cefr})</span></h2>
                <p className="text-sm text-muted">{lang === "hi" ? lv.about.hi : lv.about.en} <span className="whitespace-nowrap">· {L("typical practice time", "आम अभ्यास समय")} {lv.hours}</span></p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted">{lvDone}/{list.length}</span>
                <ListenButton size="xs" text={`${lv.title.hi}. ${lv.about.hi}`} />
              </div>
            </div>
            <ol className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((l) => {
                const n = EN_COURSE.indexOf(l) + 1;
                const st = p[l.id];
                return (
                  <li key={l.id}>
                    <Link href={`/english/course/${l.id}`} className={clsx("flex h-full gap-3 rounded-xl border bg-panel p-3 transition hover:border-accent hover:shadow-sm", st?.completed ? "border-ok/40" : st ? "border-accent/40" : "border-border", l.id === next.id && "ring-2 ring-accent/30")}>
                      <span className={clsx("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold", st?.completed ? "bg-ok text-white" : "bg-panel-2")}>{st?.completed ? "✓" : n}</span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{lang === "hi" ? l.title.hi : l.title.en}</span>
                        {lang === "hi" && <span className="block text-xs italic text-muted">{l.title.en}</span>}
                        <span className="mt-1 block text-[11px] text-muted">
                          {l.words.length} {L("words", "शब्द")} · {l.mistakes.length} {L("mistakes fixed", "ग़लतियाँ")}
                          {st && !st.completed && <> · <span className="text-accent">{L("in progress", "चल रहा")}</span></>}
                          {st?.best ? <> · {L("quiz", "क्विज़")} {st.best}%</> : null}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}

      <section className="rounded-xl border border-border bg-panel p-4 text-sm">
        <h2 className="font-semibold">{L("More practice", "और अभ्यास")}</h2>
        <p className="mt-1 text-muted">{L("Daily 20-minute speaking drills, professional introduction and free conversation are in the English Trainer.", "रोज़ 20 मिनट के speaking drills, पेशेवर परिचय और खुली बातचीत English Trainer में हैं।")} <Link href="/english" className="text-accent underline">English Trainer →</Link></p>
      </section>

      <ImportantNote title={L("Honest note", "ईमानदार बात")}>
        <p className="text-sm">{L(
          "This course is practice material. It does not certify a level — official exams (IELTS, TOEFL, Cambridge, PTE) do, if an employer needs one. Fluency comes from daily speaking; the hours shown are typical ranges, not promises.",
          "यह कोर्स अभ्यास के लिए है। यह कोई स्तर प्रमाणित नहीं करता — अगर कंपनी माँगे तो आधिकारिक परीक्षा (IELTS, TOEFL, Cambridge, PTE) करती है। Fluency रोज़ बोलने से आती है; दिखाए गए घंटे औसत अंदाज़े हैं, वादा नहीं।")}</p>
      </ImportantNote>
    </div>
  );
}
