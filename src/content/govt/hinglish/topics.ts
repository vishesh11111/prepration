/** Per-topic Hinglish content, merged from the subject files. */
import type { HinglishTopic } from "./types";
import { HL_DBMS } from "./dbms";
import { HL_DBMS2 } from "./dbms2";
import { HL_CN } from "./cn";
import { HL_CN2 } from "./cn2";
import { HL_OS } from "./os";
import { HL_DSA } from "./dsa";
import { HL_SE_COA } from "./se-coa";
import { HL_SEC_WEB } from "./sec-web";
import { HL_THEORY } from "./theory";
import { HL_MATH_AI } from "./math-ai";
import { HL_APTITUDE } from "./aptitude";
import { HL_PAPER1 } from "./paper1";
import { HL_SYLLABUS } from "./syllabus";
import { HL_GS } from "./gs";

export const HINGLISH_TOPICS: Record<string, HinglishTopic> = {
  ...HL_DBMS,
  ...HL_DBMS2,
  ...HL_CN,
  ...HL_CN2,
  ...HL_OS,
  ...HL_DSA,
  ...HL_SE_COA,
  ...HL_SEC_WEB,
  ...HL_THEORY,
  ...HL_MATH_AI,
  ...HL_APTITUDE,
  ...HL_PAPER1,
  ...HL_SYLLABUS,
  ...HL_GS,
};
