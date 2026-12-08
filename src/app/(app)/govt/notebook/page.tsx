"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import clsx from "clsx";
import { api } from "@/lib/client";
import { Card, ErrorText, Loading, PageHeader, ProgressBar } from "@/components/ui";
import { useT } from "@/components/Prefs";
import { useL } from "@/components/govt/GovtLang";
import { PRIORITY_STYLE, SubjectDot, useGovt } from "@/components/govt/common";
import { useMyExams } from "@/components/govt/Profile";
import { EXAM, type ExamId } from "@/content/govt/exams";
import { QKIND_LABEL } from "@/content/govt/packs/types";
import { notebookMarkdown, notebookTickId, syllabusSections, topicNotebook, type SyllabusTopic } from "@/lib/govt/notebook";

const PRIO_LABEL = { high: "High chance", medium: "Medium", low: "Low" } as const;
type Filter = "all" | "high" | "todo";

function SelfTest({ topicId }: { topicId: string }) {
  const t = useT();
  const nb = topicNotebook(topicId)!;
  const [shown, setShown] = useState<Record<string, boolean>>({});
  if (!nb.selfTest.length) return null;
  return (
    <ol className="space-y-3">
      {nb.selfTest.map((q, i) => {
        const [head, ...rest] = q.q.split("\n");
        return (
          <li key={q.id} className="rounded-xl border border-black/10 bg-white/70 p-3 dark:border-white/10 dark:bg-white/5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted"><span className="font-semibold">Q{i + 1}</span>{q.kind && q.kind !== "mcq" && <span className="rounded bg-accent/10 px-1.5 py-0.5 text-accent">{QKIND_LABEL[q.kind]}</span>}</div>
            <p className="mt-1 text-[14.5px] font-medium leading-6">{head}</p>
            {rest.length > 0 && <div className={clsx("mt-1 whitespace-pre-line rounded-lg bg-black/5 p-2 text-[13.5px] leading-6 dark:bg-white/5", q.kind === "output" && "font-mono")}>{rest.join("\n")}</div>}
            <ol className="mt-2 grid gap-1 text-[13.5px] sm:grid-cols-2">{q.options.map((o, k) => <li key={k} className={clsx("rounded-md px-2 py-1", shown[q.id] && k === q.answer ? "bg-ok/15 font-semibold text-ok" : "bg-black/[0.03] dark:bg-white/5")}>{"ABCD"[k]}. {o}</li>)}</ol>
            {shown[q.id]
              ? <p className="mt-2 text-[13px] leading-6"><b className="text-ok">{t("Answer", "उत्तर")}: {"ABCD"[q.answer]}.</b> {q.explain}</p>
              : <button onClick={() => setShown({ ...shown, [q.id]: true })} className="print-hide mt-2 text-sm font-medium text-accent hover:underline">{t("Show answer", "उत्तर दिखाएँ")}</button>}
          </li>
        );
      })}
    </ol>
  );
}

