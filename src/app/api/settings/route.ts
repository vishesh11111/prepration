import { prisma } from "@/lib/db";
import { authed, parseBody } from "@/lib/api";
import { settingsSchema } from "@/lib/schemas";
import { aiStatus } from "@/lib/ai/provider";

export const GET = authed(async ({ userId }) => {
  const settings = await prisma.settings.findUnique({ where: { userId } });
  return { settings, ai: aiStatus() };
});

export const PUT = authed(async ({ userId, req }) => {
  const data = await parseBody(req, settingsSchema);
  return prisma.settings.update({ where: { userId }, data });
});
