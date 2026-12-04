<!-- topic: test-unit-integration -->
### How it works
Test पिरामिड: कई तेज़ unit tests (शुद्ध तर्क, नकली के साथ सेवाएँ), कम integration tests (वास्तविक DB/HTTP), बहुत कम **E2E** tests (पूर्ण browser प्रवाह)।
- जेस्ट और Vitest एक API (`describe`, `it`, `expect`, `vi.fn`/`jest.fn`) साझा करते हैं; Vitest, Vite/ESM/TypeScript के साथ तेज़ है।
- Test युगल: *stub* (returns डिब्बाबंद डेटा), *mock* (कॉल सत्यापित करता है), *spy* (एक वास्तविक function लपेटता है), *fake* (हल्के वजन का कार्यान्वयन, उदाहरण के लिए इन-मेमोरी repository)।
- संरचना: **Arrange – Act – Assert**। Test व्यवहार और edge cases, निजी कार्यान्वयन नहीं।
- कवरेज (पंक्तियाँ/branches) अप्रयुक्त कोड दिखाता है; यह एक संकेत है, लक्ष्य नहीं.

### Syntax
~~~typescript
import { describe, it, expect, vi, beforeEach } from "vitest";

describe("calculateTotal", () => {
  it("applies 19% VAT", () => {
    // Arrange
    const items = [{ price: 100, qty: 2 }];
    // Act
    const total = calculateTotal(items, { vat: 0.19 });
    // Assert
    expect(total).toBe(238);
  });
  it.each([[[], 0], [[{ price: 10, qty: 0 }], 0]])("handles edge case %#", (items, expected) => {
    expect(calculateTotal(items, { vat: 0.19 })).toBe(expected);
  });
});
~~~

### Examples
**1. Mocking एक बाहरी dependency**
~~~typescript
it("sends a confirmation email after booking", async () => {
  const mailer = { send: vi.fn().mockResolvedValue(undefined) };
  const repo = new InMemoryBookingRepo();
  const service = new BookingService(repo, mailer);

  await service.create({ roomId: "r1", from: d("2026-03-01"), to: d("2026-03-03"), email: "a@b.de" });

  expect(mailer.send).toHaveBeenCalledOnce();
  expect(mailer.send).toHaveBeenCalledWith(expect.objectContaining({ to: "a@b.de", template: "booking-confirmed" }));
});
~~~

**2. Fake timers**
~~~typescript
it("debounce fires once after 300 ms", () => {
  vi.useFakeTimers();
  const fn = vi.fn();
  const d = debounce(fn, 300);
  d(); d(); d();
  vi.advanceTimersByTime(299);
  expect(fn).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(fn).toHaveBeenCalledTimes(1);
  vi.useRealTimers();
});
~~~

**3. Coverage configuration**
~~~typescript
// vitest.config.ts
export default defineConfig({ test: { coverage: { provider: "v8", reporter: ["text", "html"], thresholds: { lines: 80, branches: 70 } } } });
// npx vitest run --coverage
~~~

### When to use
- Unit tests व्यावसायिक तर्क और उपयोगिताओं के लिए; integration tests के लिए API endpoints, DB प्रश्न और लेख; प्रत्येक धक्का पर CI में सब चलाएँ।

### Benefits
- सुरक्षित refactoring, प्रलेखित व्यवहार, कम प्रतिगमन, तेज़ QA (आपका 50% QA समय का दावा)।

### Common mistakes
- Mocking सब कुछ (tests पास, production फेल), testing कार्यान्वयन विवरण, mutable state को tests के बीच साझा किया गया, अर्थहीन दावों के साथ 100% कवरेज का पीछा किया गया।

### Interview answer
"मैं test पिरामिड का पालन करता हूं: व्यापार तर्क के लिए कई तेज unit tests का उपयोग नकली या mocks सीमाओं पर, integration tests वास्तविक के विरुद्ध database के लिए endpoints और अनुमतियों के लिए, और कुछ E2E tests महत्वपूर्ण प्रवाह के लिए। Tests अरेंज-एक्ट-एसर्ट का पालन करें, कवर करें edge cases, और CI में चलाएं; I अंतराल खोजने के लिए कवरेज का उपयोग करें, लक्ष्य के रूप में नहीं।"

<!-- topic: test-e2e-playwright -->
### How it works
नाटककार वास्तविक browsers (Chromium, Firefox, WebKit) से test उपयोगकर्ता प्रवाह को पूरा करता है।
- ऑटो-वेटिंग वाले लोकेटर: `getByRole`, `getByLabel`, `getByText`, `getByTestId`।
- वेब-प्रथम दावे का समय समाप्त होने तक पुनः प्रयास करें: `await expect(locator).toBeVisible()`।
- अलगाव: प्रत्येक test को एक ताज़ा browser context मिलता है; API/DB के माध्यम से बीज डेटा; `storageState` के साथ लॉगिन का पुन: उपयोग करें।
- **Debugging**: `--ui` मोड, ट्रेस व्यूअर (DOM स्नैपशॉट, नेटवर्क, प्रति चरण कंसोल), विफलता पर स्क्रीनशॉट/वीडियो।
- **API testing** `request` स्थिरता के माध्यम से। परतदार tests समय की धारणाओं, साझा किए गए डेटा या ऑर्डर निर्भरता से आते हैं - पुनः प्रयास जोड़ने के बजाय कारण को ठीक करें।

### Syntax
~~~typescript
import { test, expect } from "@playwright/test";

test("user creates a booking", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("test@example.test");
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("link", { name: "New booking" }).click();
  await page.getByLabel("Room").selectOption("101");
  await page.getByRole("button", { name: "Book" }).click();
  await expect(page.getByRole("status")).toHaveText(/booking confirmed/i);
});
~~~

### Examples
**1. Reusing authentication**
~~~typescript
// global-setup: log in once and save cookies
test("authenticate", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(process.env.E2E_USER!);
  await page.getByLabel("Password").fill(process.env.E2E_PASS!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.context().storageState({ path: "e2e/.auth/user.json" });
});
// playwright.config.ts: use: { storageState: "e2e/.auth/user.json" }
~~~

**2. विफलता पर निशान के साथ कॉन्फिग + CI**
~~~typescript
export default defineConfig({
  testDir: "e2e",
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: "http://localhost:3000", trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: { command: "npm run start", url: "http://localhost:3000/api/health", reuseExistingServer: !process.env.CI },
});
~~~

