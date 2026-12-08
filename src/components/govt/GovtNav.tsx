"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useT } from "@/components/Prefs";
import { GovtLangSwitch } from "./GovtLang";
import { ExamPicker } from "./ExamPicker";

type Item = { href: string; icon: string; en: string; hi: string; purpose: [string, string]; match?: string[] };

/** The Govt section in the order a student uses it: today → timetable → study → notebook → tests → reference pages. */
const ITEMS: Item[] = [
  { href: "/govt", icon: "🏠", en: "Today", hi: "आज", purpose: ["Start here every day: today's work in order, your progress and what to do next.", "रोज़ यहीं से शुरू करें: आज का काम क्रम से, आपकी प्रगति और आगे क्या करना है।"] },
  { href: "/govt/timetable", icon: "🗓️", en: "Timetable", hi: "समय-सारणी", purpose: ["Today's study hours minute by minute — session 1, a break, then session 2, named after your exam's own stages. Tick each step.", "आज के पढ़ाई के घंटे मिनट-दर-मिनट — सत्र 1, ब्रेक, फिर सत्र 2 (आपके exam के stages के नाम से)। हर चरण पर टिक करें।"] },
  { href: "/govt/roadmap", icon: "📘", en: "Study chapters", hi: "अध्याय", purpose: ["Your roadmap: every topic of your chosen exams, the day it is taught, and your progress.", "आपका roadmap: चुने गए exams का हर topic, किस दिन पढ़ाया जाता है, और आपकी progress."], match: ["/govt/learn"] },
  { href: "/govt/notebook", icon: "📒", en: "Notebook", hi: "नोटबुक", purpose: ["What to write in your notebook for each chapter — most important points, formulas and exam traps.", "हर अध्याय के लिए नोटबुक में क्या लिखें — सबसे ज़रूरी बातें, सूत्र और परीक्षा के जाल।"] },
  { href: "/govt/series", icon: "🎯", en: "Tests", hi: "टेस्ट", purpose: ["Numbered tests in the real exam pattern, topic tests and full mocks.", "असली परीक्षा पैटर्न में क्रमांकित टेस्ट, टॉपिक टेस्ट और पूरे मॉक।"], match: ["/govt/test"] },
  { href: "/govt/syllabus", icon: "📚", en: "Syllabus", hi: "सिलेबस", purpose: ["Exam pattern and how many questions come from each topic — study the HIGH ones first.", "परीक्षा पैटर्न और हर टॉपिक से कितने प्रश्न आते हैं — ज़्यादा वाले पहले पढ़ें।"] },
  { href: "/govt/eligibility", icon: "🧭", en: "Job plan & eligibility", hi: "Job plan और पात्रता", purpose: ["Your job plan: which exams to prepare together, when they happen, salaries, and how long you stay eligible.", "आपका job plan: कौन-से exams साथ में तैयार करने हैं, कब होते हैं, salary, और कब तक eligible रहोगे।"] },
];

function activeItem(path: string) {
  return ITEMS.find((i) => i.match?.some((m) => path.startsWith(m))) ?? [...ITEMS].reverse().find((i) => (i.href === "/govt" ? path === "/govt" : path.startsWith(i.href))) ?? ITEMS[0]!;
}

export function GovtNav() {
  const t = useT();
  const path = usePathname() ?? "/govt";
  const cur = activeItem(path.replace(/^\/govt-preview-tmp(\/govt)?/, "/govt").replace(/\/$/, ""));
  return (
    <div className="mb-5 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[14px] font-semibold text-muted">🇮🇳 {t("Government exam preparation", "सरकारी परीक्षा की तैयारी")}</div>
        <GovtLangSwitch />
      </div>
      <nav aria-label={t("Govt exam sections", "सरकारी परीक्षा के भाग")} className="-mx-1 mt-2 overflow-x-auto px-1 pb-1">
        <ol className="flex min-w-max gap-1.5 rounded-2xl border border-border bg-panel p-1.5 shadow-sm">
          {ITEMS.map((it, i) => {
            const on = it === cur;
            return (
              <li key={it.href}>
                <Link href={it.href} aria-current={on ? "page" : undefined}
                  className={clsx("flex items-center gap-2 rounded-xl px-3 py-2 text-[14.5px] font-medium transition", on ? "bg-accent text-accent-fg shadow" : "text-fg/80 hover:bg-panel-2")}>
                  <span className={clsx("grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold", on ? "bg-white/25" : "bg-panel-2 text-muted")}>{i + 1}</span>
                  <span aria-hidden>{it.icon}</span>
                  <span>{t(it.en, it.hi)}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
      <ExamPicker />
      <p className="mt-2 flex items-start gap-2 rounded-xl bg-accent/5 px-3 py-2 text-[14px] leading-6 text-fg/85 ring-1 ring-accent/15">
        <span aria-hidden>💡</span><span>{t(cur.purpose[0], cur.purpose[1])}</span>
      </p>
    </div>
  );
}
