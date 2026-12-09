"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { PrefsProvider, usePrefs, useT } from "./Prefs";
import { MiniPlayer, ReadPageButton } from "./Speak";
import { SelectionTools, useAskAI } from "./SelectionTools";
import { AccountMenu, useAccount } from "./AccountMenu";
import { useAiStarter } from "./AiStarter";
import { COURSE, groupVisible } from "@/lib/account";
import { useApi } from "@/lib/client";
import { EXAM, type ExamId } from "@/content/govt/exams";

const NAV: { group: string; items: [string, string][] }[] = [
  { group: "Today", items: [["/dashboard", "Dashboard"], ["/calendar", "Study calendar"], ["/flashcards", "Flashcards"], ["/today", "Today's plan"], ["/schedule", "Day-by-day schedule"], ["/timetable", "Weekly timetable"]] },
  { group: "Learn", items: [["/curriculum", "10-month curriculum"], ["/instructor", "AI instructor"], ["/playground", "Code playground"], ["/assignments", "Coding assignments"], ["/code-review", "Code review"], ["/quiz", "Quiz centre"], ["/revision", "Revision centre"], ["/interview-bank", "Interview bank"]] },
  { group: "Govt exams", items: [["/govt", "Today's work"], ["/govt/timetable", "Daily timetable"], ["/govt/roadmap", "Roadmap & chapters"], ["/govt/notebook", "Notebook"], ["/govt/series", "Tests & mocks"], ["/govt/syllabus", "Syllabus & marks"], ["/govt/eligibility", "Job plan & eligibility"]] },
  { group: "Build", items: [["/system-design", "System design academy"], ["/diagrams", "Architecture diagrams"], ["/projects", "Capstone projects"]] },
  { group: "Languages", items: [["/english/course", "English course (Hindi → fluent)"], ["/english/course/plan", "English study plan"], ["/english", "English trainer"], ["/mock-interview", "Mock interviews"]] },
  { group: "Explore", items: [["/earth", "Earth info"], ["/galaxy", "Galaxy & planets"]] },
  { group: "Science", items: [["/science/human-body", "Human body (3D)"]] },
  { group: "Progress", items: [["/progress", "Progress tracking"], ["/skill-gap", "Skill gap analysis"], ["/assessments", "Monthly assessments"]] },
  { group: "Career", items: [["/career", "Germany job prep"], ["/profile", "Profile & resume"], ["/resume-analyzer", "Resume skill analyser"], ["/cv", "CV generator"], ["/cover-letter", "Cover letters"], ["/jobs", "Job tracker"], ["/visa", "Visa & documents"]] },
  { group: "Workspace", items: [["/account", "My account"], ["/notes", "Notes & bookmarks"], ["/settings", "Settings"]] },
];

