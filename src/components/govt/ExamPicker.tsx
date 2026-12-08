"use client";
import { useMemo, useState } from "react";
import clsx from "clsx";
import { useT } from "@/components/Prefs";
import { useL } from "./GovtLang";
import { useGovt } from "./common";
import { overlap, useMyExams } from "./Profile";
import { EXAM, type ExamId } from "@/content/govt/exams";
import { courseInfo, planExams, type GovtSettings } from "@/lib/govt/plan";

/** Ready-made combinations (only exams the student is eligible for are kept). */
const PRESETS: { key: string; en: string; hi: string; main: ExamId; also: ExamId[] }[] = [
  { key: "it", en: "IT officer + NET (recommended)", hi: "IT officer + NET (सुझाया गया)", main: "ibps-so-it", also: ["ugc-net-cs", "sbi-so-it"] },
  { key: "bank", en: "All bank exams", hi: "सारे bank exams", main: "ibps-so-it", also: ["ugc-net-cs", "sbi-so-it", "ibps-po"] },
  { key: "max", en: "Maximum chances (bank + LIC + NET)", hi: "ज़्यादा से ज़्यादा मौक़े (bank + LIC + NET)", main: "ibps-so-it", also: ["ugc-net-cs", "sbi-so-it", "ibps-po", "lic-aao"] },
  { key: "net", en: "Only UGC NET", hi: "सिर्फ़ UGC NET", main: "ugc-net-cs", also: [] },
];

/** "Preparing for" chips with a panel to choose one or more exams and the main one. */
export function ExamPicker() {
  const t = useT();
  const L = useL();
  const g = useGovt();
  const mine = useMyExams();
  const s = g.data?.settings ?? null;
  const [open, setOpen] = useState(false);
  const [main, setMain] = useState<ExamId | null>(null);
  const [sel, setSel] = useState<ExamId[]>([]);
  const [saving, setSaving] = useState(false);
  const current = useMemo(() => (s ? planExams(s) : []), [s]);
  if (!s) return null;

  const begin = () => { setMain(s.exam); setSel(current); setOpen(true); };
  const toggle = (id: ExamId) => setSel((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]));
  const draftMain = main && sel.includes(main) ? main : sel[0] ?? s.exam;
  const draft: GovtSettings = { ...s, exam: draftMain, also: sel.filter((x) => x !== draftMain) };
  const before = courseInfo(s).total;
  const after = courseInfo(draft).total;
  const save = async () => {
    setSaving(true);
    try { await g.saveSettings(draft); setOpen(false); } finally { setSaving(false); }
  };
  const usePreset = (p: (typeof PRESETS)[number]) => {
    const ok = (id: ExamId) => mine.ids.includes(id);
    const list = [p.main, ...p.also].filter(ok);
    setSel(list); setMain(ok(p.main) ? p.main : list[0] ?? null);
  };

  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center gap-2 text-[14px]">
        <span className="font-semibold text-muted">🎯 {t("Preparing for", "तैयारी")}:</span>
        {current.map((id, i) => (
          <span key={id} className={clsx("rounded-full px-2.5 py-1 font-medium", i === 0 ? "bg-accent text-accent-fg" : "bg-panel-2 ring-1 ring-border")}>{i === 0 && "★ "}{EXAM[id].short}</span>
        ))}
        <button onClick={() => (open ? setOpen(false) : begin())} className="rounded-full px-3 py-1 font-semibold text-accent ring-1 ring-accent/40 hover:bg-accent/10">{open ? t("Close", "बंद करें") : t("✎ Change exams", "✎ Exams बदलो")}</button>
      </div>

      {open && (
        <div className="mt-3 rounded-2xl border-2 border-accent/30 bg-panel p-4">
          <div className="mb-2 text-[15px] font-bold">{t("Choose one or more exams — their syllabi are merged into one plan", "एक या ज़्यादा exams चुनो — सबका syllabus एक plan में जुड़ जाता है")}</div>
          <div className="mb-3 flex flex-wrap gap-2">
            {PRESETS.map((p) => <button key={p.key} onClick={() => usePreset(p)} className="rounded-lg px-3 py-1.5 text-[13.5px] font-medium ring-1 ring-border hover:bg-panel-2">{t(p.en, p.hi)}</button>)}
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>{t("Prepare", "तैयारी")}</th><th>{t("Main", "मुख्य")}</th><th>{t("Exam", "परीक्षा")}</th><th className="text-right">{t("Same CS syllabus as IBPS SO", "IBPS SO जैसा CS syllabus")}</th><th>{t("Salary", "वेतन")}</th></tr></thead>
              <tbody>
                {mine.exams.map((e) => {
                  const on = sel.includes(e.id);
                  return (
                    <tr key={e.id}>
                      <td><input type="checkbox" className="h-4 w-4" checked={on} onChange={() => toggle(e.id)} aria-label={e.short} /></td>
                      <td><input type="radio" name="main-exam" className="h-4 w-4" disabled={!on} checked={draftMain === e.id} onChange={() => setMain(e.id)} aria-label={`${e.short} main`} /></td>
                      <td className="font-medium">{e.name}</td>
                      <td className="text-right tabular-nums">{e.id === "ibps-so-it" ? "—" : `${overlap("ibps-so-it", e.id)}%`}</td>
                      <td className="text-[13px]">{e.salary ? L(e.salary) : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[13.5px] text-muted">{t("The main exam decides the session pattern and the full mocks; the other exams add their chapters and practice. Topics shared by several exams come first.", "Main exam session का pattern और full mocks तय करता है; बाक़ी exams अपने chapters और practice जोड़ते हैं। कई exams में common topics पहले आते हैं।")}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button disabled={!sel.length || saving} onClick={save} className="inline-flex h-10 items-center rounded-xl bg-accent px-5 text-[15px] font-semibold text-accent-fg disabled:opacity-50">{saving ? t("Saving…", "सेव हो रहा है…") : t("Save and rebuild my plan", "Save करो और plan दोबारा बनाओ")}</button>
            <span className="text-[14px]">{t(`Course length: ${before} → ${after} study days`, `Course की लंबाई: ${before} → ${after} दिन`)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
