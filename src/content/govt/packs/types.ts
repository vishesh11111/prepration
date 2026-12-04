import type { Topic } from "../topics";
import type { Chapter } from "../book/types";
import type { EasySection } from "../easy/types";

/**
 * Question formats used by IBPS / UGC NET / GATE papers (all single-correct, 4 options):
 *   mcq    — plain question
 *   ar     — Assertion (A) and Reason (R)
 *   stmt   — "Consider the statements I, II, III … which are correct?"
 *   match  — match List-I with List-II, choose the code
 *   order  — arrange in the correct sequence
 *   output — predict the output of a code snippet
 *   num    — numerical problem
 */
export type QKind = "mcq" | "ar" | "stmt" | "match" | "order" | "output" | "num";
export const QKIND_LABEL: Record<QKind, string> = {
  mcq: "MCQ", ar: "Assertion–Reason", stmt: "Statement-based", match: "Match the following", order: "Sequence / order", output: "Code output", num: "Numerical",
};

/** [topicId, question (may contain line breaks), 4 options, correct index, explanation, kind] */
export type QRow = [string, string, [string, string, string, string], 0 | 1 | 2 | 3, string, QKind?];

/** Standard Assertion–Reason options used by NTA/IBPS. */
export const AR_OPTIONS: [string, string, string, string] = [
  "Both A and R are true and R is the correct explanation of A",
  "Both A and R are true but R is NOT the correct explanation of A",
  "A is true but R is false",
  "A is false but R is true",
];

/** A content pack: new topics with every layer, and/or extra questions for existing topics. */
export type Pack = {
  topics?: Topic[];
  steps?: Record<string, string[]>;
  book?: Record<string, Chapter>;
  easy?: Record<string, EasySection[]>;
  questions?: QRow[];
};