/** Hindi labels for the navigation (technical product names stay in English). */
const ALL_HREFS = NAV.flatMap((g) => g.items.map(([h]) => h));
const NAV_HI: Record<string, string> = {
  Today: "आज", Learn: "सीखें", Build: "बनाएँ", Languages: "भाषाएँ", "English course (Hindi → fluent)": "अंग्रेज़ी कोर्स (हिंदी → धाराप्रवाह)", "English study plan": "अंग्रेज़ी स्टडी प्लान", Progress: "प्रगति", Career: "करियर", Workspace: "वर्कस्पेस", Explore: "खोजें", "Earth info": "पृथ्वी जानकारी", "Galaxy & planets": "आकाशगंगा और ग्रह", Science: "विज्ञान", "Govt exams": "सरकारी परीक्षा", "Today's work": "आज का काम", "Daily timetable": "रोज़ की समय-सारणी", "Roadmap & chapters": "रोडमैप और अध्याय", Notebook: "नोटबुक", "Tests & mocks": "टेस्ट और मॉक", "Syllabus & marks": "सिलेबस और अंक", "Job plan & eligibility": "जॉब प्लान और पात्रता", "Govt exam prep (IBPS SO IT, NET…)": "सरकारी परीक्षा तैयारी (IBPS SO IT, GATE…)", "Syllabus & weightage": "सिलेबस और वेटेज", "My roadmap": "मेरा रोडमैप", "Daily timetable (4–6 h)": "रोज़ की समय-सारणी (4–6 घंटे)", "Test series (mocks)": "टेस्ट सीरीज़ (मॉक)", "Exam guide & notebook": "परीक्षा गाइड और नोटबुक", "Eligibility & age limit": "पात्रता और आयु सीमा", "Human body (3D)": "मानव शरीर (3D)",
  Dashboard: "डैशबोर्ड", "Study calendar": "पढ़ाई कैलेंडर", Flashcards: "फ़्लैशकार्ड", "Today's plan": "आज का प्लान", "Day-by-day schedule": "दिन-ब-दिन शेड्यूल",
  "Weekly timetable": "साप्ताहिक टाइमटेबल", "10-month curriculum": "10 महीने का सिलेबस", "AI instructor": "AI टीचर", "Code playground": "कोड प्लेग्राउंड",
  "Coding assignments": "कोडिंग असाइनमेंट", "Code review": "कोड रिव्यू", "Quiz centre": "क्विज़", "Revision centre": "रिवीज़न", "Interview bank": "इंटरव्यू सवाल",
  "System design academy": "सिस्टम डिज़ाइन", "Architecture diagrams": "आर्किटेक्चर डायग्राम", "Capstone projects": "कैपस्टोन प्रोजेक्ट",
  "English trainer": "इंग्लिश ट्रेनर", "Mock interviews": "मॉक इंटरव्यू", "Progress tracking": "प्रगति ट्रैकिंग", "Skill gap analysis": "स्किल गैप",
  "Monthly assessments": "मासिक टेस्ट", "Germany job prep": "जर्मनी जॉब तैयारी", "Profile & resume": "प्रोफ़ाइल और रिज़्यूमे", "Resume skill analyser": "रिज़्यूमे विश्लेषण",
  "CV generator": "CV बनाएँ", "Cover letters": "कवर लेटर", "Job tracker": "जॉब ट्रैकर", "Visa & documents": "वीज़ा और दस्तावेज़", "Notes & bookmarks": "नोट्स और बुकमार्क", "My account": "मेरा अकाउंट", "✨ AI teacher": "✨ AI टीचर", "AI teacher": "AI टीचर", Settings: "सेटिंग्स",
};

/** Header switches: interface language, voice gender and speaking speed. */
function LangVoiceControls() {
  const { prefs, setPrefs } = usePrefs();
  const seg = (on: boolean) => clsx("px-2.5 py-1.5 text-xs font-semibold", on ? "bg-brand" : "hover:bg-panel-2");
  return (
    <div className="flex flex-wrap items-center gap-1.5" data-no-read>
      <div className="flex overflow-hidden rounded-lg border border-border" role="group" aria-label="Language / भाषा">
        <button className={seg(prefs.lang === "en")} onClick={() => setPrefs({ lang: "en" })} aria-pressed={prefs.lang === "en"} title="The whole app in English">EN</button>
        <button className={seg(prefs.lang === "hi")} onClick={() => setPrefs({ lang: "hi" })} aria-pressed={prefs.lang === "hi"} title="हिंदी + English: पूरी app हिंदी में, technical terms English में">हिंदी<span className="hidden @xl:inline"> + EN</span></button>
      </div>
      <div className="hidden overflow-hidden rounded-lg border border-border @2xl:flex" role="group" aria-label="Voice / आवाज़">
        <button className={seg(prefs.gender === "female")} onClick={() => setPrefs({ gender: "female" })} aria-pressed={prefs.gender === "female"} title="Female voice / महिला आवाज़" aria-label={prefs.lang === "hi" ? "महिला आवाज़" : "Female voice"}>👩<span className="hidden @xl:inline"> {prefs.lang === "hi" ? "महिला" : "Female"}</span></button>
        <button className={seg(prefs.gender === "male")} onClick={() => setPrefs({ gender: "male" })} aria-pressed={prefs.gender === "male"} title="Male voice / पुरुष आवाज़" aria-label={prefs.lang === "hi" ? "पुरुष आवाज़" : "Male voice"}>👨<span className="hidden @xl:inline"> {prefs.lang === "hi" ? "पुरुष" : "Male"}</span></button>
      </div>
      <select aria-label="Speaking speed / बोलने की गति" className="hidden rounded-lg border border-border bg-panel px-1 py-1 text-xs @3xl:block" value={prefs.rate} onChange={(e) => setPrefs({ rate: Number(e.target.value) })}>
        {[0.75, 0.85, 0.95, 1.05, 1.2].map((r) => <option key={r} value={r}>{r === 0.95 ? "1×" : `${r}×`}</option>)}
      </select>
    </div>
  );
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  return (
    <button
      className="rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-panel-2"
      onClick={() => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle("dark", next);
        try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
      }}
      aria-label="Toggle dark mode"
    >
      {dark ? "☀" : "☾"}<span className="hidden @xl:inline">{dark ? " Light" : " Dark"}</span>
    </button>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return <PrefsProvider><SelectionTools><ShellInner>{children}</ShellInner></SelectionTools></PrefsProvider>;
}

