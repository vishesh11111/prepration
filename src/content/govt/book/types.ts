/** A textbook-style chapter for one topic. `sections` line up 1:1 with LESSON_STEPS[topicId]. */
export type BookSection = {
  /** the explanation, in simple words (paragraphs separated by a blank line) */
  explain: string;
  /** a worked example */
  example?: string;
  /** where this is used in real life / in a bank's IT */
  use?: string;
};
export type Chapter = {
  /** why this topic matters, in two or three sentences */
  intro: string;
  /** real-world use cases */
  uses: string[];
  sections: BookSection[];
};
