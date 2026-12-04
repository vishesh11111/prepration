# Germany IT Career Academy

A personal learning platform with an AI instructor, built for Vishesh Kushwaha's 10-month Germany job-readiness programme. It covers technical mastery (months 1–6), fluent English through a Hindi → English course from basic to fluent (months 7–10), English speaking practice throughout, and Germany job preparation that starts small and grows each month.

**Stack:** Next.js 15 (App Router) · React 19 · strict TypeScript · Tailwind CSS 4 · PostgreSQL 16 · Prisma 6 · jose sessions + bcrypt · Zod · Monaco editor · Mermaid · Recharts · OpenAI API (optional, server-side fetch) · Vitest.

## Quick start (Windows, macOS, Linux)

Prerequisites: Node.js 22+ and Docker Desktop.

```bash
cd application/germany-it-academy
cp .env.example .env            # then set SESSION_SECRET (see below)
npm install                     # also runs prisma generate
npm run db:up                   # PostgreSQL on localhost:5433
npm run db:deploy               # apply migrations
npm run dev                     # http://localhost:3000
```

Generate a session secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

On the first visit you are sent to **/setup**. It creates your single private account and pre-fills your profile from your resume. Next, open **Profile** to review and add evidence, then do the **Month 1 diagnostic** (Skill gap) and open **Today's plan**.

### Enabling the AI instructor (optional)

```env
OPENAI_API_KEY="sk-..."
OPENAI_MODEL="gpt-4o-mini"
```

The app uses the OpenAI Chat Completions API. It is called from the server with `fetch`, so no SDK is needed.

* `OPENAI_MODEL` is optional and defaults to `gpt-4o-mini`. Use any chat model your key can access.
* `OPENAI_BASE_URL` is optional, for an OpenAI-compatible endpoint.
* The key is read only on the server and is never sent to the browser. After editing `.env`, restart the app.

Errors are shown in plain words:

* wrong key → "rejected the API key",
* no credit → "no credit/quota left",
* unknown model → "set OPENAI_MODEL".

Without a key, everything except the live AI conversations still works: static lessons, quizzes, coding tests with automated review, flashcards, mock interviews with self-scoring, CV generation and progress tracking.

## Select text → Listen, Translate, Ask AI, Highlight

Select any text on any page and a small toolbar appears:

| Button | What it does |
|---|---|
| 🔊 Listen | Reads the selection aloud (Indian voice, female or male) |
| 🌐 हिंदी / English | Translates the selection to the other language and shows it in a small popup with Listen and Copy. It uses Google Translate first and OpenAI as a fallback. Your profile name, email, phone and city are masked before the text leaves the server. |
| ✨ Ask AI | Opens the **Ask AI panel** on the **right**, 400 px wide and full screen height, with the selection attached, as described below. It behaves exactly like the sidebar: wherever the sidebar is a fixed column (1024 px and wider), the AI panel is a fixed column on the right, **sidebar · page · AI panel**, with the page centred between them. Nothing overlaps, the panel stays in place while you scroll, and pages switch to their stacked layout when the panel makes the page column narrow. Below 1024 px it slides in from the right like the mobile menu, and tapping outside closes it. On phones it fills the screen. |
| 🖍 Highlight | Marks the text in yellow. Highlights are saved for each page in this browser and survive a reload. Select the text again and choose Remove to delete one. Uses the CSS Highlight API, so the page itself is never modified. |
| 📋 Copy · 📝 Note | Copies the text, or saves it to Notes with a link back to the page |

How the **Ask AI drawer** works:

* It first asks "What do you want to know about this?" and offers ready-made questions:
  * explain simply with a practical example, or with a diagram,
  * how it works step by step, describe it in detail,
  * show a code example, where it's used in real projects,
  * common mistakes and interview questions,
  * compare with alternatives, quiz me, summarise.
* You can also type or speak 🎙 your own question.
* Answers can be in English or हिंदी. Diagrams render as real diagrams (Mermaid), and code is syntax-highlighted.
* Each answer has Listen, Copy and Save-to-notes buttons. Follow-up questions continue the same conversation.
* On a lesson page, the topic is sent along as context.
* Without an OpenAI key, the drawer explains how to enable it. Listen, Translate, Highlight and Notes still work.

## Study calendar

`/calendar` is a full-width month grid (a list on phones). Each cell is colour-coded:

* green = all topics ticked,
* amber = partly done,
* red = missed (moved forward),
* blue = today.

Each cell shows the topic names (✓ done, ✗ missed, ↪ moved in from an earlier day). **Click any date** to open a popup with everything for that day:

