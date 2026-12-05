# Deployment

## Environment variables

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | yes | Connection used by the app (on Neon: the pooled `-pooler` host + `&pgbouncer=true`) |
| `DIRECT_URL` | yes | Direct (non-pooled) connection used by `prisma migrate` (locally: same as `DATABASE_URL`) |
| `SESSION_SECRET` | yes | ≥ 32 random characters; changing it signs everyone out |
| `OPENAI_API_KEY` | if AI | Server-side only. Empty = no-AI mode |
| `OPENAI_MODEL` | no | Default `gpt-4o-mini` |
| `LOG_LEVEL` | no | `debug` / `info` / `warn` / `error` |

## Option A — Docker (any VPS, AWS EC2, Lightsail)

```bash
docker build -t germany-it-academy .
docker run -d --name academy -p 3000:3000 \
  -e DATABASE_URL="postgresql://user:pass@db-host:5432/academy?schema=public" \
  -e DIRECT_URL="postgresql://user:pass@db-host:5432/academy?schema=public" \
  -e SESSION_SECRET="$(openssl rand -hex 32)" \
  -e OPENAI_API_KEY= \
  germany-it-academy
```

The container runs `prisma migrate deploy` on start, runs as a non-root user and exposes `/api/health` for health checks. Put Nginx (or a load balancer) in front for TLS:

```nginx
server {
  listen 443 ssl;
  server_name academy.example.com;
  # ssl_certificate / ssl_certificate_key (e.g. Let's Encrypt)
  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Session cookies are marked `Secure` in production, so serve the app over HTTPS.

## Option B — Node directly (PM2)

```bash
npm ci && npx prisma migrate deploy && npm run build
cp -r .next/static .next/standalone/.next/static
PORT=3000 pm2 start .next/standalone/server.js --name academy
```

## Option C — Netlify + Neon PostgreSQL

Repository: `https://github.com/vishesh11111/prepration` (the app is at the repository root). `netlify.toml` holds the build settings.

1. **Database** — a free PostgreSQL database on [Neon](https://neon.tech). Copy the **pooled** connection string (host contains `-pooler`).
   Tip: Netlify runs functions in **US East (Ohio)** by default — create the Neon project in **AWS US East 2 (Ohio)** too, or change the
   Netlify functions region (Site configuration → Functions → Region) to match your database, otherwise every query crosses continents.
2. **Import** — app.netlify.com → *Add new site → Import an existing project* → GitHub → `vishesh11111/prepration`.
   Netlify reads `netlify.toml`: build command `npm run build:deploy`, publish directory `.next`, Node 22. Leave base directory empty.
3. **Environment variables** — *Site configuration → Environment variables* (scope: Builds + Functions + Runtime):
   - `DATABASE_URL` — the pooled Neon string (`…-pooler…/neondb?sslmode=require&channel_binding=require`)
   - `SESSION_SECRET` — a new random value: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - `OPENAI_API_KEY` — optional (AI features)
   - `OPENAI_MODEL` — optional, default `gpt-4o-mini`
   - `DIRECT_URL` — optional; if not set, the build uses DATABASE_URL without `-pooler` for migrations
4. **Deploy** — *Deploy site*. The build runs `scripts/deploy-build.mjs`: prisma generate → prisma migrate deploy (creates/updates tables) → next build.
5. **First login** — open the site URL, go to `/setup` to create your account, then log in.
6. **Updates** — every `git push` to `main` redeploys automatically.

Notes: session cookies are `Secure` in production (Netlify serves HTTPS). Your local `.env` is never committed — set secrets only in the Netlify UI.
After changing an environment variable, trigger a new deploy (*Deploys → Trigger deploy*).

## Backups

The database holds all your progress. Schedule `pg_dump` (for example nightly with cron, or RDS automated backups) and test a restore at least once.

## CI

`.github/workflows/ci.yml` starts PostgreSQL, applies the migrations, and runs the typecheck, all tests and the production build on every push.

## Notes

* Login throttling is held in memory per process. If you run several instances, move it to Redis.
* The Monaco editor loads its files from the jsDelivr CDN. If the CDN is unreachable, the app falls back to a plain code editor automatically.
* Speech recognition depends on the browser (Chrome or Edge). Typing always works as a fallback.
