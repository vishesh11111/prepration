/** Beginner layer for every lesson ("In simple words", solved example, remember, traps). Aligned 1:1 with LESSON_STEPS. */
import type { EasySection } from "./types";
import { DBMS_EASY } from "./dbms";
import { CN_EASY } from "./cn";
import { OS_EASY } from "./os";
import { DSA_EASY } from "./dsa";
import { SE_COA_EASY } from "./se-coa";
import { SEC_WEB_EASY } from "./sec-web";
import { THEORY_EASY } from "./theory";
import { APT_EASY } from "./aptitude";
import { PACK_EASY } from "../packs";

export type { EasySection } from "./types";
export const EASY: Record<string, EasySection[]> = { ...DBMS_EASY, ...CN_EASY, ...OS_EASY, ...DSA_EASY, ...SE_COA_EASY, ...SEC_WEB_EASY, ...THEORY_EASY, ...APT_EASY, ...PACK_EASY };
