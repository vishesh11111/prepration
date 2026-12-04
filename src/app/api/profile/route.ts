import { prisma } from "@/lib/db";
import { authed, parseBody } from "@/lib/api";
import { profileSchema } from "@/lib/schemas";

export const GET = authed(async ({ userId }) => prisma.profile.findUnique({ where: { userId } }));

export const PUT = authed(async ({ userId, req }) => {
  const data = await parseBody(req, profileSchema);
  return prisma.profile.update({ where: { userId }, data });
});