* Close it with Esc, ✕ or a click outside.
* Use ← / → to step through the days.

**Missed work moves forward:** a topic that isn't ticked on its date moves to the next study day, and the rest of the plan shifts forward.

* The past date's popup shows "Not ticked → moved to <date>" (or "Done later · <date>").
* The new date shows the topic first, with a "↪ moved from <date>" badge.

The popup contains:

* **Topics to cover** that day, with minutes and stages, each with a **check mark**.
  * Tick a topic on **today** once you have learned it. If it isn't ticked, it moves automatically to the next study day.
  * On a **future** date, tick a topic only if you already learned it ("done early"); later topics then move earlier from the next day.
  * **Past** dates show what was planned that day and what happened to each topic.
* **Two revision rounds per week**, each covering **all** topics of that week by name:
  * **Round 1** on the 3rd study day (Wednesday with Sunday rest).
  * **Round 2** on the last study day before the rest day (Saturday).
  * Weeks are aligned to end before your rest day. If the week's last day is also a monthly-test day or the first day of a month, Round 2 still happens.
* **Hours per day (4–6 h)**: set Day off / 4h / 4½h / 5h / 5½h / 6h for any date right in the calendar, or reset to your default from Settings.
  * The first 4 h are always the mandatory core.
  * Each extra half hour adds optional sections in this order: extra English speaking, then getting ahead on the next topic, an extra coding problem, and so on.
  * Every date shows its extra-time list with minutes.
* **English speaking every study day**: a 20-minute drill from a progressive 48-drill course.
  * The four stages run in order: Foundation → Technical explaining → Interview → Workplace.
  * The course then repeats, aiming for longer and more fluent answers each time.
  * The last study day of each week is a recorded speaking assessment.
  * The drills are in English trainer → **Daily speaking drill**: pronunciation warm-up, listen-and-repeat shadowing, a timed speaking task with microphone transcript, self-check, and save to history.
  * **Speaking notes** (same page) cover pronunciation for Hindi speakers, Indian-English phrases with their international equivalents, grammar, thinking phrases, the PREP/STAR frameworks and phrase banks. One click saves them to your pinned Notes.
* **Quiz for the day**, covering the day's topics plus the revision topics, graded on the server.
* **Practice questions** to answer aloud, drawn from the interview bank, plus "explain it in one minute" prompts.
* **Badges** on each date: R1, R2, weekly/monthly test, phase colour, and ticked-topic progress.

Engine tests guarantee that every week with studied topics ends with Round 2 covering all of them.

## Learning without AI (built-in deep lessons)

Every one of the 161 curriculum topics has a full written **deep dive** in `src/content/deep/*.md` (~10,000 lines). Each one covers:

* **How it works**, with tables where useful.
* **Syntax**, and several **worked code examples** with explanations, syntax-highlighted.
* **When to use**, **benefits** and **common mistakes**.
* A model **interview answer**.

System design exercises include complete **reference solutions** with architecture diagrams, which render as real diagrams. English-fluency topics (months 7–10) are generated from the Hindi → English course: rules with tables, example sentences, common mistakes of Hindi speakers, and speaking tasks.

Without an AI key:

* Lesson step 2 shows the deep dive.
* After you save an assignment answer you get a **self-check checklist**, the **model answer** and the common mistakes to compare against.
* The AI instructor page switches to an **offline study mode** that shows the full lesson for any topic.

`tests/deep.test.ts` fails if any topic lacks a deep dive, a required section, or (for technical topics) at least two code examples.

## Flashcards for every topic

`/flashcards` generates cards from the static lessons, with no AI. Each topic gets cards for:

* concept (how it works, plus the simple Hinglish explanation),
* key points, syntax or example, when to use, benefits,
* **common mistakes**,
* interview answer, real-world use, terminology,
* the interview-bank questions linked to that topic.

There are extra decks for all interview questions and the 48 English speaking prompts. Your review history is stored in `FlashcardState`.

* **Study** mode uses SM-2 spaced repetition. It shows due cards plus up to 20 new ones, and has keyboard shortcuts (space, 1–4).
* **Browse all** shows every card of a deck with its answer.
* Lessons and calendar topics link straight to that topic's cards.
* Quiz questions are never turned into cards, so quizzes stay a fair test.

## Important notes (yellow boxes)

These appear in yellow boxes everywhere, in light and dark mode:

* "Common mistakes" sections, important notes and Markdown blockquotes,
* each lesson's key points,
* the "moved from an earlier day" notices in the calendar,
* the daily rules.

## English / हिंदी and read-aloud

