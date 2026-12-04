/**
 * Browser smoke test: visits every page in headless Chromium, exercises the main
 * interactions and fails on any console error, uncaught exception or failed request.
 *
 * Uses a temporary user (deleted afterwards) — your real account is never touched.
 * Usage: start the app (npm run build && npm start), then:  npx tsx e2e/browser-check.ts [baseUrl]
 */
import { chromium, type Page } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { readFileSync } from "node:fs";
import { SignJWT } from "jose";
import { DEFAULT_PROFILE } from "../src/content/profile";
import { prettyDate } from "../src/lib/schedule/dates";

const BASE = process.argv[2] ?? "http://localhost:3000";
for (const line of readFileSync(".env", "utf8").split("\n")) {
  const m = /^([A-Z_]+)="?([^"]*)"?\s*$/.exec(line.trim());
  if (m && !process.env[m[1]!]) process.env[m[1]!] = m[2]!;
}
const prisma = new PrismaClient();

type Problem = { page: string; kind: string; text: string };
const problems: Problem[] = [];
let current = "";

function watch(page: Page) {
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push({ page: current, kind: "console.error", text: msg.text().slice(0, 300) });
  });
  page.on("pageerror", (err) => problems.push({ page: current, kind: "uncaught", text: `${err.name}: ${err.message}`.slice(0, 300) }));
  page.on("response", (res) => {
    const url = res.url();
    if (res.status() >= 500 && url.startsWith(BASE)) problems.push({ page: current, kind: `HTTP ${res.status()}`, text: url });
  });
}

async function visit(page: Page, path: string, action?: (p: Page) => Promise<void>) {
  current = path;
  const res = await page.goto(BASE + path, { waitUntil: "networkidle", timeout: 90000 });
  if (!res || res.status() >= 400) problems.push({ page: path, kind: `HTTP ${res?.status()}`, text: "page load" });
  if (action) {
    try {
      await action(page);
      await page.waitForLoadState("networkidle");
    } catch (e) {
      problems.push({ page: path, kind: "interaction", text: e instanceof Error ? e.message.split("\n")[0]! : String(e) });
      const body = (await page.locator("main").innerText().catch(() => "")).slice(0, 400).replace(/\n+/g, " | ");
      problems.push({ page: path, kind: "page text at failure", text: body });
    }
  }
  process.stdout.write(".");
}

