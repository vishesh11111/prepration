<!-- topic: test-unit-integration -->
### How it works
**Test pyramid**: many fast **unit** tests (pure logic, services with fakes), fewer **integration** tests (real DB/HTTP), very few **E2E** tests (full browser flows).
- **Jest** and **Vitest** share an API (`describe`, `it`, `expect`, `vi.fn`/`jest.fn`); Vitest is faster with Vite/ESM/TypeScript.
- **Test doubles**: *stub* (returns canned data), *mock* (verifies calls), *spy* (wraps a real function), *fake* (working lightweight implementation, e.g. in-memory repository).
- Structure: **Arrange – Act – Assert**. Test behaviour and edge cases, not private implementation.
- **Coverage** (lines/branches) shows untested code; it is a signal, not a goal.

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
**1. Mocking an external dependency**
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
- Unit tests for business logic and utilities; integration tests for API endpoints, DB queries and auth; run all in CI on every push.

### Benefits
- Safe refactoring, documented behaviour, fewer regressions, faster QA (your 50% QA time claim).

### Common mistakes
- Mocking everything (tests pass, production fails), testing implementation details, shared mutable state between tests, chasing 100% coverage with meaningless assertions.

### Interview answer
"I follow the test pyramid: many fast unit tests for business logic using fakes or mocks at boundaries, integration tests against a real database for endpoints and permissions, and a few E2E tests for critical flows. Tests follow arrange-act-assert, cover edge cases, and run in CI; I use coverage to find gaps, not as a target."

<!-- topic: test-e2e-playwright -->
### How it works
**Playwright** drives real browsers (Chromium, Firefox, WebKit) to test complete user flows.
- **Locators** with auto-waiting: `getByRole`, `getByLabel`, `getByText`, `getByTestId`.
- **Web-first assertions** retry until timeout: `await expect(locator).toBeVisible()`.
- **Isolation**: each test gets a fresh browser context; seed data via API/DB; reuse login with `storageState`.
- **Debugging**: `--ui` mode, **trace viewer** (DOM snapshots, network, console per step), screenshots/videos on failure.
- **API testing** via `request` fixture. **Flaky tests** come from timing assumptions, shared data or order dependence – fix the cause instead of adding retries.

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

**2. Config with traces on failure + CI**
~~~typescript
export default defineConfig({
  testDir: "e2e",
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: "http://localhost:3000", trace: "retain-on-failure", screenshot: "only-on-failure" },
  webServer: { command: "npm run start", url: "http://localhost:3000/api/health", reuseExistingServer: !process.env.CI },
});
~~~

**3. API test + mocking a slow backend**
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
This application ships its own Playwright browser check (`e2e/browser-check.ts`) that visits every page and fails on console errors.

### When to use
- Critical journeys: signup/login, checkout/booking, permissions, payments; smoke tests after deployment.

### Benefits
- Catches integration bugs unit tests can't; reproducible bug reports with traces.

### Common mistakes
- `page.waitForTimeout(3000)` sleeps, CSS-selector locators tied to styling, tests depending on each other's data, too many E2E tests (slow suite).

### Interview answer
"I use Playwright for a small set of critical journeys. Tests use role- and label-based locators with web-first assertions that auto-wait, each test seeds its own data, and login state is reused with storageState. In CI I keep traces and screenshots on failure, and I fix flaky tests by removing the nondeterminism rather than adding retries."

<!-- topic: git-workflow -->
### How it works
- **Branching strategies**: **trunk-based** (short-lived branches, merge to `main` daily, feature flags) – common in modern teams; **GitHub flow** (feature branch → PR → main → deploy); **GitFlow** (develop/release/hotfix branches – heavier, for versioned releases).
- **Pull requests**: small, focused, with description, linked ticket, tests, screenshots for UI.
- **Merge vs rebase**: merge keeps history as it happened (merge commits); rebase rewrites your commits on top of the target (linear history). **Never rebase commits others already pulled.**
- **Code review**: correctness, security, tests, readability, naming, consistency – kind and specific comments.
- Rescue tools: `git reflog`, `git revert` (safe undo on shared branches), `git bisect` (find the bad commit), `git stash`.

### Syntax
~~~bash
git switch -c feature/booking-filters
git add -p                                   # stage hunks interactively-reviewed
git commit -m "feat(bookings): filter by status"
git fetch origin && git rebase origin/main   # update your branch (before sharing)
git push -u origin feature/booking-filters
~~~

### Examples
**1. Resolving a conflict**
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