function ShellInner({ children }: { children: React.ReactNode }) {
  const t = useT();
  const { prefs } = usePrefs();
  const hi = (en: string) => (prefs.lang === "hi" ? NAV_HI[en] ?? en : en);
  // the sidebar always stays in English (only the pages change language)
  const en = (english: string, _hindi?: string) => english;
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { prefs: course } = useAccount();
  const [showAll, setShowAll] = useState(false);
  const main = COURSE[course.main];
  // the student's courses first (main course on top), then common tools; other courses only on "show all"
  const groupRank = (g: string) => { const i = course.courses.findIndex((c) => COURSE[c].groups.includes(g)); return i < 0 ? 99 : i; };
  const navGroups = NAV.filter((g) => showAll || groupVisible(g.group, course)).map((g, i) => ({ g, i })).sort((a, b) => groupRank(a.g.group) - groupRank(b.g.group) || a.i - b.i).map((x) => x.g);
  // the govt exams the student prepares for (shown under the Govt group and as the app subtitle)
  const govt = useApi<{ settings: { exam: ExamId; also?: ExamId[] } | null }>(course.courses.includes("govt") ? "/api/govt" : null);
  const gs = govt.data?.settings;
  const govtExams = gs ? [...new Set([gs.exam, ...(gs.also ?? [])])].filter((e) => EXAM[e]).map((e) => EXAM[e].short) : [];
  const hiddenCount = NAV.filter((g) => !groupVisible(g.group, course)).length;
  useEffect(() => {
    setOpen(false);
  }, [path]);
  const under = (href: string) => path === href || path.startsWith(href + "/");
  // the most specific sidebar link wins (e.g. /english/course/plan highlights only "English study plan")
  const active = (href: string) => path === href || (under(href) && !ALL_HREFS.some((h) => h !== href && h.startsWith(href + "/") && under(h)));
  const { askPanel, openAsk } = useAskAI();
  // name of the current page for the top bar (most specific sidebar item; the AI page and account have their own)
  const pageItem = NAV.flatMap((g) => g.items.map(([h, l]) => ({ h, l, g: g.group }))).filter((x) => active(x.h)).sort((a, b) => b.h.length - a.h.length)[0];
  const pageName = path === "/ai" ? { l: "AI teacher", g: "Workspace" } : pageItem;
  const aiStarter = useAiStarter();
  // AI panel open: page | AI (tablet, sidebar is the ☰ menu) or sidebar | page | AI (desktop). Never covers the page.
  const cols = askPanel ? "sm:grid sm:grid-cols-[minmax(0,1fr)_var(--ask-w)] lg:grid-cols-[240px_minmax(0,1fr)_var(--ask-w)]" : "lg:grid-cols-[240px_minmax(0,1fr)]";

  return (
    <div className={clsx("min-h-screen lg:grid sm:items-start", cols)}>
      <aside className={clsx("no-print fixed inset-y-0 left-0 z-30 w-[17rem] max-w-[85vw] overflow-y-auto border-r border-border bg-panel p-3 shadow-xl transition-transform lg:w-60 lg:shadow-none lg:sticky lg:top-0 lg:h-screen lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
        <Link href={main.home} className="mb-4 flex items-center gap-2.5 rounded-xl px-2 py-1.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-lg shadow-brand">{main.icon}</span>
          <span className="min-w-0">
          <div className="font-display text-[14.5px] font-bold leading-tight">{main.id === "germany-it" ? "Germany IT Career Academy" : en(main.name, main.hi)}</div>
          <div className="truncate text-xs text-muted">{main.id === "germany-it" ? en("10-month job readiness", "10 महीने में जॉब की तैयारी") : main.id === "govt" && govtExams.length ? `🎯 ${govtExams.join(" + ")}` : en("Your main course", "आपका मुख्य कोर्स")}</div>
          </span>
        </Link>
        <Link href="/ai" className={clsx("mb-4 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition", active("/ai") ? "bg-brand shadow-brand" : "bg-brand-soft text-accent ring-1 ring-accent/30 hover:ring-accent/60")}>
          <span aria-hidden>✨</span>{en("AI teacher", "AI टीचर")}<span className="ml-auto text-[11px] font-normal opacity-80">{en("ask any doubt", "कोई भी doubt")}</span>
        </Link>
        <nav aria-label="Main">
          {navGroups.map((g) => (
            <div key={g.group} className="mb-3">
              <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-muted">{g.group}</div>
              {g.group === "Govt exams" && (
                <Link href="/account" title={en("Change exams", "Exams बदलें")} className="mx-2 mb-1 flex flex-wrap gap-1">
                  {govtExams.length ? govtExams.map((x, i) => <span key={x} className={clsx("rounded-full px-1.5 py-0.5 text-[10.5px] font-semibold", i === 0 ? "bg-accent text-accent-fg" : "bg-panel-2 text-fg ring-1 ring-border")}>{i === 0 ? "★ " : ""}{x}</span>) : <span className="text-[11px] text-accent">{en("Choose your exams →", "अपने exams चुनें →")}</span>}
                </Link>
              )}
              {g.items.map(([href, label]) => (
                <Link key={href} href={href} className={clsx("block rounded-lg px-2.5 py-1.5 text-sm transition", active(href) ? "bg-brand-soft font-semibold text-accent ring-1 ring-accent/25" : "text-fg/85 hover:bg-panel-2 hover:text-fg")}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
          {hiddenCount > 0 && (
            <div className="mt-2 space-y-1 border-t border-border px-2 pt-2 text-xs">
              <button onClick={() => setShowAll((x) => !x)} className="block text-accent hover:underline">{showAll ? en("Show only my courses", "सिर्फ़ मेरे कोर्स दिखाओ") : en(`Show all sections (+${hiddenCount})`, `सारे sections दिखाओ (+${hiddenCount})`)}</button>
              <Link href="/account#courses" className="block text-muted hover:underline">{en("Change my courses", "मेरे कोर्स बदलें")}</Link>
            </div>
          )}
        </nav>
      </aside>
      {open && <div className="fixed inset-0 z-20 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="@container min-w-0">
        <header className="no-print sticky top-0 z-10 flex min-h-[52px] items-center justify-between gap-1.5 border-b border-border bg-panel/85 px-3 py-2 backdrop-blur-md sm:gap-2 sm:px-4">
          <button className="rounded-lg border border-border px-2.5 py-1.5 text-sm lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">☰<span className="hidden @md:inline"> {t("Menu", "मेन्यू")}</span></button>
          <div className="min-w-0 flex-1 leading-tight">
            {pageName && <>
              <div className="hidden truncate text-[11px] text-muted @lg:block">{hi(pageName.g)}</div>
              <div className="truncate text-sm font-semibold">{hi(pageName.l)}</div>
            </>}
          </div>
          <LangVoiceControls />
          <button
            onClick={() => openAsk("", aiStarter)}
            className="inline-flex items-center gap-1 rounded-lg bg-brand px-2.5 py-1.5 text-xs font-semibold shadow-brand hover:brightness-105"
            aria-label={t("Open the AI teacher", "AI teacher खोलें")}
            title={t("Ask the AI teacher anything (opens beside the page)", "AI teacher से कुछ भी पूछें (page के बगल में खुलता है)")}
          >✨<span className="hidden @md:inline"> {t("Ask AI", "AI से पूछें")}</span></button>
          <ReadPageButton />
          <ThemeToggle />
          <AccountMenu />
        </header>
        <main className={clsx("mx-auto px-3 py-5 sm:px-5 sm:py-6", path?.startsWith("/calendar") || path?.startsWith("/earth") || path?.startsWith("/galaxy") || path?.startsWith("/science") ? "max-w-none" : "max-w-6xl")}>{children}</main>
      </div>
      {askPanel}
      <MiniPlayer />
    </div>
  );
}
