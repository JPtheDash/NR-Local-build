"use client";

import { useEffect } from "react";

const SMOOTH_SCROLL_CLASS = "scroll-smooth";
const SMOOTH_SCROLL_FALLBACK_MS = 1000;

function isPrimaryClick(event: MouseEvent) {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

function isSamePageAnchorLink(anchor: HTMLAnchorElement) {
  const href = anchor.getAttribute("href");
  if (!href) {
    return false;
  }
  const url = new URL(href, window.location.href);
  return url.hash !== "" && url.pathname === window.location.pathname;
}

/**
 * Next.js and the browser both jump to anchors via the native `scrollIntoView()`
 * API, which reads `scroll-behavior` off <html> at call time. Leaving `scroll-smooth`
 * on permanently animates every such call, including route-change-to-top and direct
 * hash page loads. This scopes the class to only the moment a same-page anchor link
 * is clicked, so unrelated navigations stay instant.
 */
export function SmoothAnchorScroll() {
  useEffect(() => {
    const root = document.documentElement;
    let timeoutId: number | undefined;

    const clearSmoothScroll = () => {
      root.classList.remove(SMOOTH_SCROLL_CLASS);
      window.removeEventListener("scrollend", clearSmoothScroll);
    };

    const handleClick = (event: MouseEvent) => {
      if (!isPrimaryClick(event)) {
        return;
      }
      const anchor =
        event.target instanceof Element ? event.target.closest("a") : null;
      if (!anchor || !isSamePageAnchorLink(anchor)) {
        return;
      }

      window.clearTimeout(timeoutId);
      root.classList.add(SMOOTH_SCROLL_CLASS);
      window.addEventListener("scrollend", clearSmoothScroll, { once: true });
      timeoutId = window.setTimeout(
        clearSmoothScroll,
        SMOOTH_SCROLL_FALLBACK_MS,
      );
    };

    document.addEventListener("click", handleClick, { capture: true });

    return () => {
      document.removeEventListener("click", handleClick, { capture: true });
      window.clearTimeout(timeoutId);
      window.removeEventListener("scrollend", clearSmoothScroll);
      root.classList.remove(SMOOTH_SCROLL_CLASS);
    };
  }, []);

  return null;
}