**3. API test + mocking धीमी गति से backend**
~~~typescript
test("shows error when API fails", async ({ page }) => {
  await page.route("**/api/bookings", (route) => route.fulfill({ status: 500, body: "{}" }));
  await page.goto("/bookings");
  await expect(page.getByRole("alert")).toContainText("Could not load");
});
test("health endpoint", async ({ request }) => {
  expect((await request.get("/api/health")).ok()).toBeTruthy();
});
~~~
यह एप्लिकेशन अपना स्वयं का Playwright browser चेक (`e2e/browser-check.ts`) भेजता है जो प्रत्येक पृष्ठ पर जाता है और कंसोल त्रुटियों पर विफल रहता है।

### When to use
- महत्वपूर्ण यात्राएँ: साइनअप/लॉगिन, चेकआउट/बुकिंग, अनुमतियाँ, भुगतान; धूम्रपान tests के बाद deployment।

### Benefits
- एकीकरण पकड़ता है bugs unit tests नहीं कर सकता; प्रतिलिपि प्रस्तुत करने योग्य bug अंशों के साथ रिपोर्ट।

### Common mistakes
- `page.waitForTimeout(3000)` सोता है, CSS-स्टाइल से बंधे चयनकर्ता लोकेटर, tests एक-दूसरे के डेटा पर निर्भर करते हैं, बहुत सारे E2E tests (धीमा सूट)।

### Interview answer
"मैं छोटी set महत्वपूर्ण यात्राओं के लिए Playwright का उपयोग करता हूं। Tests वेब-फर्स्ट दावे के साथ भूमिका- और लेबल-आधारित लोकेटर का उपयोग करता हूं जो ऑटो-प्रतीक्षा करता है, प्रत्येक test अपना स्वयं का डेटा बीज करता है, और लॉगिन state को स्टोरेजस्टेट के साथ पुन: उपयोग किया जाता है। CI में मैं विफलता पर निशान और स्क्रीनशॉट रखता हूं, और I जोड़ने के बजाय गैर-निर्धारणवाद को हटाकर परतदार tests को ठीक करता हूं पुनः प्रयास करें।"

<!-- topic: git-workflow -->
### How it works
- Branching रणनीतियाँ: ट्रंक-आधारित (अल्पकालिक branches, merge से `main` दैनिक, फीचर फ़्लैग) - आधुनिक टीमों में आम; **GitHub flow** (फ़ीचर branch → PR → मुख्य → परिनियोजन); **GitFlow** (विकसित/रिलीज़/हॉटफ़िक्स branches - संस्करणबद्ध रिलीज़ के लिए भारी)।
- **Pull requests**: छोटा, केंद्रित, विवरण के साथ, लिंक किया हुआ टिकट, tests, UI के लिए स्क्रीनशॉट।
- **Merge बनाम रिबेस**: merge keeps history as it happened (merge commits); rebase rewrites your commits on top of the target (linear history). **Never rebase commits others already pulled.**
- **Code review**: शुद्धता, सुरक्षा, tests, पठनीयता, नामकरण, स्थिरता - दयालु और विशिष्ट टिप्पणियाँ।
- बचाव उपकरण: `git reflog`, `git revert` (साझा पर सुरक्षित पूर्ववत करें branches), `git bisect` (खराब खोजें commit), `git stash`।

### Syntax
~~~bash
git switch -c feature/booking-filters
git add -p                                   # stage hunks interactively-reviewed
git commit -m "feat(bookings): filter by status"
git fetch origin && git rebase origin/main   # update your branch (before sharing)
git push -u origin feature/booking-filters
~~~

### Examples
**1. किसी विवाद का समाधान**
~~~text
<<<<<<< HEAD (your branch)
const PAGE_SIZE = 20;
=======
const PAGE_SIZE = 50;
>>>>>>> origin/main
~~~
~~~bash
# edit the file to the correct final content, then:
git add src/config.ts
git rebase --continue        # or: git commit (when merging)
git rebase --abort           # escape hatch
~~~

**2. गलतियों से उबरना**
~~~bash
git reflog                          # find the commit before the bad reset
git reset --hard HEAD@{2}           # go back (local branch only!)
git revert a1b2c3d                  # undo a pushed commit with a new commit
git bisect start; git bisect bad; git bisect good v1.4.0   # binary search for the bug
~~~

**3. पारंपरिक commits + PR टेम्पलेट**
~~~text
feat(auth): add refresh token rotation
fix(bookings): prevent double booking with exclusion constraint
docs: add OpenAPI examples

## What / Why        ## How to test        ## Screenshots        ## Checklist: tests ✓ docs ✓
~~~

### When to use
- प्रत्येक टीम प्रोजेक्ट; समीक्षकों का समय मूल्यवान है - PRs को ~400 पंक्तियों से नीचे रखें।

### Benefits
- स्वच्छ इतिहास, आसान समीक्षा, त्वरित पुनर्प्राप्ति, टिकट से commit तक पता लगाने की क्षमता।

### Common mistakes
- विशाल PRs, बलपूर्वक साझा किया गया branches, रहस्य प्रकट करना या `node_modules`, अस्पष्ट संदेश ("fix stuff")।

### Interview answer
"मैं अल्पकालिक branches और छोटे pull requests के साथ ट्रंक-आधारित विकास को प्राथमिकता देता हूं जिसमें tests और एक स्पष्ट विवरण शामिल है। मैं PR खोलने से पहले अपने खुद के branch को मुख्य पर दोबारा आधारित करता हूं, लेकिन साझा इतिहास को कभी भी दोबारा आधार नहीं बनाता; साझा किए गए branches पर I को पूर्ववत करें। मैं दोनों परिवर्तनों को समझकर विवादों को हल करता हूं, और I जब चीजें गलत हो जाती हैं तो रिफ्लॉग और बाइसेक्ट का उपयोग करता हूं।"

