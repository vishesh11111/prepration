/** All content packs: new syllabus topics (every layer) and extra questions for existing topics. */
import type { Pack, QRow } from "./types";
import { IBPS_EXTRA } from "./ibps-extra";
import { NET_EXTRA } from "./net-extra";
import { PAPER1 } from "./paper1";
import { QBANK_PACKS } from "./qbank";

export const PACKS: Pack[] = [IBPS_EXTRA, NET_EXTRA, PAPER1, ...QBANK_PACKS];

export const PACK_TOPICS = PACKS.flatMap((p) => p.topics ?? []);
export const PACK_STEPS = Object.assign({}, ...PACKS.map((p) => p.steps ?? {})) as Record<string, string[]>;
export const PACK_BOOK = Object.assign({}, ...PACKS.map((p) => p.book ?? {})) as NonNullable<Pack["book"]>;
export const PACK_EASY = Object.assign({}, ...PACKS.map((p) => p.easy ?? {})) as NonNullable<Pack["easy"]>;
export const PACK_QUESTIONS: QRow[] = PACKS.flatMap((p) => p.questions ?? []);
export type { QKind } from "./types";
export { QKIND_LABEL } from "./types";