**2. Recovering from mistakes**
~~~bash
git reflog                          # find the commit before the bad reset
git reset --hard HEAD@{2}           # go back (local branch only!)
git revert a1b2c3d                  # undo a pushed commit with a new commit
git bisect start; git bisect bad; git bisect good v1.4.0   # binary search for the bug
~~~

**3. Conventional commits + PR template**
~~~text
feat(auth): add refresh token rotation
fix(bookings): prevent double booking with exclusion constraint
docs: add OpenAPI examples

## What / Why        ## How to test        ## Screenshots        ## Checklist: tests ✓ docs ✓
~~~

### When to use
- Every team project; reviewers' time is valuable – keep PRs under ~400 lines.

### Benefits
- Clean history, easier reviews, quick recovery, traceability from ticket to commit.

### Common mistakes
- Huge PRs, force-pushing shared branches, committing secrets or `node_modules`, vague messages ("fix stuff").

### Interview answer
"I prefer trunk-based development with short-lived branches and small pull requests that include tests and a clear description. I rebase my own branch on main before opening a PR but never rebase shared history; on shared branches I undo with revert. I resolve conflicts by understanding both changes, and I use reflog and bisect when things go wrong."

<!-- topic: agile-docs -->
### How it works
- **Scrum**: fixed-length **sprints** (1–2 weeks); roles: Product Owner (priorities), Scrum Master (process), Developers. Events: **sprint planning**, **daily stand-up** (15 min: yesterday, today, blockers), **sprint review** (demo), **retrospective** (improve the process). Artifacts: product backlog, sprint backlog, increment.
- **Kanban**: continuous flow with WIP limits.
- **Jira**: epics → stories → tasks/sub-tasks; story points estimate complexity; boards visualise status.
- **Good user story**: "As a *customer* I want *to filter bookings by status* so that *I find upcoming trips quickly*" + **acceptance criteria** (Given/When/Then) + definition of done.
- **Documentation**: README (setup, run, test), **ADRs** (architecture decision records), API docs, **runbooks** (how to handle incidents).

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
**1. Acceptance criteria in Gherkin**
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
- Daily team life; HR interviews in Germany often ask "describe your Scrum process" and "how do you handle a sprint goal at risk?".

### Benefits
- Predictable delivery, shared understanding, decisions remembered (ADRs), faster incident handling.

### Common mistakes
- Stand-ups as status reports to a manager, stories without acceptance criteria, documentation that's never updated.

### Interview answer
"I've worked in Scrum with two-week sprints – planning, daily stand-ups, reviews and retrospectives – using Jira with stories that have clear acceptance criteria. I document setup in READMEs, important decisions as ADRs with context and consequences, and operational knowledge in runbooks so incidents can be handled by anyone on call."

<!-- topic: linux-ops -->
### How it works
Linux essentials for backend engineers:
- **Files & text**: `ls -la`, `cd`, `cat`, `less`, `tail -f`, `grep -rn`, `find`, `du -sh`, `df -h`.
- **Permissions**: `rwx` for user/group/others (`chmod 640`, `chown app:app`); never run apps as root.
- **Processes**: `ps aux`, `top`/`htop`, `kill -TERM <pid>` (graceful) vs `kill -KILL` (force), `systemctl status|restart`, `journalctl -u app -f`.
- **Network**: `ss -tulpn` (listening ports), `curl -v`, `dig`, `ping`, `traceroute`, `nc -zv host 5432`.
- **Signals**: apps should handle **SIGTERM** to shut down gracefully (finish requests, close DB connections) – Docker/Kubernetes send SIGTERM before SIGKILL.