<!-- topic: agile-docs -->
### How it works
- स्क्रम: निश्चित-लंबाई स्प्रिंट (1-2 सप्ताह); भूमिकाएँ: Product Owner (प्राथमिकताएँ), Scrum Master (process), Developers. Events: स्प्रिंट योजना, दैनिक स्टैंड-अप (15 मिनट: कल, आज, ब्लॉकर्स), स्प्रिंट समीक्षा (डेमो), पूर्वव्यापी (process में सुधार करें)। कलाकृतियाँ: उत्पाद बैकलॉग, स्प्रिंट बैकलॉग, वेतन वृद्धि।
- कानबन: WIP सीमा के साथ निरंतर प्रवाह।
- जीरा: महाकाव्य → कहानियाँ → कार्य/उप-कार्य; कहानी के बिंदु जटिलता का अनुमान लगाते हैं; बोर्ड स्थिति की कल्पना करते हैं।
- **अच्छी उपयोगकर्ता कहानी**: "As a *customer* I want *to filter bookings by status* so that *I find upcoming trips quickly*" + **acceptance criteria** (Given/When/Then) + definition of done.
- दस्तावेज़ीकरण: README (सेटअप, रन, test), **ADRs** (आर्किटेक्चर निर्णय रिकॉर्ड), API दस्तावेज़, रनबुक (घटनाओं को कैसे संभालें)।

### Syntax
~~~markdown
# ADR 007: Use PostgreSQL exclusion constraint to prevent double bookings
Status: Accepted (2026-05-12)
## Context
Concurrent booking requests caused rare double bookings with check-then-insert logic.
## Decision
Add EXCLUDE USING gist (room_id WITH =, period WITH &&) and map violations to HTTP 409.
## Consequences
+ Correctness enforced by the database, even with multiple app instances.
− Requires btree_gist extension; harder to port to MySQL.
~~~

### Examples
**1. Gherkin में स्वीकृति मानदंड**
~~~gherkin
Feature: Booking filters
  Scenario: Customer filters by status
    Given I have 3 confirmed and 2 cancelled bookings
    When I select the status "confirmed"
    Then I see exactly 3 bookings
    And the URL contains "status=confirmed"
~~~

**2. Runbook snippet**
~~~text
Alert: Booking API 5xx > 2 %
1. Check dashboard "Booking API" – which endpoint? since when? deploy at that time?
2. If last deploy < 30 min → roll back: `kubectl rollout undo deploy/booking-api`
3. Check DB: connections (pg_stat_activity), slow queries, disk.
4. Escalate to on-call DBA after 15 min. Post-mortem within 3 working days (blameless).
~~~

### When to use
- दैनिक टीम जीवन; HR साक्षात्कार में Germany अक्सर पूछा जाता है "अपने Scrum process का वर्णन करें" और "आप जोखिम में स्प्रिंट लक्ष्य को कैसे संभालते हैं?"।

### Benefits
- पूर्वानुमानित डिलीवरी, साझा समझ, याद रखे गए निर्णय (ADRs), तेजी से घटना से निपटना।

### Common mistakes
- प्रबंधक को स्थिति रिपोर्ट के रूप में स्टैंड-अप, स्वीकृति मानदंड के बिना कहानियाँ, दस्तावेज़ीकरण जो कभी अद्यतन नहीं किया जाता है।

### Interview answer
"मैंने Scrum में दो-सप्ताह के स्प्रिंट - योजना, दैनिक स्टैंड-अप, समीक्षा और पूर्वव्यापी - के साथ काम किया है - Jira का उपयोग करते हुए उन कहानियों के साथ जिनमें स्पष्ट स्वीकृति मानदंड हैं। मैं READMEs में सेटअप का दस्तावेजीकरण करता हूं, ADRs के साथ context और परिणाम, और रनबुक में परिचालन ज्ञान, ताकि घटनाओं को कॉल पर कोई भी संभाल सके।"

<!-- topic: linux-ops -->
### How it works
backend इंजीनियरों के लिए लिनक्स आवश्यक:
- **फ़ाइलें और पाठ**: `ls -la`, `cd`, `cat`, `less`, `tail -f`, `grep -rn`, `find`, `du -sh`, `df -h`.
- अनुमतियाँ: `rwx` उपयोगकर्ता/समूह/अन्य के लिए (`chmod 640`, `chown app:app`); ऐप्स को कभी भी रूट के रूप में न चलाएं.
- **Processes**: `ps aux`, `top`/`htop`, `kill -TERM <pid>` (सुंदर) बनाम `kill -KILL` (बल), `systemctl status|restart`, `journalctl -u app -f`।
- नेटवर्क: `ss -tulpn` (सुनने वाले पोर्ट), `curl -v`, `dig`, `ping`, `traceroute`, `nc -zv host 5432`।
- सिग्नल: ऐप्स को **SIGTERM** को शालीनता से बंद करने के लिए संभालना चाहिए (requests समाप्त करें, DB कनेक्शन बंद करें) - Docker/Kubernetes SIGKILL से पहले SIGTERM भेजें।

