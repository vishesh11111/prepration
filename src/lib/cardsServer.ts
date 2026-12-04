import "server-only";
import { getDeepLesson, getInterviewHi, getTopicHi } from "./deep";
import { buildAllCards, type StudyCard } from "./studyCards";

let cache: { cards: StudyCard[]; byId: Map<string, StudyCard> } | null = null;

/** All generated study cards (cached in production; rebuilt in dev so content edits show up). */
export function allStudyCards() {
  if (!cache || process.env.NODE_ENV !== "production") {
    const cards = buildAllCards(getDeepLesson, getTopicHi, getInterviewHi);
    cache = { cards, byId: new Map(cards.map((c) => [c.id, c])) };
  }
  return cache;
}
