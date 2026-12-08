"use client";
import { useMemo, useState } from "react";
import clsx from "clsx";
import { useT } from "@/components/Prefs";
import { useGovt } from "./common";
import { useMyExams } from "./Profile";
import { RecommendPicker } from "./Recommend";
import { EXAM, type ExamId } from "@/content/govt/exams";
import { courseInfo, planExams, type GovtSettings } from "@/lib/govt/plan";

/** "Preparing for" chips with a panel to choose one or more exams and the main one. */
export function ExamPicker() {
  const t = useT();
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
  const draftMain = main && sel.includes(main) ? main : sel[0] ?? s.exam;
  const draft: GovtSettings = { ...s, exam: draftMain, also: sel.filter((x) => x !== draftMain) };
  const before = courseInfo(s).total;
  const after = courseInfo(draft).total;
  const save = async () => {
    setSaving(true);
    try { await g.saveSettings(draft); setOpen(false); } finally { setSaving(false); }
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
          <RecommendPicker profile={mine.profile} exam={draftMain} also={sel.filter((x) => x !== draftMain)} onChange={(v) => { setSel([v.exam, ...v.also]); setMain(v.exam); }} />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button disabled={!sel.length || saving} onClick={save} className="inline-flex h-10 items-center rounded-xl bg-accent px-5 text-[15px] font-semibold text-accent-fg disabled:opacity-50">{saving ? t("Saving…", "सेव हो रहा है…") : t("Save and rebuild my plan", "Save करो और plan दोबारा बनाओ")}</button>
            <span className="text-[14px]">{t(`Course length: ${before} → ${after} study days`, `Course की लंबाई: ${before} → ${after} दिन`)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
