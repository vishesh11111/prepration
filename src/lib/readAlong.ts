/**
 * Read-along: while text is read aloud, the block being read gets a soft yellow background, the word being
 * spoken a strong yellow highlight with a 👉 pointer, and the page (or the scrolling box) follows along.
 * Browser only.
 */
import { speakSegments, type SpeakOptions } from "./tts";

const READABLE = "h1,h2,h3,h4,h5,p,li,td,th,dt,dd,summary,label,blockquote,figcaption,[data-read]";
const SKIP = "pre, .code-block, [data-no-read], [aria-hidden=true], script, style, button, input, select, textarea, svg";
const WORD = /[\p{L}\p{M}\p{N}]+/gu;
const HL = "tts-word";

/** Element text without nested buttons/inputs/code blocks. */
export function textOf(el: HTMLElement): string {
  const clone = el.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("button, input, select, textarea, pre, .code-block, [data-no-read], svg").forEach((n) => n.remove());
  return (clone.innerText || clone.textContent || "").trim();
}

/** Is `el` inside a part that is never read (code, buttons, "no-read" areas) — looking only up to `root`? */
function skipped(el: Element | null, root: Element, sel = SKIP): boolean {
  for (let p = el; p && p !== root.parentElement; p = p.parentElement) {
    if (p === root) return p.matches(sel) && p.matches("pre, .code-block, button, input, select, textarea, svg");
    if (p.matches(sel)) return true;
  }
  return false;
}

/** The visible text blocks inside `root`, in reading order (outermost only; the root itself if it has none). */
export function readableBlocks(root: HTMLElement): HTMLElement[] {
  const all = Array.from(root.querySelectorAll<HTMLElement>(READABLE));
  const set = new Set(all);
  const blocks = all.filter((el) => {
    if (skipped(el, root, "pre, .code-block, [data-no-read], [aria-hidden=true], script, style")) return false;
    if (!el.offsetParent && el.getClientRects().length === 0) return false;
    for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (set.has(p)) return false; // a <p> in an <li> is read with the <li>
    return !!textOf(el).trim();
  });
  return blocks.length ? blocks : textOf(root).trim() ? [root] : [];
}

type Word = { w: string; node: Text; start: number; end: number };

function wordsIn(el: HTMLElement): Word[] {
  const out: Word[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (skipped(n.parentElement, el) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    for (const m of n.data.matchAll(WORD)) out.push({ w: m[0].toLowerCase(), node: n, start: m.index ?? 0, end: (m.index ?? 0) + m[0].length });
  }
  return out;
}

type HighlightApi = { reg: { set(n: string, h: unknown): void; delete(n: string): void }; Highlight: new (...r: Range[]) => unknown };
const highlightApi = (): HighlightApi | null => {
  const C = (globalThis as unknown as { CSS?: { highlights?: HighlightApi["reg"] } }).CSS;
  const H = (globalThis as unknown as { Highlight?: HighlightApi["Highlight"] }).Highlight;
  return C?.highlights && H ? { reg: C.highlights, Highlight: H } : null;
};

/** The nearest scrolling box around an element (the AI box, a dialog…) or null for the page. */
function scroller(el: Element): HTMLElement | null {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if ((o === "auto" || o === "scroll") && p.scrollHeight > p.clientHeight + 4) return p;
  }
  return null;
}

let finger: HTMLDivElement | null = null;
function pointer(): HTMLDivElement {
  if (finger && document.body.contains(finger)) return finger;
  finger = document.createElement("div");
  finger.className = "tts-finger";
  finger.setAttribute("aria-hidden", "true");
  finger.textContent = "👉";
  document.body.appendChild(finger);
  return finger;
}
export function clearReadAlong() {
  highlightApi()?.reg.delete(HL);
  if (finger) finger.style.opacity = "0";
  document.querySelectorAll(".tts-reading").forEach((e) => e.classList.remove("tts-reading"));
}

/** Keeps a rectangle in view inside its scrolling box (or the window), smoothly and not too often. */
let lastScroll = 0;
function follow(anchor: Element, rect: DOMRect) {
  const box = scroller(anchor);
  const top = box ? box.getBoundingClientRect().top : 0;
  const bottom = box ? box.getBoundingClientRect().bottom : window.innerHeight;
  const now = Date.now();
  if ((rect.top < top + 60 || rect.bottom > bottom - 90) && now - lastScroll > 500) {
    lastScroll = now;
    const delta = rect.top - (top + (bottom - top) * 0.35);
    if (box) box.scrollBy({ top: delta, behavior: "smooth" }); else window.scrollBy({ top: delta, behavior: "smooth" });
  }
}

/** Follows the spoken words through one block: highlights the matching word and moves the pointer to it. */
export function wordFollower(el: HTMLElement) {
  const words = wordsIn(el);
  let pos = 0;
  return (spoken: string) => {
    const s = spoken.toLowerCase();
    // the spoken text may add or drop a few words (symbols read out, code skipped) — look a little ahead
    for (let k = pos; k < Math.min(words.length, pos + 14); k++) {
      const w = words[k]!;
      if (w.w !== s) continue;
      pos = k + 1;
      const r = document.createRange();
      try { r.setStart(w.node, w.start); r.setEnd(w.node, w.end); } catch { return; }
      const api = highlightApi();
      if (api) api.reg.set(HL, new api.Highlight(r));
      const rect = r.getBoundingClientRect();
      if (!rect.width && !rect.height) return;
      const f = pointer();
      // the pointer sits in the margin left of the block, on the line being spoken — it never covers text
      const gutter = el.getBoundingClientRect().left - 30;
      const side = gutter > 2;
      const left = side ? gutter : rect.left + rect.width / 2 - 10;
      const top = side ? rect.top + rect.height / 2 - 11 : rect.bottom + 1;
      f.textContent = side ? "👉" : "👆";
      f.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
      f.style.opacity = "1";
      follow(w.node.parentElement ?? el, rect);
      return;
    }
  };
}

/**
 * Reads `root` aloud block by block with the read-along highlight. Returns when finished or stopped.
 * `id` is the player id (a Listen button shows "Stop" while its id is playing).
 */
export async function readElement(root: HTMLElement, opts: SpeakOptions, id: string): Promise<void> {
  const blocks = readableBlocks(root);
  if (!blocks.length) return;
  let current: HTMLElement | null = null;
  try {
    await speakSegments(blocks.map((el) => {
      let onWord: ((w: string) => void) | null = null;
      return {
        text: textOf(el),
        onStart: () => {
          current?.classList.remove("tts-reading");
          current = el;
          el.classList.add("tts-reading");
          onWord = wordFollower(el);
          follow(el, el.getBoundingClientRect());
        },
        onWord: (w: string) => onWord?.(w),
        onEnd: () => el.classList.remove("tts-reading"),
      };
    }), opts, id);
  } finally {
    clearReadAlong();
  }
}
