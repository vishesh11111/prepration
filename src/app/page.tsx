import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { ACCOUNT_ITEM, COURSE, normalisePrefs } from "@/lib/account";

export const dynamic = "force-dynamic";

/** Home = the landing page of the student's main course. */
export default async function Home() {
  const userId = await currentUserId();
  if (!userId) redirect("/login");
  const item = await prisma.visaItem.findUnique({ where: { userId_itemId: { userId, itemId: ACCOUNT_ITEM } } });
  let raw: unknown = null;
  try { raw = item ? JSON.parse(item.notes) : null; } catch { raw = null; }
  redirect(COURSE[normalisePrefs(raw).main].home);
}
