/** All content packs: new syllabus topics (every layer) and extra questions for existing topics. */
import type { Pack, QRow } from "./types";
import { IBPS_EXTRA } from "./ibps-extra";
import { NET_EXTRA } from "./net-extra";
import { PAPER1 } from "./paper1";
import { QBANK_PACKS } from "./qbank";
import { SYL_COA } from "./syllabus-coa";
import { SYL_CN } from "./syllabus-cn";
import { SYL_OS_DB } from "./syllabus-os-db";
import { SYL_ALGO } from "./syllabus-algo";
import { SYL_THEORY } from "./syllabus-theory";
import { SYL_SE_PROG } from "./syllabus-se-prog";
import { SYL_APT } from "./syllabus-apt";
import { SYL_GA } from "./syllabus-ga";
import { SYL_GS } from "./syllabus-gs";
import { SYL_SSC_MATH } from "./syllabus-ssc-math";

/** SYL_*: full-syllabus packs added after auditing the official IBPS SO IT, UGC NET CS (87) and GATE CS 2027 syllabi. */
export const PACKS: Pack[] = [IBPS_EXTRA, NET_EXTRA, PAPER1, ...QBANK_PACKS, SYL_COA, SYL_CN, SYL_OS_DB, SYL_ALGO, SYL_THEORY, SYL_SE_PROG, SYL_APT, SYL_GA, SYL_GS, SYL_SSC_MATH];

export const PACK_TOPICS = PACKS.flatMap((p) => p.topics ?? []);
export const PACK_STEPS = Object.assign({}, ...PACKS.map((p) => p.steps ?? {})) as Record<string, string[]>;
export const PACK_BOOK = Object.assign({}, ...PACKS.map((p) => p.book ?? {})) as NonNullable<Pack["book"]>;
export const PACK_EASY = Object.assign({}, ...PACKS.map((p) => p.easy ?? {})) as NonNullable<Pack["easy"]>;
export const PACK_QUESTIONS: QRow[] = PACKS.flatMap((p) => p.questions ?? []);
export type { QKind } from "./types";
export { QKIND_LABEL } from "./types";
