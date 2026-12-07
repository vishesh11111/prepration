/** Hand-written Hinglish for one topic, aligned 1:1 with TOPIC.notes and EASY[topic] (simple / remember per lesson). */
export type HinglishTopic = {
  /** same order as TOPIC[id].notes — the "most important" points */
  notes: string[];
  /** same order as EASY[id] — "In simple words" per lesson */
  simple: string[];
  /** same order as EASY[id] — the notebook line ("Remember") per lesson */
  remember: string[];
};
