import { prisma } from "@/lib/db";
import { authed, parseBody, HttpError } from "@/lib/api";
import { flashcardReviewSchema } from "@/lib/schemas";
import { allStudyCards } from "@/lib/cardsServer";
import { sm2 } from "@/lib/srs";
import { getSettings } from "@/lib/services/plan";
import { todayIn } from "@/lib/schedule/dates";

export const GET = authed(async ({ userId }) => {
  const s = await getSettings(userId);
  const today = todayIn(s.timezone);
  const states = await prisma.flashcardState.findMany({ where: { userId } });
  return { today, states };
});

export const POST = authed(async ({ userId, req }) => {
  const body = await parseBody(req, flashcardReviewSchema);
  if (!allStudyCards().byId.has(body.cardId)) throw new HttpError(404, "Unknown card");
  const s = await getSettings(userId);
  const today = todayIn(s.timezone);
  const prev = await prisma.flashcardState.findUnique({ where: { userId_cardId: { userId, cardId: body.cardId } } });
  const next = sm2(prev ?? { ease: 2.5, interval: 0, reps: 0, lapses: 0 }, body.grade, today);
  return prisma.flashcardState.upsert({
    where: { userId_cardId: { userId, cardId: body.cardId } },
    create: { userId, cardId: body.cardId, deck: body.deck, ...next, lastSeen: new Date() },
    update: { ...next, lastSeen: new Date() },
  });
});
