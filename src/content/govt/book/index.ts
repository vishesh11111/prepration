/** The complete study book: one textbook-style chapter per topic (sections match LESSON_STEPS). */
import type { Chapter } from "./types";
import { DBMS_BOOK } from "./dbms";
import { CN_BOOK } from "./cn";
import { OS_BOOK } from "./os";
import { DSA_BOOK } from "./dsa";
import { SE_COA_BOOK } from "./se-coa";
import { SEC_WEB_BOOK } from "./sec-web";
import { THEORY_BOOK } from "./theory";
import { APT_BOOK } from "./aptitude";
import { PACK_BOOK } from "../packs";

export type { Chapter, BookSection } from "./types";
export const BOOK: Record<string, Chapter> = { ...DBMS_BOOK, ...CN_BOOK, ...OS_BOOK, ...DSA_BOOK, ...SE_COA_BOOK, ...SEC_WEB_BOOK, ...THEORY_BOOK, ...APT_BOOK, ...PACK_BOOK };
