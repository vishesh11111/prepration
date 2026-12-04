import type React from "react";

/**
 * Opt-in: attach as onClickCapture on a container (e.g. the calendar date popup) so links inside it
 * that lead to a DIFFERENT route open in a new tab and the popup stays open. Everywhere else links
 * navigate normally in the same tab. Same-page links (query/hash only), downloads, modifier-clicks
 * and links marked data-same-tab keep normal behaviour.
 */
export function openRouteLinksInNewTab(e: React.MouseEvent<HTMLElement>) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = (e.target as HTMLElement).closest("a");
  if (!a || !a.getAttribute("href") || a.hasAttribute("download") || a.dataset.sameTab !== undefined) return;
  if (a.target && a.target !== "_self") return;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return;
  if (url.pathname === window.location.pathname) return;
  e.preventDefault();
  e.stopPropagation();
  window.open(url.toString(), "_blank", "noopener");
}