### Syntax
~~~bash
sudo ss -tulpn | grep 3000          # who listens on port 3000?
journalctl -u booking-api --since "10 min ago" -f
grep -rn "ERROR" /var/log/app/ | tail -50
df -h && du -sh /var/log/* | sort -h | tail
chmod 600 .env && chown app:app .env
~~~

### Examples
**1. Graceful shutdown in Node**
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
- Deployments on VMs (EC2), debugging containers, on-call incidents.

### Benefits
- Independence in production debugging – valued highly in German teams with "you build it, you run it" culture.

### Common mistakes
- `chmod 777`, running as root, `kill -9` as first resort, ignoring disk space (logs filling the disk).

### Interview answer
"For troubleshooting I check whether the process runs and listens, then resources – CPU, memory, disk – then logs and the reachability of dependencies, and finally recent changes. I run services as unprivileged users with tight file permissions, and make Node apps handle SIGTERM so they finish in-flight requests and close connections before exiting."

<!-- topic: nginx-troubleshooting -->
### How it works
**Nginx** as reverse proxy: `server` blocks match host/port, `location` blocks match paths, `proxy_pass` forwards to upstreams. It terminates **TLS** (certificates from Let's Encrypt via certbot), compresses (gzip/brotli), serves static files, sets caching and security headers, limits request rates and body size.
Common errors:
| Code | Meaning | Usual cause |
|---|---|---|
| 502 Bad Gateway | upstream refused/crashed | app down, wrong port, crashed process |
| 504 Gateway Timeout | upstream too slow | slow query, `proxy_read_timeout` too low |
| 413 | body too large | `client_max_body_size` |
| 499 | client closed connection | client timeout |
**DNS**: A/AAAA (IP), CNAME (alias), MX (mail), TXT (verification, SPF). Watch certificate expiry.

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

**2. Rate limiting the login endpoint**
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
- Self-hosted deployments (EC2/VPS), in front of Node/PM2, as a Kubernetes ingress controller.

### Benefits
- TLS, caching, compression and protection in one battle-tested layer.

### Common mistakes
- Missing WebSocket upgrade headers, not forwarding client IP/proto (app thinks requests are HTTP), reloading without `nginx -t`, forgetting renewal.

### Interview answer
"Nginx terminates TLS, compresses, serves static files and proxies to the app with forwarded host, IP and protocol headers – plus upgrade headers for WebSockets. A 502 means the upstream refused or crashed, so I check the error log, curl the app locally and verify the port; a 504 means it's too slow, so I look for slow queries before raising timeouts. I always run nginx -t before reloading."

<!-- topic: docker -->
### How it works
- **Image** – read-only template built from a **Dockerfile** in **layers**; each instruction creates a layer that is **cached** until its inputs change.
- **Container** – a running instance with its own filesystem, network namespace and process tree (isolated, but sharing the host kernel).
- **Volumes** persist data outside the container's lifecycle; **bind mounts** map host folders (development).
- **Networks** – containers on the same user-defined network reach each other by **service name** (DNS).
- **Multi-stage builds** – build in one stage, copy only artefacts into a small runtime image.
- **Docker Compose** – define multi-container apps (API, DB, Redis) in `compose.yml`.
- **Security**: small base images (alpine/distroless), run as **non-root**, no secrets in images (use env/secret mounts), pin versions, scan images (Trivy, Docker Scout), `.dockerignore`.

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
**1. Compose for local development**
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
This academy itself runs PostgreSQL with exactly such a compose file.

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
- Reproducible dev environments, CI builds, deployments to ECS/Kubernetes/any VM.

### Benefits
- "Works on my machine" solved; fast, consistent deployments; isolation.

### Common mistakes
- `COPY . .` before installing deps (cache busts on every change), running as root, secrets baked into layers, `latest` tags in production, huge images with dev dependencies.

### Interview answer
"An image is a layered, cached template and a container is its running instance. I write multi-stage Dockerfiles: dependencies copied first for cache hits, build in one stage, then copy only production artefacts into a small runtime image that runs as a non-root user with a health check. Secrets come from the environment, not the image, and images are scanned in CI. For local development I use Docker Compose with service-name networking and volumes."

<!-- topic: kubernetes-basics -->
### How it works
**Kubernetes** orchestrates containers across a cluster:
- **Pod** – smallest unit (one or more containers sharing network/storage).
- **Deployment** – desired number of pod **replicas**, **rolling updates** and rollbacks.
- **Service** – stable virtual IP/DNS name load-balancing to pods (ClusterIP, NodePort, LoadBalancer).
- **Ingress** – HTTP routing from outside (host/path rules, TLS) via an ingress controller (NGINX, Traefik).
- **ConfigMap / Secret** – configuration and sensitive values injected as env vars or files.
- **Probes**: **readiness** (receive traffic?), **liveness** (restart if stuck), **startup** (slow starts).
- **Resources**: requests (scheduling) and limits (caps). **HPA** scales replicas on CPU/memory/custom metrics.
- **Namespaces** separate environments/teams.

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
**1. Service + Ingress**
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
- Many services, need for self-healing, autoscaling and standardised deployments (very common in German mid/large companies).

### Benefits
- Declarative infrastructure, zero-downtime rolling deploys, self-healing, portability across clouds.

### Common mistakes
- No readiness probe (traffic to unready pods), liveness probe checking dependencies (cascading restarts), no resource requests, secrets in plain ConfigMaps.

### Interview answer
"Kubernetes runs pods managed by Deployments, which keep the desired replicas and do rolling updates. Services give pods a stable name and load balancing, and Ingress routes external HTTP with TLS. Configuration comes from ConfigMaps and Secrets, readiness probes gate traffic while liveness probes restart stuck containers, and the Horizontal Pod Autoscaler scales on metrics."

<!-- topic: aws-core -->
### How it works
- **IAM** – identities (users, **roles**), **policies** (JSON allow/deny on actions + resources). Principle of **least privilege**; workloads use **roles** (instance profiles, task roles), not long-lived access keys; enable MFA.
- **EC2** – virtual machines; **security groups** = stateful firewalls.
- **S3** – object storage (buckets, keys), block public access by default, versioning, lifecycle rules, pre-signed URLs.
- **RDS** – managed PostgreSQL/MySQL: backups, Multi-AZ failover, read replicas.
- **Lambda** – serverless functions triggered by events (API Gateway, S3, SQS, schedules); pay per invocation; cold starts.
- **CloudFront** – CDN in front of S3/ALB.
- **CloudWatch** – logs, metrics, alarms, dashboards.
- **VPC** – private network: **public subnets** (load balancer, NAT gateway) and **private subnets** (app servers, databases); route tables, NAT for outbound internet from private subnets.
- Regions: for German customers usually **eu-central-1 (Frankfurt)** for data residency.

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
**1. Reference VPC architecture**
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

**3. Lambda handler (Node)**
~~~typescript
export const handler = async (event: { Records: { s3: { object: { key: string } } }[] }) => {
  for (const r of event.Records) await createThumbnail(decodeURIComponent(r.s3.object.key));
  return { ok: true };
};
~~~

### When to use
- Hosting Capstone 2; the services above cover most job descriptions mentioning AWS.

### Benefits
- Managed, scalable building blocks; security controls (IAM, VPC) built in.

### Common mistakes
- Root account for daily work, `"Action": "*"` policies, public S3 buckets, databases in public subnets, no billing alarm.

### Interview answer
"I design AWS workloads with least-privilege IAM roles instead of access keys, a VPC with the load balancer in public subnets and application and database in private subnets across two availability zones, RDS Multi-AZ for Postgres, S3 with public access blocked and pre-signed URLs for uploads, CloudFront in front, and CloudWatch logs, metrics and alarms. For German customers I deploy in Frankfurt."

<!-- topic: cicd-ops -->
### How it works
- **Continuous Integration** – every push/PR: install → lint → typecheck → test → build (fail fast).
- **Continuous Delivery/Deployment** – automatically deploy to staging, then production (manual approval or automatic), with **rollback** strategy (previous image tag, blue/green, canary).
- **GitHub Actions** (`.github/workflows/*.yml`) and **GitLab CI** (`.gitlab-ci.yml`) define jobs and stages.
- **Secrets** in the CI secret store / AWS Secrets Manager / SSM Parameter Store; prefer **OIDC federation** to cloud (no static keys).
- **PM2** – Node process manager for VMs: cluster mode (one process per CPU), restart on crash, log management, zero-downtime reload.
- **GCP equivalents**: Compute Engine (VMs), **Cloud Run** (containers, serverless), Cloud SQL, Cloud Storage, Cloud Build, Cloud Logging/Monitoring.
- **Monitoring & alerts** on errors, latency, saturation; notify on-call.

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
**1. Deploy job with OIDC to AWS (no stored keys)**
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

**2. GitLab CI equivalent**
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

**3. PM2 ecosystem file**
~~~javascript
module.exports = {
  apps: [{ name: "booking-api", script: "dist/server.js", instances: "max", exec_mode: "cluster",
    env: { NODE_ENV: "production" }, max_memory_restart: "500M", kill_timeout: 10000 }],
};
// pm2 start ecosystem.config.cjs && pm2 reload booking-api   (zero-downtime)
~~~

### When to use
- From the first commit of Capstone 2; every team project.

### Benefits
- Fast feedback, consistent releases, fewer manual mistakes, easy rollbacks.

### Common mistakes
- Long pipelines without caching, secrets printed in logs, deploying untested artefacts, no rollback plan, alerts nobody reads.

### Interview answer
"My pipelines run lint, typecheck, tests and build on every PR with dependency caching. Merges to main build an immutable image tagged with the commit SHA and deploy to staging, then production behind an approval, using OIDC federation instead of stored cloud keys. Rollback means redeploying the previous tag. On VMs I use PM2 in cluster mode with graceful reloads, and alerts are based on error rate and latency."

<!-- topic: proj-capstone-1 -->
### How it works
**Goal**: a truthful, evidence-based case study of improving an existing professional project (Brio Health or Nitecapp) – **only with permission**, describing **your own contribution accurately**. Without permission: build an original public demo of a similar concept and label it clearly.

**Steps**
1. **Permission & confidentiality record** – who allowed what (code? screenshots? metrics? name?).
2. **Scope statement** – what you built vs what the team built.
3. **Baseline measurements** – Lighthouse/Core Web Vitals, bundle size, API p95, test coverage, error rates.
4. **Improvements** (≥ 3): e.g. code splitting, image optimisation, query indexes, tests for critical flows, accessibility fixes.
5. **Before/after results** – measured the same way.
6. **Documentation** – architecture diagram, decisions (ADRs), lessons learned.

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

**2. An original demo if permission is not granted**
~~~text
"Clinical case review – demo" (original code, synthetic data)
- Same problem domain, none of the employer's code, data or branding
- README: "Inspired by my work on a health platform; this is an independent re-implementation."
~~~

### When to use
- Month 6; then as the centrepiece of interviews ("tell me about a project you're proud of").

### Benefits
- Credible, verifiable story with numbers; demonstrates ownership and engineering judgement.

### Common mistakes
- Publishing confidential code, inflating your role, numbers without a measurement method, "we" without saying what *you* did.

### Interview answer
"For my capstone I documented improvements to a project I worked on professionally – with written permission and a clear statement of my own role. I measured a baseline, made targeted changes like code splitting, image optimisation and end-to-end tests, then re-measured the same way. The case study shows the before and after numbers and the trade-offs I chose."

<!-- topic: proj-capstone-2 -->
### How it works
**Goal**: an enterprise-style, multi-tenant SaaS (e.g. **team appointment booking**: organisations, staff, services, appointments, reminders) that demonstrates the entire programme.

**Architecture**
- **Frontend**: Next.js App Router + React + TypeScript + Tailwind; server components for data, client islands for interaction.
- **Backend**: Node.js API (Express or Next route handlers) with layered/clean architecture, Zod validation, OpenAPI docs.
- **Data**: PostgreSQL (Prisma, migrations, RLS for tenant isolation, exclusion constraint for appointments), Redis (cache, rate limits, BullMQ).
- **Auth**: sessions/JWT with refresh rotation, RBAC per tenant (owner, staff, client).
- **Jobs**: reminder emails/SMS 24 h before appointments, idempotent.
- **Quality**: unit + integration + Playwright E2E, CI pipeline.
- **Ops**: Docker multi-stage images, AWS (ECS/EC2 + RDS + ElastiCache + S3 + CloudFront) in eu-central-1, CI/CD with OIDC, structured logs, metrics, alerts.
- **Docs**: system design document, ADRs, runbook, README.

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
**1. Core data model**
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

**2. Reminder job scheduling**
~~~typescript
await reminderQueue.add("appointment-reminder", { appointmentId: appt.id }, {
  jobId: `reminder:${appt.id}`,                                    // idempotent scheduling
  delay: Math.max(0, appt.startsAt.getTime() - 24 * 3600_000 - Date.now()),
  attempts: 5, backoff: { type: "exponential", delay: 60_000 },
});
~~~

**3. Definition of done for each feature**
~~~text
✓ Zod schema shared · ✓ RBAC + tenant isolation test · ✓ unit + integration tests
✓ E2E for user-facing flows · ✓ OpenAPI updated · ✓ logs/metrics added · ✓ ADR if a decision was made
~~~

### When to use
- Your flagship portfolio project for German applications; link it in CV, LinkedIn and cover letters.

### Benefits
- One project that proves front-end, back-end, data, security, testing, DevOps and system design skills.

### Common mistakes
- Too many features and nothing finished; no tests or docs; no live demo; secrets in the repository.

### Interview answer
"My capstone is a multi-tenant appointment-booking SaaS: Next.js frontend, a Node API with clean architecture and Zod schemas shared with the frontend, PostgreSQL with row-level security and an exclusion constraint against double booking, Redis for caching, rate limits and idempotent reminder jobs. It's tested at unit, integration and E2E level, deployed on AWS in Frankfurt with Docker and a CI/CD pipeline, and documented with a system design doc and ADRs."