* **Language switch**: the header **EN | हिंदी** button switches the menu, calendar, Today, Dashboard, lessons, flashcards and Settings to Hindi.
  * Technical names stay in English, the way Indian developers use them.
  * All 161 deep-dive lessons, the key points, real-world use, assignments, the interview bank and the flashcard answers have a **Hindi version** in `src/content/deep-hi/` and `src/content/hi/`. Every Hindi view has a one-click **हिंदी | English** switch.
  * The Hindi was machine-translated once with Google Translate by `npx tsx scripts/translate-hi.ts`. The app serves the saved files, so it works offline with no translation service at runtime.
  * These parts are never sent to Google and stay unchanged: code blocks, inline code, URLs, personal names, foreign words (*italics*), product names (Sentry, CloudWatch…) and a glossary of technical terms (function, closure, API…). The result reads like Indian developers speak: "call stack एक LIFO संरचना है…".
  * If Google drops a placeholder in a line, that line stays in English. It is never shown garbled.
  * The script is incremental, using `scripts/translate-cache.json`. Re-run it after editing a lesson.
  * `tests/hindi.test.ts` checks that every topic has a Hindi lesson, that code is byte-identical to the English, that section headings match and that no placeholders are left.
  * This is machine translation. Use the English switch when a sentence is unclear.
* **Voice switch**: the header **👩 Female / 👨 Male** switch, plus a speed control.
  * Uses the browser's Web Speech API, so no server or AI is needed.
  * Indian voices are chosen first: en-IN for English and Hinglish, hi-IN for Devanagari text. The best are the Edge "Online (Natural)" voices: Neerja and Prabhat (English India), Swara and Madhur (Hindi).
  * If a device has no voice of the chosen gender, the pitch is adjusted and the app says so.
  * **Settings → Language & voice** has voice tests and lets you pick an exact voice.
* **Read-aloud everywhere**:
  * **🔊 Read page** in the header reads the page, or the open popup, and highlights each line as it reads.
  * Every card and every lesson section has its own 🔊 button.
  * Selecting any text shows a **🔊 Listen** bubble.
  * "Listen to today's plan" (aaj ka topic) is on the Dashboard, Today and the calendar popup.
  * Flashcards can **auto-read** each question and answer.
  * A floating mini-player lets you pause, resume or stop.
  * Long text is split into short sentences so playback doesn't cut off. Code blocks are skipped with a short "see the code on screen" note.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run typecheck` | Strict TypeScript check |
| `npm test` | All tests (needs the database running for the integration test) |
| `npm run db:migrate` | Create a new migration after editing `prisma/schema.prisma` |
| `npm run db:deploy` | Apply migrations (production) |
| `npm run e2e:check -- http://localhost:3000` | Headless-Chromium check of every page: light and dark themes, mobile menu, key interactions. Fails on console errors or uncaught exceptions. Uses a temporary user that is deleted afterwards; your account is never touched. Needs `npx playwright install chromium` once. |
| `NEXT_DIST_DIR=.next-verify npm run build` | Build into a separate folder, so a running `npm run dev` is not disturbed |

## Modules (all functional)

| Area | Pages |
|---|---|
| Today | Dashboard · Today's plan (task ticking, actual minutes, study timer) · Day-by-day schedule (live and original plan) · Weekly timetable |
| Learn | 10-month curriculum · Lesson player (7 steps: Hinglish explanation → terminology → example → real-world use → assignment → quiz → evaluation) · AI instructor (9 modes) · Code playground · Coding assignments (55 tested exercises) · Code review (static, self and AI) · Quiz centre · Revision centre · Interview bank |
| Build | System design academy (foundations + 10 problems × 11 sections) · Architecture diagrams (Mermaid) · Capstone projects (milestones need evidence) |
| Languages | Hindi → English course (40 lessons, Level 1 basic → Level 5 fluent: Hindi explanations, deep points, common mistakes, audio with male/female voice, speaking check with score, quizzes) · English study plan (day by day, missed days move forward) · English trainer (48 speaking drills) · Mock interviews |
| Progress | Progress tracking (scheduled vs actual time, charts with table views) · Skill gap and diagnostic · Monthly assessments |
| Career | Germany job prep · Profile & resume import · Resume skill analyser · CV generator (English CV, LinkedIn) · Cover letters and recruiter messages · Job tracker · Visa & documents |
| Workspace | Notes & bookmarks · Settings (start time, timezone, 4–6 h availability, per-date overrides, rest day, theme) |

## Scheduling rules

The engine (`src/lib/schedule/engine.ts`) is pure and deterministic. It is covered by tests in `tests/schedule.test.ts`.