function NotebookPage({ topic, written, onToggle }: { topic: SyllabusTopic; written: boolean; onToggle: () => void }) {
  const t = useT();
  const L = useL();
  const nb = useMemo(() => {
    const raw = topicNotebook(topic.topicId)!;
    return { ...raw, important: raw.important.map(L), lessons: raw.lessons.map((l) => ({ ...l, remember: l.remember && L(l.remember) })) };
  }, [topic.topicId, L]);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved">("idle");
  const [err, setErr] = useState<unknown>();
  useEffect(() => { setSaving("idle"); setErr(undefined); }, [topic.topicId]);
  const save = async () => {
    setSaving("saving"); setErr(undefined);
    try {
      await api("/api/resources/notes", { body: { title: `📒 ${nb.name}`, body: notebookMarkdown(nb, topic.weights), tags: ["notebook", "govt-exam", topic.subject], topicId: topic.topicId, pinned: false, bookmark: false, url: "" } });
      setSaving("saved");
    } catch (e) { setErr(e); setSaving("idle"); }
  };
  const print = () => {
    document.body.classList.add("print-notebook");
    const done = () => { document.body.classList.remove("print-notebook"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    window.print();
  };

  return (
    <article className="print-area notebook-paper overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/10 dark:ring-white/10">
      {/* header */}
      <div className="border-b border-black/10 py-4 pl-16 pr-5 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <SubjectDot id={topic.subject} />
          <span className="text-muted">{t("Topic notebook", "टॉपिक नोटबुक")}</span>
          <span className={clsx("rounded-md px-1.5 py-0.5 ring-1", PRIORITY_STYLE[topic.priority])}>{PRIO_LABEL[topic.priority]}</span>
          {written && <span className="rounded-md bg-ok/15 px-1.5 py-0.5 font-medium text-ok">✓ {t("written in my notebook", "मेरी नोटबुक में लिखा")}</span>}
        </div>
        <h2 className="mt-1 text-2xl font-bold leading-tight">{nb.name}</h2>
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
          {topic.weights.map((w) => <span key={w.stage} className="rounded-full bg-black/5 px-2 py-0.5 dark:bg-white/10">{w.stage}: <b>≈ {w.weight}</b> {t("Q", "प्रश्न")}</span>)}
        </div>
      </div>

      <div className="space-y-7 py-5 pl-16 pr-5">
        {/* 1. important */}
        <section>
          <h3 className="mb-2 flex items-center gap-2 text-[17px] font-bold text-amber-700 dark:text-amber-300">⭐ {t("Most important — learn these first", "सबसे ज़रूरी — पहले ये सीखें")}</h3>
          <ol className="space-y-2">
            {nb.important.map((x, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-7">
                <span className={clsx("mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold", i < 3 ? "bg-amber-400 text-amber-950" : "bg-black/10 dark:bg-white/10")}>{i + 1}</span>
                <span>{x}{i < 3 && <span className="ml-1.5 rounded bg-amber-400/25 px-1 text-[11px] font-semibold text-amber-800 dark:text-amber-200">{t("most asked", "सबसे ज़्यादा पूछा")}</span>}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* 2. notebook */}
        <section>
          <h3 className="mb-1 flex items-center gap-2 text-[17px] font-bold text-sky-700 dark:text-sky-300">📒 {t("Write this in your notebook", "यह अपनी नोटबुक में लिखें")}</h3>
          <p className="print-hide mb-3 text-xs text-muted">{t("One page per topic. Heading = lesson name; underneath, the key line in your own handwriting; box the formulas; copy the solved example's answer.", "हर टॉपिक का एक पेज। शीर्षक = पाठ का नाम; नीचे मुख्य पंक्ति अपने हाथ से; फ़ॉर्मूले बॉक्स में; हल उदाहरण का उत्तर।")}</p>
          <div className="space-y-4">
            {nb.lessons.map((l) => (
              <div key={l.n}>
                <div className="text-[14.5px] font-bold leading-8"><span className="text-muted">{l.n}.</span> {l.title}</div>
                {l.remember && <p className="border-l-4 border-sky-500/60 pl-3 text-[15px] leading-8">✎ {l.remember}</p>}
                {l.example && (
                  <p className="pl-3 text-[13.5px] leading-7 text-fg/80">
                    <span className="font-semibold">{t("Example", "उदाहरण")}:</span> {l.example.problem.split("\n")[0]} <span className="font-semibold text-ok">→ {l.example.answer}</span>
                  </p>
                )}
              </div>
            ))}
          </div>
          {nb.formulas.length > 0 && (
            <div className="mt-4 rounded-xl border-2 border-dashed border-violet-500/50 p-3">
              <div className="mb-1 text-sm font-bold text-violet-700 dark:text-violet-300">🧮 {t("Formulas — draw a box around these", "फ़ॉर्मूले — इनके चारों ओर बॉक्स बनाएँ")}</div>
              <ul className="space-y-1 text-[14.5px] leading-7">{nb.formulas.map((f, i) => <li key={i}>▢ {f}</li>)}</ul>
            </div>
          )}
        </section>

        {/* 3. traps */}
        {nb.traps.length > 0 && (
          <section>
            <h3 className="mb-2 flex items-center gap-2 text-[17px] font-bold text-rose-700 dark:text-rose-300">⚠️ {t("Exam traps — write these in red", "परीक्षा के जाल — इन्हें लाल पेन से लिखें")}</h3>
            <ul className="space-y-1.5">{nb.traps.map((x, i) => <li key={i} className="flex gap-2 text-[14.5px] leading-7"><span className="font-bold text-rose-600">✗</span><span>{x}</span></li>)}</ul>
          </section>
        )}

        {/* 4. self-test */}
        <section>
          <h3 className="mb-2 flex items-center gap-2 text-[17px] font-bold text-emerald-700 dark:text-emerald-300">🧪 {t("Test yourself (exam style)", "खुद को जाँचें (परीक्षा जैसे)")}</h3>
          <SelfTest topicId={topic.topicId} />
        </section>

        {/* actions */}
        <div className="print-hide flex flex-wrap gap-2 border-t border-black/10 pt-4 dark:border-white/10">
          <button onClick={onToggle} className={clsx("rounded-md px-3 py-2 text-sm font-medium ring-1", written ? "ring-border hover:bg-black/5" : "bg-ok text-white ring-ok hover:opacity-90")}>{written ? t("✓ Written (undo)", "✓ लिखा (वापस लें)") : t("I wrote this in my notebook ✓", "मैंने नोटबुक में लिख लिया ✓")}</button>
          <button onClick={save} disabled={saving !== "idle"} className="rounded-md px-3 py-2 text-sm font-medium ring-1 ring-border hover:bg-black/5 disabled:opacity-60">{saving === "saved" ? t("✓ Saved to My notes", "✓ मेरे नोट्स में सेव") : saving === "saving" ? t("Saving…", "सेव हो रहा है…") : t("💾 Save to My notes", "💾 मेरे नोट्स में सेव करें")}</button>
          <button onClick={print} className="rounded-md px-3 py-2 text-sm font-medium ring-1 ring-border hover:bg-black/5">🖨 {t("Print / save as PDF", "प्रिंट / PDF")}</button>
          <span className="flex-1" />
          <Link href={`/govt/learn/${topic.topicId}`} className="rounded-md px-3 py-2 text-sm font-medium text-accent hover:underline">{t("Read full chapter", "पूरा अध्याय पढ़ें")} →</Link>
          <Link href={`/govt/test?topic=${topic.topicId}`} className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-fg hover:opacity-90">✍️ {t("Practice test", "अभ्यास टेस्ट")}</Link>
        </div>
        <ErrorText error={err} />
        {saving === "saved" && <p className="print-hide text-xs text-muted">{t("Find it under Notes & bookmarks (tag: notebook).", "नोट्स और बुकमार्क में मिलेगा (टैग: notebook)।")} <Link href="/notes" className="text-accent hover:underline">{t("Open notes", "नोट्स खोलें")} →</Link></p>}
      </div>
    </article>
  );
}

export default function NotebookGuidePage() {
  const t = useT();
  const g = useGovt();
  const mine = useMyExams();
  const target = g.data?.settings?.exam;
  const [exam, setExam] = useState<ExamId | null>(null);
  const ex: ExamId = exam ?? (target && mine.ids.includes(target) ? target : mine.ids[0] ?? "ibps-so-it");
  const sections = useMemo(() => syllabusSections(ex), [ex]);
  const [secKey, setSecKey] = useState<string | null>(null);
  const section = sections.find((s) => s.key === secKey) ?? sections[0]!;
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const linked = useSearchParams().get("topic");
  const [sel, setSel] = useState<string | null>(linked);
  // opened from a chapter (?topic=…): show the section that contains it
  useEffect(() => {
    if (!linked) return;
    const s = sections.find((x) => x.groups.some((gr) => gr.topics.some((tp) => tp.topicId === linked)));
    if (s) setSecKey(s.key);
  }, [linked, sections]);

  const allTopics = sections.flatMap((s) => s.groups.flatMap((gr) => gr.topics));
  const written = (id: string) => g.done.has(notebookTickId(id));
  const writtenCount = new Set(allTopics.filter((x) => written(x.topicId)).map((x) => x.topicId)).size;
  const uniqueCount = new Set(allTopics.map((x) => x.topicId)).size;
  const visible = (x: SyllabusTopic) => (filter === "all" || (filter === "high" ? x.priority === "high" : !written(x.topicId))) && (!q || x.name.toLowerCase().includes(q.toLowerCase()));
  const sectionTopics = section.groups.flatMap((gr) => gr.topics);
  const current = sectionTopics.find((x) => x.topicId === sel) ?? sectionTopics.find(visible) ?? sectionTopics[0];

  if (!g.data) return g.error ? <ErrorText error={g.error} /> : <Loading />;
  const e = EXAM[ex];

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <PageHeader title={t("Exam guide & notebook", "परीक्षा गाइड और नोटबुक")} subtitle={t("The full syllabus arranged exactly like the exam. Open any topic to see what is asked most, what to write in your notebook, the traps, and a quick self-test.", "पूरा सिलेबस परीक्षा के क्रम में। किसी भी टॉपिक को खोलें — सबसे ज़्यादा पूछा जाने वाला, नोटबुक में क्या लिखें, जाल और खुद की जाँच।")} />

      {/* exam tabs */}
      <div className="flex flex-wrap gap-2">
        {mine.exams.map((x) => (
          <button key={x.id} onClick={() => { setExam(x.id); setSecKey(null); setSel(null); }} className={clsx("rounded-xl border-2 px-4 py-2 text-sm font-semibold transition", ex === x.id ? "border-accent bg-accent/10 text-accent" : "border-border bg-panel hover:border-accent/40")}>{x.short}{target === x.id && <span className="ml-1.5 text-[10px] font-normal text-muted">({t("your target", "आपका लक्ष्य")})</span>}</button>
        ))}
      </div>

      {/* exam overview */}
      <div className="grid gap-4 @3xl:grid-cols-[1fr_340px]">
        <Card title={t(`${e.short} — exam pattern`, `${e.short} — परीक्षा पैटर्न`)} listen={false}>
          <div className="grid gap-3 md:grid-cols-2">
            {e.stages.filter((s) => s.sections.length).map((st) => (
              <div key={st.name} className="rounded-xl bg-panel-2 p-3">
                <div className="mb-1.5 text-sm font-semibold">{st.name}{st.minutes ? <span className="font-normal text-muted"> · {st.minutes} {t("min", "मिनट")}</span> : null}</div>
                <table className="w-full text-[13px]">
                  <tbody>{st.sections.map((s) => <tr key={s.name} className="border-t border-border/60"><td className="py-1 pr-2">{s.name}</td><td className="whitespace-nowrap py-1 text-right tabular-nums">{s.questions} Q</td><td className="whitespace-nowrap py-1 pl-2 text-right tabular-nums text-muted">{s.marks} {t("marks", "अंक")}</td></tr>)}</tbody>
                </table>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">{e.negative ? t(`Negative marking: −${Math.round(e.negative * 100) / 100} of the question's marks per wrong answer.`, `नेगेटिव मार्किंग: ग़लत उत्तर पर प्रश्न के अंकों का −${Math.round(e.negative * 100) / 100}।`) : t("No negative marking — answer every question.", "कोई नेगेटिव मार्किंग नहीं — हर प्रश्न का उत्तर दें।")}</p>
        </Card>
        <Card title={t("My notebook progress", "मेरी नोटबुक प्रगति")} listen={false}>
          <div className="text-3xl font-bold tabular-nums">{writtenCount}<span className="text-base font-normal text-muted"> / {uniqueCount} {t("topics", "टॉपिक")}</span></div>
          <ProgressBar value={(writtenCount / Math.max(1, uniqueCount)) * 100} tone="ok" />
          <ol className="mt-3 space-y-1 text-[13px] leading-5 text-muted">
            <li>1. {t("One page per topic, high-chance topics first.", "हर टॉपिक का एक पेज, ज़्यादा संभावना वाले पहले।")}</li>
            <li>2. {t("⭐ points → copy as a numbered list.", "⭐ बिंदु → क्रमांकित सूची में लिखें।")}</li>
            <li>3. {t("Box formulas; traps in red pen.", "फ़ॉर्मूले बॉक्स में; जाल लाल पेन से।")}</li>
            <li>4. {t("Revise the page on day 1, 3, 7 and 30.", "पेज को दिन 1, 3, 7 और 30 पर दोहराएँ।")}</li>
          </ol>
        </Card>
      </div>

      {/* section tabs */}
      <div className="flex flex-wrap gap-2">
        {sections.map((s) => (
          <button key={s.key} onClick={() => { setSecKey(s.key); setSel(null); }} className={clsx("rounded-lg px-3 py-1.5 text-sm font-medium ring-1", section.key === s.key ? "bg-accent text-accent-fg ring-accent" : "ring-border hover:bg-panel-2")}>{t(s.title, s.hi)}</button>
        ))}
      </div>
      <p className="-mt-2 text-sm text-muted">{section.desc}</p>

      <div className="grid gap-5 @3xl:grid-cols-[330px_minmax(0,1fr)]">
        {/* syllabus list */}
        <aside className="space-y-3 @3xl:sticky @3xl:top-4 lg:max-h-[calc(100vh-2rem)] @3xl:self-start lg:overflow-y-auto">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "high", "todo"] as Filter[]).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={clsx("rounded-full px-2.5 py-1 text-xs font-medium ring-1", filter === f ? "bg-accent text-accent-fg ring-accent" : "ring-border hover:bg-panel-2")}>{f === "all" ? t("All", "सभी") : f === "high" ? t("High chance", "ज़्यादा संभावना") : t("Not written yet", "अभी नहीं लिखा")}</button>
            ))}
          </div>
          <input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder={t("Search a topic…", "टॉपिक खोजें…")} className="h-9 w-full rounded-md border border-border bg-bg px-3 text-sm" />
          {section.groups.map((gr) => {
            const list = gr.topics.filter(visible);
            if (!list.length) return null;
            return (
              <div key={gr.key} className="rounded-2xl border border-border bg-panel p-2">
                <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold uppercase tracking-wide text-muted"><span>{gr.title}</span><span className="tabular-nums">≈ {gr.total} Q</span></div>
                <ul>
                  {list.map((x) => (
                    <li key={x.topicId}>
                      <button onClick={() => { setSel(x.topicId); if (window.innerWidth < 1024) document.getElementById("nb-page")?.scrollIntoView({ behavior: "smooth" }); }} className={clsx("flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13.5px] leading-snug", current?.topicId === x.topicId ? "bg-accent/10 font-semibold text-accent" : "hover:bg-panel-2")}>
                        <span className={clsx("grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px]", written(x.topicId) ? "bg-ok text-white" : "ring-1 ring-border")}>{written(x.topicId) ? "✓" : ""}</span>
                        <span className="min-w-0 flex-1">{x.name}</span>
                        <span className={clsx("shrink-0 rounded px-1 text-[10px] ring-1", PRIORITY_STYLE[x.priority])}>{x.total}Q</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </aside>

        {/* notebook page */}
        <div id="nb-page" className="min-w-0 scroll-mt-4">
          {current ? <NotebookPage key={current.topicId} topic={current} written={written(current.topicId)} onToggle={() => g.toggle(notebookTickId(current.topicId), !written(current.topicId))} /> : <p className="text-sm text-muted">{t("No topic matches.", "कोई टॉपिक नहीं मिला।")}</p>}
        </div>
      </div>
    </div>
  );
}
