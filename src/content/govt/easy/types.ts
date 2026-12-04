/** The beginner layer of a lesson: read this first, then the full explanation. */
export type EasySection = {
  /** "In simple words" — the idea with an everyday comparison, no jargon */
  simple: string;
  /** a fully solved exam-style question, one small step at a time */
  solved?: { problem: string; steps: string[]; answer: string };
  /** one line to remember (trick, formula or mnemonic) */
  remember: string;
  /** mistakes students commonly make in the exam */
  traps?: string[];
};