### Syntax
~~~bash
sudo ss -tulpn | grep 3000          # who listens on port 3000?
journalctl -u booking-api --since "10 min ago" -f
grep -rn "ERROR" /var/log/app/ | tail -50
df -h && du -sh /var/log/* | sort -h | tail
chmod 600 .env && chown app:app .env
~~~

### Examples
**1. Node में शालीन शटडाउन**
~~~typescript
const server = app.listen(3000);
process.on("SIGTERM", () => {
  logger.info("SIGTERM received – shutting down");
  server.close(async () => {          // stop accepting, finish in-flight requests
    await prisma.$disconnect();
    await redis.quit();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();   // force after 10 s
});
~~~

**2. Troubleshooting checklist**
~~~text
Symptom: API slow / down
1. Is the process running?        systemctl status app / docker ps / pm2 ls
2. Is it listening?               ss -tulpn | grep 3000
3. Resources?                     top (CPU, load), free -m (memory, OOM?), df -h (disk full?)
4. Logs?                          journalctl -u app -n 200 / docker logs --tail 200
5. Dependencies reachable?        nc -zv db-host 5432, redis-cli ping
6. Recent changes?                deploy history, config changes
~~~

### When to use
- Deployments पर VMs (EC2), debugging containers, ऑन-कॉल घटनाएं।

### Benefits
- production debugging में स्वतंत्रता - "आप build इसे, आप इसे चलाते हैं" संस्कृति वाली German टीमों में अत्यधिक महत्व दिया जाता है।

### Common mistakes
- `chmod 777`, रूट के रूप में चल रहा है, `kill -9` पहले उपाय के रूप में, डिस्क स्थान को अनदेखा कर रहा है (logs डिस्क को भर रहा है)।

### Interview answer
"समस्या निवारण के लिए I जांचें कि क्या process चलता है और सुनता है, फिर संसाधन - CPU, memory, डिस्क - फिर logs और निर्भरता की पहुंच, और अंत में हाल के बदलाव। मैं सख्त फ़ाइल अनुमतियों के साथ विशेषाधिकार प्राप्त उपयोगकर्ताओं के रूप में सेवाएं चलाता हूं, और Node ऐप्स को संभालता हूं SIGTERM ताकि वे उड़ान के दौरान समाप्त हो जाएं requests और बाहर निकलने से पहले कनेक्शन बंद कर दें।"

<!-- topic: nginx-troubleshooting -->
### How it works
रिवर्स प्रॉक्सी के रूप में Nginx: `server` होस्ट/पोर्ट से मेल खाने वाले ब्लॉक, `location` मैच पथ को ब्लॉक करता है, `proxy_pass` अपस्ट्रीम की ओर आगे बढ़ता है। यह **TLS** (सर्टिफिकेट के माध्यम से Let के Encrypt से प्रमाणपत्र), संपीड़ित करता है (जीज़िप/ब्रोटली), स्थिर फ़ाइलों, sets caching और सुरक्षा headers, सीमा request दरों और शरीर के आकार को समाप्त करता है।
आम त्रुटियों:
| कोड | अर्थ | सामान्य कारण |
|---|---|---|
| 502 Bad Gateway | अपस्ट्रीम ने मना कर दिया/दुर्घटनाग्रस्त हो गया | ऐप डाउन, ग़लत पोर्ट, क्रैश हो गया process |
| 504 Gateway Timeout | अपस्ट्रीम बहुत धीमी है | धीमा query, `proxy_read_timeout` बहुत कम |
| 413 | शरीर बहुत बड़ा | `client_max_body_size` |
| 499 | client बंद कनेक्शन | client समयबाह्य |
**DNS**: A/AAAA (IP), CNAME (उपनाम), MX (मेल), TXT (सत्यापन, SPF)। प्रमाणपत्र की समाप्ति देखें.

### Syntax
~~~nginx
server {
  listen 80;
  server_name app.example.com;
  return 301 https://$host$request_uri;          # force HTTPS
}
server {
  listen 443 ssl http2;
  server_name app.example.com;
  ssl_certificate     /etc/letsencrypt/live/app.example.com/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/app.example.com/privkey.pem;
  client_max_body_size 10m;
  gzip on; gzip_types application/json text/css application/javascript;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 60s;
  }
  location /ws/ {                                 # WebSocket upgrade
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
  }
}
~~~

### Examples
**1. Debugging a 502**
~~~bash
sudo tail -f /var/log/nginx/error.log        # "connect() failed (111: Connection refused) while connecting to upstream"
curl -v http://127.0.0.1:3000/api/health     # is the app reachable locally?
sudo ss -tulpn | grep 3000                    # listening on 127.0.0.1 or 0.0.0.0? right port?
pm2 logs / docker logs app                    # did it crash on start (missing env var)?
sudo nginx -t && sudo systemctl reload nginx  # validate config before reload
~~~

**2. Rate limiting लॉगिन endpoint**
~~~nginx
limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;
location /api/auth/login { limit_req zone=login burst=5 nodelay; proxy_pass http://127.0.0.1:3000; }
~~~

**3. Let's Encrypt**
~~~bash
sudo certbot --nginx -d app.example.com      # obtains certificate + edits config
sudo certbot renew --dry-run                 # renewal is automatic via systemd timer
~~~

### When to use
- स्वयं-होस्टेड deployments (EC2/VPS), Node/PM2 के सामने, Kubernetes प्रवेश नियंत्रक के रूप में।

### Benefits
- TLS, caching, एक युद्ध-परीक्षणित परत में संपीड़न और सुरक्षा।

### Common mistakes
- गुम WebSocket अपग्रेड headers, अग्रेषित नहीं करना client IP/प्रोटो (ऐप सोचता है कि requests HTTP हैं), `nginx -t` के बिना पुनः लोड करना, नवीनीकरण भूल जाना।

### Interview answer
"Nginx समाप्त करता है TLS, संपीड़ित करता है, अग्रेषित होस्ट, IP और प्रोटोकॉल headers के साथ ऐप को स्थिर फ़ाइलें और प्रॉक्सी प्रदान करता है - प्लस अपग्रेड headers के लिए WebSockets। 502 का मतलब है कि अपस्ट्रीम ने इनकार कर दिया या क्रैश हो गया, इसलिए I त्रुटि की जांच करें log, ऐप को स्थानीय रूप से कर्ल करें और पोर्ट को सत्यापित करें; 504 का मतलब है कि यह बहुत धीमा है, इसलिए I देखें टाइमआउट बढ़ाने से पहले धीमी क्वेरी के लिए, मैं पुनः लोड करने से पहले हमेशा nginx -t चलाता हूं।"

<!-- topic: docker -->
### How it works
- छवि - परतों में Dockerfile से निर्मित केवल पढ़ने योग्य टेम्पलेट; प्रत्येक निर्देश एक परत बनाता है जिसे उसके inputs बदलने तक कैश किया जाता है।
- **Container** - एक चालू instance अपने स्वयं के फाइल सिस्टम, नेटवर्क नेमस्पेस और process tree के साथ (पृथक, लेकिन होस्ट कर्नेल साझा कर रहा है)।
- वॉल्यूम container के जीवनचक्र के बाहर डेटा को बनाए रखता है; बाइंड माउंट्स map होस्ट फ़ोल्डर्स (विकास)।
- नेटवर्क - containers एक ही उपयोगकर्ता-परिभाषित नेटवर्क पर सेवा नाम (DNS) द्वारा एक दूसरे तक पहुंचते हैं।
- मल्टी-स्टेज builds - build एक चरण में, केवल कलाकृतियों को एक छोटी runtime छवि में कॉपी करें।
- **Docker Compose** - `compose.yml` में मल्टी-कंटेनर ऐप्स (API, DB, Redis) को परिभाषित करें।
- सुरक्षा: छोटी आधार छवियां (अल्पाइन/डिस्ट्रोलेस), गैर-रूट के रूप में चलती हैं, छवियों में कोई रहस्य नहीं (एनवी/गुप्त माउंट का उपयोग करें), पिन संस्करण, स्कैन छवियां (Trivy, Docker Scout), `.dockerignore`।

### Syntax
~~~dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./      # copied first → npm ci cached until deps change
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app/dist ./dist
COPY --from=build --chown=app:app /app/node_modules ./node_modules
USER app
EXPOSE 3000
HEALTHCHECK CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "dist/server.js"]
~~~

### Examples
**1. स्थानीय विकास के लिए रचना करें**
~~~yaml
services:
  api:
    build: .
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgresql://app:app@db:5432/app   # "db" = service name (DNS)
      REDIS_URL: redis://redis:6379
    depends_on:
      db: { condition: service_healthy }
  db:
    image: postgres:16-alpine
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: app, POSTGRES_DB: app }
    volumes: ["pgdata:/var/lib/postgresql/data"]
    healthcheck: { test: ["CMD-SHELL", "pg_isready -U app"], interval: 5s, retries: 10 }
  redis:
    image: redis:7-alpine
volumes:
  pgdata:
~~~
यह अकादमी बिल्कुल ऐसी ही कंपोज़ फ़ाइल के साथ PostgreSQL चलती है।

**2. Everyday commands**
~~~bash
docker build -t booking-api:1.4.0 .
docker run --rm -p 3000:3000 --env-file .env booking-api:1.4.0
docker compose up -d && docker compose logs -f api
docker exec -it <container> sh          # shell inside
docker image ls && docker system df     # sizes
trivy image booking-api:1.4.0           # vulnerability scan
~~~

**3. .dockerignore**
~~~text
node_modules
.git
.env
coverage
*.log
~~~

### When to use
- प्रतिलिपि प्रस्तुत करने योग्य देव वातावरण, CI builds, deployments से ECS/Kubernetes/कोई भी VM।

### Benefits
- "मेरी मशीन पर काम करता है" हल हो गया; तेज़, सुसंगत deployments; एकांत।

### Common mistakes
- `COPY . .` डिप्स स्थापित करने से पहले (cache हर परिवर्तन पर बस्ट), रूट के रूप में चल रहा है, परतों में बेक किए गए रहस्य, `latest` टैग production में, देव निर्भरता के साथ विशाल छवियां।

### Interview answer
"एक छवि एक स्तरित, कैश्ड टेम्पलेट है और एक container इसका चलन है instance। मैं मल्टी-स्टेज लिखता हूं Dockerfiles: पहले cache हिट के लिए निर्भरताएं कॉपी की जाती हैं, build एक चरण में, फिर केवल production कलाकृतियों को एक छोटी runtime छवि में कॉपी करें जो स्वास्थ्य जांच के साथ गैर-रूट उपयोगकर्ता के रूप में चलती है। रहस्य पर्यावरण से आते हैं, छवि से नहीं, और छवियों को स्कैन किया जाता है CI। स्थानीय विकास के लिए I सेवा-नाम नेटवर्किंग और वॉल्यूम के साथ Docker Compose का उपयोग करें।"

<!-- topic: kubernetes-basics -->
### How it works
**Kubernetes** एक क्लस्टर में ऑर्केस्ट्रेट्स containers:
- पॉड - सबसे छोटी इकाई (एक या अधिक containers शेयरिंग नेटवर्क/स्टोरेज)।
- **Deployment** - वांछित number पॉड **replicas**, रोलिंग अपडेट और रोलबैक।
- सेवा - स्थिर वर्चुअल IP/DNS पॉड्स पर नाम लोड-संतुलन (ClusterIP, NodePort, LoadBalancer)।
- प्रवेश - HTTP बाहर से रूटिंग (मेजबान/पथ नियम, TLS) एक प्रवेश नियंत्रक के माध्यम से (NGINX, Traefik)।
- **ConfigMap / रहस्य** – configuration and sensitive values injected as env vars or files.
- जांच: तत्परता (ट्रैफ़िक प्राप्त करें?), सजीवता (रुकने पर पुनः प्रारंभ करें), स्टार्टअप (धीमी गति से प्रारंभ)।
- संसाधन: requests (शेड्यूलिंग) और सीमाएं (कैप्स)। **HPA** स्केल replicas पर CPU/memory/कस्टम मेट्रिक्स।
- नामस्थान वातावरण/टीमों को अलग करते हैं।

### Syntax
~~~yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: booking-api }
spec:
  replicas: 3
  selector: { matchLabels: { app: booking-api } }
  strategy: { rollingUpdate: { maxUnavailable: 0, maxSurge: 1 } }
  template:
    metadata: { labels: { app: booking-api } }
    spec:
      containers:
        - name: api
          image: registry.example.com/booking-api:1.4.0
          ports: [{ containerPort: 3000 }]
          envFrom: [{ configMapRef: { name: booking-config } }, { secretRef: { name: booking-secrets } }]
          resources: { requests: { cpu: "250m", memory: "256Mi" }, limits: { memory: "512Mi" } }
          readinessProbe: { httpGet: { path: /health/ready, port: 3000 }, periodSeconds: 5 }
          livenessProbe: { httpGet: { path: /health/live, port: 3000 }, initialDelaySeconds: 10 }
~~~

### Examples
**1. सेवा + प्रवेश**
~~~yaml
apiVersion: v1
kind: Service
metadata: { name: booking-api }
spec: { selector: { app: booking-api }, ports: [{ port: 80, targetPort: 3000 }] }
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata: { name: booking, annotations: { cert-manager.io/cluster-issuer: letsencrypt } }
spec:
  tls: [{ hosts: [api.example.com], secretName: booking-tls }]
  rules:
    - host: api.example.com
      http: { paths: [{ path: /, pathType: Prefix, backend: { service: { name: booking-api, port: { number: 80 } } } }] }
~~~

**2. Daily kubectl**
~~~bash
kubectl get pods -n prod
kubectl describe pod booking-api-7d9f…          # events: image pull errors, probe failures, OOMKilled
kubectl logs -f deploy/booking-api
kubectl rollout status deploy/booking-api
kubectl rollout undo deploy/booking-api          # rollback
kubectl autoscale deploy booking-api --min=3 --max=10 --cpu-percent=70
~~~

### When to use
- कई सेवाएँ, स्व-उपचार की आवश्यकता, ऑटोस्केलिंग और मानकीकृत deployments (German मध्यम/बड़ी कंपनियों में बहुत आम)।

### Benefits
- घोषणात्मक बुनियादी ढाँचा, शून्य-डाउनटाइम रोलिंग तैनाती, स्व-उपचार, बादलों में पोर्टेबिलिटी।

### Common mistakes
- कोई तत्परता जांच नहीं (पहले से तैयार पॉड्स के लिए यातायात), जीवंतता जांच निर्भरता की जांच (कैस्केडिंग पुनरारंभ), कोई संसाधन नहीं requests, स्पष्ट रूप से रहस्य ConfigMaps।

### Interview answer
"Kubernetes Deployments द्वारा प्रबंधित पॉड्स चलाता है, जो वांछित replicas रखता है और रोलिंग अपडेट करता है। सेवाएँ पॉड्स को एक स्थिर नाम और लोड संतुलन देती हैं, और Ingress routes बाहरी HTTP के साथ TLS देती हैं। कॉन्फ़िगरेशन ConfigMaps और Secrets से आता है, तत्परता जांच गेट ट्रैफ़िक जबकि जीवंतता जांच फिर से अटक जाती है containers, और Horizontal Pod Autoscaler मेट्रिक्स पर स्केल।"

<!-- topic: aws-core -->
### How it works
- **IAM** - पहचान (उपयोगकर्ता, भूमिकाएं), नीतियां (JSON कार्यों + संसाधनों पर अनुमति/अस्वीकार)। न्यूनतम विशेषाधिकार का सिद्धांत; कार्यभार में भूमिकाओं का उपयोग किया जाता है (instance प्रोफ़ाइल, कार्य भूमिकाएँ), न कि दीर्घकालिक पहुंच keys; MFA सक्षम करें।
- **EC2** - आभासी मशीनें; सुरक्षा समूह = स्टेटफुल फ़ायरवॉल।
- **S3** - object भंडारण (बाल्टी, keys), डिफ़ॉल्ट रूप से सार्वजनिक पहुंच को अवरुद्ध करें, संस्करण, जीवनचक्र नियम, पूर्व-हस्ताक्षरित URLs।
- **RDS** - प्रबंधित PostgreSQL/MySQL: बैकअप, Multi-AZ फेलओवर, read replicas।
- लैम्ब्डा - सर्वर रहित functions events (API गेटवे, S3, SQS, शेड्यूल) द्वारा ट्रिगर किया गया; प्रति आह्वान भुगतान करें; ठंड शुरू.
- **CloudFront** - CDN S3/ALB के सामने।
- **CloudWatch** - logs, मेट्रिक्स, अलार्म, डैशबोर्ड।
- **VPC** - निजी नेटवर्क: सार्वजनिक सबनेट (load balancer, NAT गेटवे) और निजी सबनेट (ऐप servers, databases); route tables, NAT निजी सबनेट से आउटबाउंड इंटरनेट के लिए।
- क्षेत्र: German ग्राहकों के लिए आमतौर पर डेटा रेजिडेंसी के लिए ईयू-सेंट्रल-1 (Frankfurt)।

### Syntax
~~~json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "UploadsBucketWrite",
    "Effect": "Allow",
    "Action": ["s3:PutObject", "s3:GetObject"],
    "Resource": "arn:aws:s3:::academy-uploads-prod/users/*"
  }]
}
~~~

### Examples
**1. Reference VPC वास्तुकला**
~~~mermaid
flowchart TB
  U[Users] --> CF[CloudFront] --> ALB[ALB - public subnets, 2 AZs]
  ALB --> ECS1[App tasks AZ-a - private subnet] & ECS2[App tasks AZ-b - private subnet]
  ECS1 & ECS2 --> RDS[(RDS Postgres Multi-AZ - private subnet)]
  ECS1 & ECS2 --> EC[(ElastiCache Redis)]
  ECS1 & ECS2 --> S3[(S3 uploads)]
  ECS1 & ECS2 -. logs/metrics .-> CW[CloudWatch]
~~~

**2. CLI essentials**
~~~bash
aws sts get-caller-identity                                   # who am I?
aws s3 cp build/ s3://academy-site --recursive
aws logs tail /ecs/booking-api --follow
aws cloudwatch put-metric-alarm --alarm-name api-5xx --metric-name HTTPCode_Target_5XX_Count \
  --namespace AWS/ApplicationELB --statistic Sum --period 300 --threshold 20 --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1 --dimensions Name=LoadBalancer,Value=app/booking/abc --alarm-actions arn:aws:sns:eu-central-1:123:oncall
~~~

**3. लैम्ब्डा handler (Node)**
~~~typescript
export const handler = async (event: { Records: { s3: { object: { key: string } } }[] }) => {
  for (const r of event.Records) await createThumbnail(decodeURIComponent(r.s3.object.key));
  return { ok: true };
};
~~~

### When to use
- होस्टिंग Capstone 2; उपरोक्त सेवाएँ AWS का उल्लेख करते हुए अधिकांश नौकरी विवरणों को कवर करती हैं।

### Benefits
- प्रबंधित, स्केलेबल building ब्लॉक; सुरक्षा नियंत्रण (IAM, VPC) अंतर्निहित।

### Common mistakes
- दैनिक कार्य के लिए रूट खाता, `"Action": "*"` नीतियां, सार्वजनिक S3 बकेट, databases सार्वजनिक सबनेट में, कोई बिलिंग अलार्म नहीं।

### Interview answer
"मैं keys पहुंच के बजाय कम से कम विशेषाधिकार वाली IAM भूमिकाओं के साथ AWS वर्कलोड डिजाइन करता हूं, सार्वजनिक सबनेट और एप्लिकेशन में load balancer के साथ एक VPC और दो उपलब्धता क्षेत्रों में निजी सबनेट में database, Postgres के लिए RDS मल्टी-AZ, S3 सार्वजनिक पहुंच अवरुद्ध और अपलोड के लिए पूर्व-हस्ताक्षरित URLs, CloudFront सामने, और CloudWatch logs, German ग्राहकों के लिए I को Frankfurt. में तैनात किया गया है।

<!-- topic: cicd-ops -->
### How it works
- **Continuous Integration** - हर धक्का/PR: इंस्टॉल करें → lint → टाइपचेक → test → build (तेज़ी से विफल)।
- **Continuous Delivery/Deployment** - रोलबैक रणनीति (पिछला छवि टैग, नीला/हरा, कैनरी) के साथ स्वचालित रूप से staging, फिर production (मैन्युअल अनुमोदन या स्वचालित) पर तैनात किया जाता है।
- **GitHub Actions** (`.github/workflows/*.yml`) और **GitLab CI** (`.gitlab-ci.yml`) नौकरियों और चरणों को परिभाषित करते हैं।
- CI रहस्य में रहस्य store / AWS रहस्य Manager / SSM Parameter Store; क्लाउड के बजाय **OIDC federation** को प्राथमिकता दें (कोई स्थिर नहीं keys)।
- **PM2** - Node process प्रबंधक के लिए VMs: क्लस्टर मोड (एक process प्रति CPU), क्रैश पर पुनः आरंभ, log प्रबंधन, शून्य-डाउनटाइम पुनः लोड।
- **GCP equivalents**: Compute Engine (VMs), **Cloud Run** (containers, सर्वर रहित), Cloud SQL, Cloud Storage, Cloud Build, Cloud Logging/Monitoring.
- **Monitoring और अलर्ट** on errors, latency, saturation; notify on-call.

### Syntax
~~~yaml
# .github/workflows/ci.yml
name: ci
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env: { POSTGRES_PASSWORD: test }
        ports: ["5432:5432"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npm run lint && npm run typecheck
      - run: npm test
        env: { DATABASE_URL: postgresql://postgres:test@localhost:5432/postgres }
      - run: npm run build
~~~

### Examples
**1. OIDC से AWS तक कार्य परिनियोजित करें (कोई संग्रहित नहीं keys)**
~~~yaml
  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions: { id-token: write, contents: read }
    environment: production               # requires approval in GitHub settings
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with: { role-to-assume: arn:aws:iam::123456789012:role/gha-deploy, aws-region: eu-central-1 }
      - run: |
          docker build -t $ECR/booking-api:${{ github.sha }} .
          docker push $ECR/booking-api:${{ github.sha }}
          aws ecs update-service --cluster prod --service booking-api --force-new-deployment
~~~

**2. GitLab CI समकक्ष**
~~~yaml
stages: [test, build, deploy]
test:
  stage: test
  image: node:22
  script: [npm ci, npm run typecheck, npm test]
build:
  stage: build
  script: [docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA ., docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA]
deploy:
  stage: deploy
  when: manual
  only: [main]
  script: [./scripts/deploy.sh $CI_COMMIT_SHA]
~~~

**3. PM2 पारिस्थितिकी तंत्र फ़ाइल**
~~~javascript
module.exports = {
  apps: [{ name: "booking-api", script: "dist/server.js", instances: "max", exec_mode: "cluster",
    env: { NODE_ENV: "production" }, max_memory_restart: "500M", kill_timeout: 10000 }],
};
// pm2 start ecosystem.config.cjs && pm2 reload booking-api   (zero-downtime)
~~~

### When to use
- Capstone 2 के पहले commit से; प्रत्येक टीम प्रोजेक्ट.

### Benefits
- तेज़ प्रतिक्रिया, लगातार रिलीज़, कम मैन्युअल गलतियाँ, आसान रोलबैक।

### Common mistakes
- लंबा pipelines बिना caching, रहस्यों को logs में मुद्रित किया गया, अपरीक्षित कलाकृतियों को तैनात किया गया, कोई रोलबैक योजना नहीं, अलर्ट कोई नहीं पढ़ता।

### Interview answer
"मेरा pipelines प्रत्येक PR पर dependency caching के साथ lint चलाता है, टाइपचेक करता है, tests और build। Merges से मुख्य build एक immutable छवि को commit SHA के साथ टैग किया जाता है और staging पर तैनात किया जाता है, फिर production अनुमोदन के पीछे, संग्रहीत के बजाय OIDC फेडरेशन का उपयोग किया जाता है क्लाउड keys। रोलबैक का अर्थ है पिछले टैग को फिर से तैनात करना। VMs पर मैं शानदार रीलोड के साथ क्लस्टर मोड में PM2 का उपयोग करता हूं, और अलर्ट त्रुटि दर और latency पर आधारित होते हैं।

<!-- topic: proj-capstone-1 -->
### How it works
लक्ष्य: किसी मौजूदा पेशेवर प्रोजेक्ट (Brio Health या Nitecapp) को बेहतर बनाने का एक सच्चा, साक्ष्य-आधारित केस अध्ययन - केवल अनुमति के साथ, अपने योगदान का सटीक वर्णन करते हुए। बिना अनुमति के: build एक समान अवधारणा का एक मूल सार्वजनिक डेमो और इसे स्पष्ट रूप से लेबल करें।

कदम
1. **अनुमति एवं गोपनीयता रिकॉर्ड** – who allowed what (code? screenshots? metrics? name?).
2. Scope statement - आपने क्या बनाया बनाम टीम ने क्या बनाया।
3. बेसलाइन माप - लाइटहाउस/Core Web Vitals, बंडल आकार, API पी95, test कवरेज, त्रुटि दर।
4. सुधार (≥ 3): उदा. कोड विभाजन, छवि अनुकूलन, query indexes, tests महत्वपूर्ण प्रवाह के लिए, पहुंच-योग्यता सुधार।
5. **Before/after results** - उसी तरह मापा गया।
6. दस्तावेज़ीकरण - वास्तुकला आरेख, निर्णय (ADRs), सीखे गए सबक।

### Syntax
~~~markdown
# Case study: Performance & quality improvements – Brio Health (frontend)
**Permission:** Approved by <name, role> on <date>; code not public, metrics and screenshots allowed.
**My role:** Frontend developer in a team of 5. I owned the dashboard module and the API client.

## Baseline (measured 2026-08-01, Lighthouse mobile, median of 3)
LCP 4.1 s · TBT 620 ms · JS bundle 1.9 MB · E2E tests: 0

## Changes
1. Route-level code splitting of the editor (React.lazy) …
2. Image pipeline: WebP + width/height …
3. Playwright tests for login and case review …

## Results (same method)
LCP 2.6 s (−37 %) · TBT 210 ms · bundle 1.1 MB · 6 critical E2E flows
~~~

### Examples
**1. Measuring consistently**
~~~bash
npx lighthouse https://staging.example.com/dashboard --preset=desktop --output=json --output-path=before.json
npx source-map-explorer dist/assets/*.js           # what makes the bundle big?
npx playwright test --reporter=html                # test evidence
~~~

**2. यदि अनुमति नहीं दी गई तो एक मूल डेमो**
~~~text
"Clinical case review – demo" (original code, synthetic data)
- Same problem domain, none of the employer's code, data or branding
- README: "Inspired by my work on a health platform; this is an independent re-implementation."
~~~

### When to use
- महीना 6; फिर साक्षात्कार के केंद्रबिंदु के रूप में ("मुझे उस प्रोजेक्ट के बारे में बताएं जिस पर आपको गर्व है")।

### Benefits
- numbers के साथ विश्वसनीय, सत्यापन योग्य कहानी; स्वामित्व और इंजीनियरिंग निर्णय को प्रदर्शित करता है।

### Common mistakes
- गोपनीय कोड प्रकाशित करना, अपनी भूमिका को बढ़ाना, numbers बिना माप के method, "we" बिना यह बताए कि *you* ने क्या किया।

### Interview answer
"मेरे कैपस्टोन के लिए I ने एक परियोजना में सुधार के दस्तावेज तैयार किए I ने व्यावसायिक रूप से काम किया - लिखित अनुमति और अपनी भूमिका की स्पष्ट statement के साथ। मैंने एक आधार रेखा को मापा, कोड विभाजन, छवि अनुकूलन और एंड-टू-एंड tests जैसे लक्षित परिवर्तन किए, फिर उसी तरह से फिर से मापा। केस स्टडी पहले और बाद में numbers और trade-offs I को दिखाती है।"

<!-- topic: proj-capstone-2 -->
### How it works
लक्ष्य: एक उद्यम-शैली, बहु-किरायेदार SaaS (उदाहरण के लिए टीम नियुक्ति बुकिंग: संगठन, कर्मचारी, सेवाएँ, नियुक्तियाँ, अनुस्मारक) जो पूरे कार्यक्रम को प्रदर्शित करता है।

वास्तुकला
- **Frontend**: Next.js App Router + React + TypeScript + टेलविंड; server components डेटा के लिए, client इंटरैक्शन के लिए द्वीप।
- **Backend**: Node.js API (Express या Next route handlers) स्तरित/स्वच्छ वास्तुकला के साथ, Zod validation, OpenAPI दस्तावेज़।
- डेटा: PostgreSQL (Prisma, migrations, RLS किरायेदार अलगाव के लिए, नियुक्तियों के लिए बहिष्करण बाधा), Redis (cache, rate limits, BullMQ)।
- प्रामाणिक: sessions/JWT ताज़ा रोटेशन के साथ, RBAC प्रति किरायेदार (मालिक, कर्मचारी, client)।
- नौकरियाँ: अनुस्मारक ईमेल/SMS नियुक्तियों से 24 घंटे पहले, निष्क्रिय।
- गुणवत्ता: इकाई + एकीकरण + नाटककार E2E, CI pipeline।
- ऑप्स: Docker मल्टी-स्टेज छवियां, AWS (ECS/EC2 + RDS + ElastiCache + एस3 + CloudFront) ईयू-सेंट्रल-1 में, CI/CD के साथ OIDC, संरचित logs, मेट्रिक्स, अलर्ट।
- दस्तावेज़: system design दस्तावेज़, ADRs, रनबुक, README।

### Syntax
~~~text
saas/
├─ apps/web            Next.js frontend
├─ apps/api            Node API (modules: tenants, auth, services, appointments, billing)
├─ packages/shared     Zod schemas + types shared by web and api
├─ infra/              docker, compose, terraform/cdk (optional), k8s (optional)
├─ docs/               system-design.md, adr/001-…md, runbook.md, openapi.yaml
└─ .github/workflows   ci.yml, deploy.yml
~~~

### Examples
**1. कोर डेटा मॉडल**
~~~prisma
model Tenant      { id String @id @default(cuid()) name String slug String @unique users Membership[] }
model Membership  { tenantId String userId String role Role @@id([tenantId, userId]) }
model Service     { id String @id @default(cuid()) tenantId String name String durationMin Int @@index([tenantId]) }
model Appointment {
  id String @id @default(cuid())
  tenantId String
  staffId String
  clientId String
  startsAt DateTime
  endsAt DateTime
  status String @default("confirmed")
  reminderSentAt DateTime?
  @@index([tenantId, staffId, startsAt])
}
enum Role { OWNER STAFF CLIENT }
// + SQL migration: EXCLUDE USING gist (staff_id WITH =, tstzrange(starts_at, ends_at) WITH &&) WHERE (status <> 'cancelled')
~~~

**2. अनुस्मारक कार्य शेड्यूलिंग**
~~~typescript
await reminderQueue.add("appointment-reminder", { appointmentId: appt.id }, {
  jobId: `reminder:${appt.id}`,                                    // idempotent scheduling
  delay: Math.max(0, appt.startsAt.getTime() - 24 * 3600_000 - Date.now()),
  attempts: 5, backoff: { type: "exponential", delay: 60_000 },
});
~~~

**3. प्रत्येक सुविधा के लिए किया गया की परिभाषा**
~~~text
✓ Zod schema shared · ✓ RBAC + tenant isolation test · ✓ unit + integration tests
✓ E2E for user-facing flows · ✓ OpenAPI updated · ✓ logs/metrics added · ✓ ADR if a decision was made
~~~

### When to use
- German अनुप्रयोगों के लिए आपका प्रमुख पोर्टफोलियो प्रोजेक्ट; इसे CV, LinkedIn और कवर लेटर में लिंक करें।

### Benefits
- एक प्रोजेक्ट जो फ्रंट-एंड, बैक-एंड, डेटा, सुरक्षा, testing, DevOps और system design कौशल साबित करता है।

### Common mistakes
- बहुत सारी सुविधाएँ और कुछ भी ख़त्म नहीं; नहीं tests या दस्तावेज़; कोई लाइव डेमो नहीं; repository में रहस्य।

### Interview answer
"My capstone is a multi-tenant appointment-booking SaaS: Next.js frontend, a Node API with clean architecture and Zod schemas shared with the frontend, PostgreSQL with row-level security and an exclusion constraint against double booking, Redis for caching, rate limits and idempotent reminder jobs. It's tested at unit, integration and E2E level, deployed on AWS in Frankfurt with Docker and a CI/CD pipeline, and documented with a system design doc and ADRs."
