// Vercel build: prisma generate → prisma migrate deploy → next build.
// If DIRECT_URL is not set, derive it from DATABASE_URL (Neon: drop "-pooler" from the host and the pgbouncer flag),
// so a missing variable never breaks the deploy. Secrets are never printed.
import { execSync } from "node:child_process";

const env = { ...process.env };
if (!env.DATABASE_URL) {
  console.error("✗ DATABASE_URL is not set. Add it in Vercel → Project → Settings → Environment Variables (Production and Preview), then redeploy.");
  process.exit(1);
}
if (!env.DIRECT_URL) {
  try {
    const u = new URL(env.DATABASE_URL);
    u.hostname = u.hostname.replace("-pooler.", ".");
    u.searchParams.delete("pgbouncer");
    env.DIRECT_URL = u.toString();
    console.warn(`⚠ DIRECT_URL not set — using a direct connection derived from DATABASE_URL (host ${u.hostname}). Set DIRECT_URL in Vercel to silence this.`);
  } catch {
    env.DIRECT_URL = env.DATABASE_URL;
    console.warn("⚠ DIRECT_URL not set and DATABASE_URL could not be parsed — using DATABASE_URL for migrations.");
  }
}

const run = (cmd) => {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, { stdio: "inherit", env });
};
run("npx prisma generate");
run("npx prisma migrate deploy");
run("npx next build");
