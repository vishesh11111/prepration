import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { ACCOUNT_ITEM, COURSE_IDS, normalisePrefs } from "@/lib/account";
import { isAdminEmail } from "@/lib/admin";

/**
 * The student's account: name and email (login), password, and the chosen courses.
 * Course choice lives in the per-user key/value table (VisaItem "account:prefs") — no schema change needed.
 */
const course = z.enum(COURSE_IDS as [string, ...string[]]);
const bodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("profile"), name: z.string().trim().min(1, "Enter your name").max(120), email: z.string().trim().email().max(200) }),
  z.object({ action: z.literal("courses"), courses: z.array(course).min(1, "Choose at least one course").max(3), main: course }),
  z.object({ action: z.literal("password"), current: z.string().min(1).max(200), next: z.string().min(10, "At least 10 characters").max(200) }),
]);

async function readPrefs(userId: string) {
  const item = await prisma.visaItem.findUnique({ where: { userId_itemId: { userId, itemId: ACCOUNT_ITEM } } });
  let raw: unknown = null;
  try { raw = item ? JSON.parse(item.notes) : null; } catch { raw = null; }
  return { prefs: normalisePrefs(raw), chosen: !!item };
}

export const GET = authed(async ({ userId }) => {
  const [user, profile, p] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { email: true, createdAt: true } }),
    prisma.profile.findUnique({ where: { userId }, select: { fullName: true } }),
    readPrefs(userId),
  ]);
  if (!user) throw new HttpError(404, "Account not found");
  return { email: user.email, name: profile?.fullName ?? "", since: user.createdAt, prefs: p.prefs, chosen: p.chosen, admin: isAdminEmail(user.email) };
});

export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, bodySchema);
  if (body.action === "profile") {
    const email = body.email.toLowerCase();
    const meNow = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
    // the admin address gives admin rights — nobody can switch to it
    if (isAdminEmail(email) && !isAdminEmail(meNow?.email)) throw new HttpError(403, "This email is reserved for the admin");
    const other = await prisma.user.findUnique({ where: { email } });
    if (other && other.id !== userId) throw new HttpError(409, "This email is already used by another account");
    await prisma.user.update({ where: { id: userId }, data: { email } });
    await prisma.profile.updateMany({ where: { userId }, data: { fullName: body.name, email } });
    return { ok: true };
  }
  if (body.action === "courses") {
    const notes = JSON.stringify(normalisePrefs({ courses: body.courses, main: body.main }));
    await prisma.visaItem.upsert({ where: { userId_itemId: { userId, itemId: ACCOUNT_ITEM } }, create: { userId, itemId: ACCOUNT_ITEM, notes }, update: { notes } });
    return { ok: true };
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !(await verifyPassword(body.current, user.passwordHash))) throw new HttpError(400, "Current password is wrong");
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(body.next) } });
  return { ok: true };
});
