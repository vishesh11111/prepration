import { prisma } from "@/lib/db";
import { authed, HttpError } from "@/lib/api";
import { allStudyCards } from "@/lib/cardsServer";
import { DECKS } from "@/lib/studyCards";
import { getSettings } from "@/lib/services/plan";
import { todayIn } from "@/lib/schedule/dates";

/**
 * GET /api/cards?deck=month:1 | ?topics=a,b | ?due=1
 * Returns the cards of the selection, the learner's review state for them, and a per-deck summary.
 */
export const GET = authed(async ({ userId, req }) => {
  const url = new URL(req.url);
  const deck = url.searchParams.get("deck");
  const topics = url.searchParams.get("topics")?.split(",").filter(Boolean).slice(0, 50);
  const dueOnly = url.searchParams.get("due") === "1";
  const s = await getSettings(userId);
  const today = todayIn(s.timezone);
  const { cards } = allStudyCards();
  const states = await prisma.flashcardState.findMany({
    where: { userId, OR: [{ cardId: { startsWith: "t:" } }, { cardId: { startsWith: "iq:" } }, { cardId: { startsWith: "en:" } }] },
    select: { cardId: true, due: true, reps: true, interval: true, lapses: true },
  });
  const st = new Map(states.map((x) => [x.cardId, x]));

  let selected = cards;
  if (topics?.length) { const set = new Set(topics); selected = cards.filter((c) => c.topicId && set.has(c.topicId) && c.deck.startsWith("month:")); }
  else if (dueOnly) selected = cards.filter((c) => (st.get(c.id)?.due ?? "9999") <= today);
  else if (deck) {
    if (!DECKS.some((d) => d.id === deck)) throw new HttpError(404, "Unknown deck");
    selected = cards.filter((c) => c.deck === deck);
  } else selected = [];

  const summary = DECKS.map((d) => {
    const ids = cards.filter((c) => c.deck === d.id);
    return {
      ...d,
      total: ids.length,
      learned: ids.filter((c) => (st.get(c.id)?.reps ?? 0) >= 2).length,
      due: ids.filter((c) => (st.get(c.id)?.due ?? "9999") <= today).length,
    };
  });
  return {
    today,
    cards: selected,
    states: selected.map((c) => st.get(c.id)).filter(Boolean),
    summary,
    dueTotal: cards.filter((c) => (st.get(c.id)?.due ?? "9999") <= today).length,
  };
});
