import { z } from "zod";
import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { hashPassword } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import { blankProfile } from "@/content/profile";

/** Admin only: list accounts, create a login, reset a password. Checked on the server for every request. */
async function requireAdmin(userId: string) {
  const me = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!me || !isAdminEmail(me.email)) throw new HttpError(403, "Only the admin can manage users");
}

const today = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10); // India date
const password = z.string().min(8, "Password: at least 8 characters").max(200);
const bodySchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("create"),
    name: z.string().trim().min(1, "Enter the name").max(120),
    email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
    phone: z.string().trim().max(20).regex(/^[0-9+\-\s()]*$/, "Phone: digits only").optional().default(""),
    password,
  }),
  z.object({ action: z.literal("password"), userId: z.string().min(1).max(60), password }),
]);

export const GET = authed(async ({ userId }) => {
  await requireAdmin(userId);
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: { id: true, email: true, createdAt: true, profile: { select: { fullName: true, phone: true } } },
  });
  return { users: users.map((u) => ({ id: u.id, email: u.email, name: u.profile?.fullName ?? "", phone: u.profile?.phone ?? "", createdAt: u.createdAt, admin: isAdminEmail(u.email), me: u.id === userId })) };
});

export const POST = authed(async ({ userId, req }) => {
  await requireAdmin(userId);
  const body = await parseBody(req, bodySchema);
  if (body.action === "create") {
    if (await prisma.user.findUnique({ where: { email: body.email } })) throw new HttpError(409, "An account with this email already exists");
    const user = await prisma.user.create({
      data: {
        email: body.email,
        passwordHash: await hashPassword(body.password),
        profile: { create: blankProfile(body.name, body.email, body.phone) },
        settings: { create: { programStart: today() } },
      },
      select: { id: true },
    });
    return { ok: true, id: user.id };
  }
  const target = await prisma.user.findUnique({ where: { id: body.userId }, select: { id: true } });
  if (!target) throw new HttpError(404, "User not found");
  await prisma.user.update({ where: { id: body.userId }, data: { passwordHash: await hashPassword(body.password) } });
  return { ok: true };
});