* **6 study days and 1 rest day per week.** The start time is configurable in the afternoon (default 14:00) and the timezone is configurable (default Asia/Kolkata).
* **Every study day has exactly 240 mandatory study minutes.** Breaks are separate items and are never counted as study. The optional extension equals availability − 240 (0–120 minutes) and is never required.
* **Months 1–6:** 150 min technical, 45 min revision and assessment, 30 min English (with small career steps that grow over time), 15 min review.
* **Months 7–10 (adaptive 4-hour version):** 150 min English fluency (a 90-minute course lesson plus 60 minutes of listening/speaking/reading/writing practice and flashcards) and 90 min technical (60 min technical maintenance, 20 min English speaking drill, 10 min review). With 5+ hours available, the first optional hour rebuilds the full 5-hour plan: +30 min English listening and +30 min English speaking and career.
* **Durations are calculated, not fixed.** Each topic has a weight, and the weights are scaled to each month's real capacity, so every listed topic fits into its month. Topics with an estimated time under 90 minutes become one combined block; larger ones split into learn (40%), practice (25%) and assignment (35%). Tasks are at most 90 minutes long.
* **Day types:**
  * The first study day of each month starts with a diagnostic.
  * The last study day of each week is a weekly assessment (quiz, coding assignment and code review, English assessment).
  * The last study day of each month is the monthly assessment day (comprehensive test, project review, interview simulation, revision plan).
* **Diagnostics fast-track known topics.** A score of 85 or more gives the topic 40% of its normal time; 70 or more gives 70%.
* **Revision:** spaced repetition at 1, 3, 7, 14 and 30 days, plus weak topics (latest quiz under 70%, or failing practical work).
* **Missed days:**
  * Completed work is stored as snapshots, so history never changes.
  * Unfinished work re-flows forward from today, earlier-month prerequisites first.
  * The daily load never increases; if work overflows, the programme adds extension days.
  * The plan for today is built from records made before today, so it stays stable while you tick tasks off.
* **Availability:** set 0 (day off) or 240–360 minutes for any date in Settings.

## Mastery levels

Not started → Learning → Needs revision → Competent → Interview ready. **Competent** requires a quiz score of at least 70% (or a diagnostic of at least 85) **and** practical evidence: passing exercise tests, or a completed assignment or milestone. **Interview ready** additionally requires a score of at least 85% and either a code review of 80 or more, a mock-interview score of 75 or more, or two quiz attempts of 85% or more.

## Security

* Single-user accounts with bcrypt (cost 12) password hashes and a signed HS256 session JWT in an httpOnly, SameSite=Lax cookie. The session is checked in middleware **and** again in every API handler.
* Every query is scoped by `userId`; updates and deletes use `updateMany`/`deleteMany` with `{ id, userId }` to prevent IDOR. All bodies are validated with Zod.
* Login is throttled (5 failures lock out for 5 minutes, per process). Security headers are set, and the `x-powered-by` header is off.
* **Student code never runs on the server.** It runs in a dedicated browser Web Worker with no DOM and network APIs removed, and is terminated after 5 seconds. The server only stores the code and checks the reported test counts against the exercise definition.
* Quiz answers are never sent to the browser before submission, and grading happens on the server.
* Mermaid renders with `securityLevel: "strict"`, and AI output is rendered with a safe Markdown renderer (no HTML injection).

## Honesty constraints built in

* The profile contains only resume data. Nothing is invented, the language levels say "not assessed / not started", and the resume analyser flags any achievement that has no evidence.
* The English course says clearly that it is practice material and does not certify a level.
* **Visa and salary:** no thresholds or rules are hard-coded. The official pages could not be fetched automatically when this was built (bot protection), so every source shows "Not yet verified" until you read it and record the date and your notes. B1 within 10 months is presented as an ambitious target; the schedule extends if the assessments show it is needed. No job or visa is guaranteed.
* The AI instructor is told it cannot message or monitor you in the background.

## Project structure

```
prisma/schema.prisma        data model (22 models) + migrations
src/content/                curriculum (10 months, 160+ topics), exercises, English course,
                            system design problems, interview bank, career/visa sources, profile
src/lib/schedule/           scheduling engine + date helpers
src/lib/services/plan.ts    DB → engine bridge (progress, diagnostics, weak topics, mastery)
src/lib/ai/                 provider abstraction + instructor prompts
src/lib/                    auth, API wrapper, validation, quiz grading, SRS, static review, CV builder
src/app/api/                REST endpoints (all authenticated except auth/health)
src/app/(app)/              application pages
tests/                      engine, exercise-correctness, unit and DB integration tests
```

See [DEPLOYMENT.md](DEPLOYMENT.md) for production deployment.