async function main() {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  // start 3 days ago with nothing ticked: those days are "missed" and their topics must move forward
  const started = new Date(Date.parse(`${today}T00:00:00Z`) - 3 * 86400000).toISOString().slice(0, 10);
  const user = await prisma.user.create({
    data: {
      email: `browser-check-${Date.now()}@example.test`, passwordHash: "x",
      profile: { create: { ...DEFAULT_PROFILE } },
      settings: { create: { programStart: started, dailyMinutes: 300, restDay: -1 } }, // no rest day: "today" is always a study day
    },
  });
  const token = await new SignJWT({ sub: user.id }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("1h").sign(new TextEncoder().encode(process.env.SESSION_SECRET!));
  const browser = await chromium.launch();
  try {
    for (const theme of ["light", "dark"] as const) {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
      await ctx.addCookies([{ name: "gita_session", value: token, url: BASE }]);
      await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
      const page = await ctx.newPage();
      watch(page);
      console.log(`\n[${theme}]`);

      await visit(page, "/dashboard", async (p) => {
        // outside the calendar popup, links open in the SAME tab (no new tab)
        const link = p.locator('main a[href^="/"]:not([href^="/dashboard"])').first();
        const href = await link.getAttribute("href");
        let opened = false;
        const onPage = () => { opened = true; };
        p.context().on("page", onPage);
        await link.click();
        await p.waitForURL((u) => u.pathname !== "/dashboard", { timeout: 15000 });
        await p.waitForTimeout(500);
        p.context().off("page", onPage);
        if (opened) problems.push({ page: current, kind: "same-tab", text: `dashboard link ${href} opened a new tab` });
      });
      await visit(page, "/calendar", async (p) => {
        const dialog = p.getByRole("dialog");
        // full-width grid: nothing open until a date is clicked
        await p.getByRole("button", { name: "Open today" }).waitFor({ timeout: 30000 });
        if (await dialog.count()) problems.push({ page: current, kind: "render", text: "popup open before any click" });
        // a past, unticked day shows "Missed" and where its topics moved to
        await p.locator(`button[aria-label^="${prettyDate(started)}"]`).first().click();
        await dialog.getByText(/Not ticked → moved to/).first().waitFor({ timeout: 15000 });
        await p.keyboard.press("Escape");
        await dialog.waitFor({ state: "detached", timeout: 5000 });
        // today: missed topics are carried in and marked
        await p.getByRole("button", { name: "Open today" }).click();
        await dialog.getByText("Topics to cover").first().waitFor({ timeout: 30000 });
        if (!(await dialog.getByText(/moved from/).count())) problems.push({ page: current, kind: "render", text: "today shows no topics moved in from missed days" });
        const box = dialog.getByRole("checkbox", { name: /^Mark .* as learned$/ }).first();
        if (await box.count()) {
          await box.click();
          if (!(await box.isChecked())) problems.push({ page: current, kind: "interaction", text: "calendar tick not immediate" });
          await p.waitForTimeout(2500);
          if (!(await box.isChecked())) problems.push({ page: current, kind: "interaction", text: "calendar tick not saved" });
          await box.click();
          await p.waitForTimeout(2500);
          if (await box.isChecked()) problems.push({ page: current, kind: "interaction", text: "calendar untick not saved" });
        } else problems.push({ page: current, kind: "render", text: "no topics on today in calendar" });
        await dialog.getByRole("button", { name: /Start quiz/ }).click();
        await dialog.locator('input[type="radio"]').first().waitFor({ timeout: 15000 });
        // links to a different route must open in a NEW tab; the calendar stays where it is
        const [popup] = await Promise.all([
          p.context().waitForEvent("page", { timeout: 15000 }),
          dialog.getByRole("link", { name: /Open lesson/ }).first().click(),
        ]);
        await popup.waitForLoadState("domcontentloaded");
        if (!/\/lessons\//.test(popup.url())) problems.push({ page: current, kind: "new-tab", text: `new tab opened ${popup.url()}` });
        if (!/\/calendar/.test(p.url())) problems.push({ page: current, kind: "new-tab", text: `calendar tab navigated away to ${p.url()}` });
        await popup.close();
        // hours picker: 6h → extra-time section appears (extra English first); then reset to default
        await dialog.getByRole("button", { name: "6h", exact: true }).click();
        await dialog.getByText(/Extra time: 2 h/).first().waitFor({ timeout: 20000 });
        if (!(await dialog.getByText(/Extra English speaking/).count())) problems.push({ page: current, kind: "render", text: "extra time does not start with English speaking" });
        await dialog.getByRole("button", { name: /Reset to default/ }).click();
        await p.waitForTimeout(2500);
        if (!(await dialog.getByText("English speaking (daily)").count())) problems.push({ page: current, kind: "render", text: "no English drill on the selected day" });
        // next day inside the popup: future day, mark done early then undo
        await dialog.getByRole("button", { name: "Next day" }).click();
        const fut = dialog.getByRole("checkbox", { name: /^Mark .* as learned$/ }).first();
        if (await fut.count()) {
          await fut.click();
          await dialog.getByText(/done early/).first().waitFor({ timeout: 15000 });
          await fut.click();
          await p.waitForTimeout(2000);
        }
        // backdrop click closes
        await p.mouse.click(5, 5);
        await dialog.waitFor({ state: "detached", timeout: 5000 });
        await p.getByRole("button", { name: "Next month" }).click();
        await p.locator('button[aria-label*="Upcoming"]').first().waitFor({ timeout: 30000 });
      });
      // select text → toolbar (Listen / Translate / Ask AI / Highlight / Copy / Note) → Ask AI drawer
      await visit(page, "/lessons/js-call-stack", async (p) => {
        const selectFirstParagraph = () => p.evaluate(() => {
          const el = Array.from(document.querySelectorAll("main p")).find((x) => (x.textContent ?? "").length > 40)!;
          const r = document.createRange(); r.selectNodeContents(el);
          const s = window.getSelection()!; s.removeAllRanges(); s.addRange(r);
          document.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
          return el.textContent!.trim();
        });
        await selectFirstParagraph();
        const bar = p.getByRole("toolbar", { name: /Selected text tools/ });
        await bar.waitFor({ timeout: 5000 });
        for (const name of [/Translate|हिंदी/, /Ask AI/, /Highlight/, /Copy/, /Note/]) if (!(await bar.getByRole("button", { name }).count())) problems.push({ page: current, kind: "render", text: `toolbar missing ${name}` });
        await bar.getByRole("button", { name: /Highlight/ }).click();
        await p.waitForTimeout(500);
        const hasHl = await p.evaluate(() => !!(globalThis as unknown as { CSS: { highlights: Map<string, unknown> } }).CSS.highlights?.has("user-hl"));
        if (!hasHl) problems.push({ page: current, kind: "interaction", text: "highlight was not applied" });
        await p.reload({ waitUntil: "networkidle" });           // highlight survives reload
        await p.waitForTimeout(500);
        if (!(await p.evaluate(() => !!(globalThis as unknown as { CSS: { highlights: Map<string, unknown> } }).CSS.highlights?.has("user-hl"))))
          problems.push({ page: current, kind: "interaction", text: "highlight lost after reload" });
        await selectFirstParagraph();
        await bar.getByRole("button", { name: /Remove/ }).click();  // toggle off
        await selectFirstParagraph();
        await bar.getByRole("button", { name: /Ask AI/ }).click();
        const drawer = p.getByRole("complementary", { name: /Ask AI/ });
        await drawer.waitFor({ timeout: 5000 });
        await drawer.getByText(/Selected text/).waitFor();
        await drawer.getByText(/What do you want to know|AI is not set up yet/).first().waitFor({ timeout: 10000 });
        if (await drawer.getByText("What do you want to know about this?").count()) {
          if ((await drawer.getByRole("button", { name: /diagram/ }).count()) === 0) problems.push({ page: current, kind: "render", text: "no default questions in Ask AI drawer" });
          // with a test key the request reaches OpenAI and must come back as a readable message (answer or key error)
          await drawer.getByRole("button", { name: /practical example/ }).click();
          await drawer.locator("p.text-bad, .prose-lite").first().waitFor({ timeout: 60000 });
        }
        await p.keyboard.press("Escape");
        await drawer.waitFor({ state: "detached", timeout: 5000 });
      });
      await visit(page, "/flashcards", async (p) => {
        await p.getByRole("link", { name: /Month 1:/ }).first().click();
        await p.getByRole("button", { name: /Show answer/ }).first().click();
        await p.getByRole("button", { name: /Listen to answer/ }).first().waitFor({ timeout: 10000 });
        await p.getByRole("button", { name: /Good \(3\)/ }).click();
        await p.getByText(/1 done/).waitFor({ timeout: 15000 });
        await p.getByRole("button", { name: "Browse all" }).click();
        await p.getByRole("button", { name: "Show all answers" }).click();
        if (!(await p.locator(".important-note").count())) problems.push({ page: current, kind: "render", text: "no yellow important cards in browse view" });
        // listen button must not throw even without installed voices (headless)
        await p.getByRole("button", { name: /Question/ }).first().click();
        await p.waitForTimeout(300);
      });
      await visit(page, "/flashcards?topics=js-closures", async (p) => {
        await p.getByText(/What is .*Closures/i).first().waitFor({ timeout: 15000 });
      });
      // Hindi interface: switch, check nav + calendar + flashcards text, switch back
      await visit(page, "/calendar", async (p) => {
        await p.getByRole("button", { name: "हिंदी", exact: true }).first().click();
        await p.getByRole("link", { name: "पढ़ाई कैलेंडर" }).waitFor({ timeout: 10000 });
        await p.getByText("तारीख खोलें").waitFor();
        await p.getByRole("button", { name: "आज खोलें" }).click();
        await p.getByRole("dialog").getByText(/पढ़ने वाले टॉपिक/).waitFor({ timeout: 15000 });
        await p.getByRole("dialog").getByRole("button", { name: /सुनें/ }).first().waitFor();
        await p.keyboard.press("Escape");
        await p.getByRole("button", { name: /पेज सुनें/ }).waitFor();
        await p.getByRole("button", { name: "पुरुष", exact: false }).first().click();
        // lesson explained in Hindi (pre-translated), with switch back to English
        await p.goto(`${BASE}/lessons/js-call-stack`, { waitUntil: "networkidle" });
        await p.getByRole("button", { name: /समझ गया/ }).click();
        await p.getByText("Google Translate से अनुवाद", { exact: false }).first().waitFor({ timeout: 15000 });
        await p.getByText("यह कैसे काम करता है").first().waitFor();
        if (!(await p.getByText(/संरचना है जो ट्रैक करती है/).count())) problems.push({ page: current, kind: "render", text: "deep lesson not shown in Hindi" });
        await p.getByRole("button", { name: "English", exact: true }).first().click();
        await p.getByText(/is a LIFO structure/).first().waitFor({ timeout: 10000 });
        await p.getByRole("button", { name: "EN", exact: true }).click();
        await p.getByRole("link", { name: "Study calendar" }).waitFor({ timeout: 10000 });
      });
      await visit(page, "/english?drill=3", async (p) => {
        await p.getByText("Drill 3: Past tense").waitFor({ timeout: 15000 });
        await p.getByRole("button", { name: /Repeated 0\/3/ }).first().click();
        await p.locator("textarea").first().fill("Yesterday I worked on the login page and fixed a bug in the payment flow. Then I deployed it.");
        await p.getByRole("button", { name: /Save drill/ }).click();
        await p.getByRole("button", { name: "Saved ✓" }).waitFor({ timeout: 15000 });
        await p.getByRole("tab", { name: "Speaking notes" }).click();
        await p.getByText("Pronunciation tips for Hindi speakers").waitFor();
        await p.getByRole("button", { name: /Save to my Notes|Update in my Notes/ }).click();
        await p.getByText(/Saved to your Notes|Updated in your Notes/).waitFor({ timeout: 15000 });
      });
      await visit(page, "/today", async (p) => {
        const box = p.locator('input[type="checkbox"]').first();
        if (await box.count()) {
          await box.click();
          if (!(await box.isChecked())) problems.push({ page: current, kind: "interaction", text: "checkbox did not tick immediately" });
          await p.waitForTimeout(1200);
          if (!(await box.isChecked())) problems.push({ page: current, kind: "interaction", text: "tick was not saved" });
          await box.click();
          await p.waitForTimeout(1200);
        }
        await p.getByRole("button", { name: "Start study" }).click();
        await p.waitForTimeout(500);
        await p.getByRole("button", { name: /Stop/ }).click();
      });
      await visit(page, "/schedule", async (p) => { await p.getByRole("tab", { name: /Original plan/ }).click(); await p.waitForFunction(() => /Programme week 1[\s\S]*Day 1/.test(document.querySelector("main")?.textContent ?? ""), null, { timeout: 60000 }); });
      await visit(page, `/schedule/${today}`);
      await visit(page, "/timetable", async (p) => { await p.getByRole("button", { name: /Next week/ }).click(); });
      await visit(page, "/curriculum");
      await visit(page, "/lessons/js-closures", async (p) => {
        // explanation step: yellow "Important" box + listen buttons
        await p.locator(".important-note").first().waitFor({ timeout: 10000 });
        if (!(await p.getByRole("button", { name: /Listen/ }).count())) problems.push({ page: current, kind: "render", text: "no Listen button on lesson" });
        await p.getByRole("button", { name: /I understood/ }).click();
        // deep dive: "Common mistakes" section is shown in a yellow box
        await p.locator(".important-note", { hasText: "Common mistakes" }).first().waitFor({ timeout: 10000 });
        // Step 2: static deep dive (no AI needed) must show highlighted code
        await p.locator(".code-block").first().waitFor({ timeout: 10000 });
        const kw = await p.locator(".code-block .hljs-keyword").count();
        if (!kw) problems.push({ page: current, kind: "render", text: "deep dive code is not syntax-highlighted" });
        if (!(await p.getByText("Interview answer").count())) problems.push({ page: current, kind: "render", text: "deep dive missing interview answer" });
        if (theme === "light") console.log(`  closures deep dive: ${await p.locator(".code-block").count()} code blocks, ${kw} highlighted keywords`);
        await p.getByRole("button", { name: /Next: terminology/ }).click();
        await p.getByRole("button", { name: /^Next$/ }).click();          // → practical example
        await p.locator(".code-block").first().waitFor({ timeout: 10000 });
        // Assignment without AI → model answer + self-check
        await p.getByRole("button", { name: /6\. Assignment/ }).click();
        await p.locator("textarea").fill("A closure is a function that remembers variables from its lexical scope, e.g. a counter factory.");
        await p.getByRole("button", { name: /Save answer|Submit for review/ }).click();
        await p.getByText(/Model answer to compare|Instructor/).first().waitFor({ timeout: 15000 });
        await p.getByRole("button", { name: /Quiz & evaluation/ }).click();
        await p.locator('input[type="radio"]').first().check();
        await p.getByRole("button", { name: /Submit/ }).click();
        await p.getByText(/Correct\.|Incorrect\./).first().waitFor();
      });
      await visit(page, "/lessons/js-var-let-const", async (p) => {
        const inline = await p.locator(".inline-code").count();
        if (!inline) problems.push({ page: current, kind: "render", text: "backticks in theory not rendered as code" });
        await p.getByRole("button", { name: /I understood/ }).click();
        if (!(await p.locator("table.md-table").count())) problems.push({ page: current, kind: "render", text: "comparison table not rendered" });
      });
      await visit(page, "/lessons/sd-ex-url-shortener", async (p) => {
        await p.getByRole("button", { name: /I understood/ }).click();
        await p.locator("svg").first().waitFor({ timeout: 15000 });          // mermaid architecture diagram rendered
      });
      await visit(page, "/instructor?topic=dsa-graphs", async (p) => {
        await p.getByText("Offline study mode").waitFor({ timeout: 15000 });
        await p.locator(".code-block").first().waitFor({ timeout: 15000 });
      });
      await visit(page, "/lessons/en-e3-01-present-perfect", async (p) => {
        await p.getByRole("link", { name: /full interactive lesson/i }).waitFor({ timeout: 15000 });
        await p.getByRole("button", { name: /2\. Deep dive/ }).click();
        if (!(await p.locator("table.md-table").count())) problems.push({ page: current, kind: "render", text: "English lesson rule table not rendered" });
      });
      await visit(page, "/lessons/sql-cte-subquery-window", async (p) => {
        await p.getByRole("button", { name: /2\. Deep dive/ }).click();
        await p.locator(".code-block .hljs-keyword").first().waitFor({ timeout: 10000 });   // SQL highlighted
        await p.getByRole("button", { name: /4\. Practical example/ }).click();
      });
      await visit(page, "/playground", async (p) => {
        await p.getByRole("button", { name: /Run/ }).click();
        await p.getByText("3 microtask").waitFor({ timeout: 10000 });
      });
      await visit(page, "/assignments?exercise=ex-two-sum", async (p) => {
        await p.waitForTimeout(1500);
        await p.getByRole("button", { name: /Run tests/ }).click();
        await p.getByText(/Tests: \d+\/3 passed/).waitFor({ timeout: 10000 });
        await p.getByRole("button", { name: /Show hint/ }).click();
      });
      await visit(page, "/code-review");
      await visit(page, "/quiz", async (p) => {
        await p.getByRole("button", { name: /Start quiz/ }).click();
        await p.locator('input[type="radio"]').first().waitFor();
      });
      await visit(page, "/revision");
      await visit(page, "/interview-bank", async (p) => { await p.getByText("Explain closures").click(); await p.getByText("Reveal key points").click(); });
      await visit(page, "/system-design", async (p) => {
        await p.locator(".code-block, svg").first().waitFor({ timeout: 10000 });
        await p.getByRole("tab", { name: /Foundations/ }).click();
      });
      await visit(page, "/diagrams", async (p) => { await p.getByRole("button", { name: /Sequence template/ }).click(); await p.locator("svg").first().waitFor({ timeout: 10000 }); });
      await visit(page, "/projects");
      // Hindi → English course: overview, one lesson (mistakes, typed speaking check, quiz) and the study plan
      await visit(page, "/english/course", async (p) => { await p.getByText(/English from basic to fluent|बेसिक से धाराप्रवाह/).first().waitFor({ timeout: 15000 }); });
      await visit(page, "/english/course/e1-02-introduce", async (p) => {
        await p.locator("#step-mistakes").waitFor({ timeout: 15000 });
        await p.locator("#step-speak input").fill("Hi, I'm Vishesh. I'm from India.");
        await p.locator("#step-speak").getByRole("button", { name: /Check|जाँचें/ }).click();
        await p.locator("#step-speak [role=status]").waitFor({ timeout: 5000 });
        const qs = p.locator("#step-quiz li");
        for (let k = 0; k < (await qs.count()); k++) await qs.nth(k).locator("button").first().click();
        await p.locator("#step-quiz [role=status]").waitFor({ timeout: 5000 });
      });
      await visit(page, "/english/course/plan", async (p) => {
        const save = p.getByRole("button", { name: /Save my plan|मेरा प्लान सेव करें/ });
        if (await save.count()) await save.click();          // first run creates the plan; later runs reuse it
        await p.getByText(/Coming up|आगे का प्लान/).waitFor({ timeout: 15000 });
      });
      await visit(page, "/english", async (p) => { await p.getByRole("tab", { name: /History/ }).click(); });
      await visit(page, "/mock-interview", async (p) => { await p.getByRole("button", { name: /Start interview/ }).click(); await p.getByRole("button", { name: /Reveal key points/ }).click(); });
      await visit(page, "/progress");
      await visit(page, "/skill-gap?month=1");
      await visit(page, "/assessments");
      await visit(page, "/career");
      await visit(page, "/profile", async (p) => { await p.getByRole("tab", { name: /Introductions/ }).click(); });
      await visit(page, "/resume-analyzer");
      await visit(page, "/cv", async (p) => { await p.getByRole("button", { name: /Generate from profile/ }).click(); await p.getByRole("tab", { name: /LinkedIn profile/ }).click(); });
      await visit(page, "/cover-letter", async (p) => { await p.getByRole("button", { name: /Generate from profile/ }).click(); });
      await visit(page, "/jobs", async (p) => { await p.getByRole("button", { name: /Add application/ }).click(); });
      await visit(page, "/visa");
      await visit(page, "/notes", async (p) => { await p.getByRole("button", { name: /New note/ }).click(); });
      await visit(page, "/settings", async (p) => {
        await p.getByText(/Language & voice/).waitFor({ timeout: 10000 });
        await p.getByRole("button", { name: /Test Hindi/ }).click();
      });
      // mobile layout: menu opens
      await page.setViewportSize({ width: 390, height: 800 });
      await visit(page, "/today", async (p) => { await p.getByRole("button", { name: /Open menu/ }).click(); });
      await ctx.close();
    }
  } finally {
    await browser.close();
    await prisma.user.delete({ where: { id: user.id } });
    await prisma.$disconnect();
  }
  const unique = [...new Map(problems.map((p) => [`${p.page}|${p.kind}|${p.text}`, p])).values()];
  console.log(`\n\n${unique.length} problem(s)`);
  for (const p of unique) console.log(`- [${p.page}] ${p.kind}: ${p.text}`);
  process.exit(unique.length ? 1 : 0);
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
