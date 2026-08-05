"use client";

import type { RefObject } from "react";
import { useEffect, useRef } from "react";

import { createReadDepthState } from "@/lib/analytics/read-depth";

import { useTracking } from "./tracking-context";

function computeArticlePercent(element: HTMLElement): number {
  const rect = element.getBoundingClientRect();
  const articleHeight = rect.height;
  if (articleHeight <= 0) {
    return 0;
  }
  const articleTop = rect.top + window.scrollY;
  const readLine = window.scrollY + window.innerHeight;
  const percent = ((readLine - articleTop) / articleHeight) * 100;
  return Math.max(0, Math.min(100, Math.round(percent)));
}

/**
 * Aggregates read depth client-side against the article body only: each newly
 * crossed watermark goes to Recombee, and on tab-hide the single session max
 * goes to RudderStack. Renders nothing — mount it on an article page with that
 * article's id and a ref to the article body element, so content below the
 * article (comments, recirculation) never inflates the read percentage.
 */
export function ReadDepthTracker({
  articleId,
  contentRef,
}: Readonly<{
  articleId: string;
  contentRef: RefObject<HTMLElement | null>;
}>) {
  const track = useTracking();
  const stateRef = useRef(createReadDepthState());
  const sentMaxRef = useRef(false);
  const mountedAtRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const state = stateRef.current;
    mountedAtRef.current ??= Date.now();
    const mountedAt = mountedAtRef.current;

    const handleScroll = () => {
      const element = contentRef.current;
      if (element === null) {
        return;
      }
      const depth = state.cross(computeArticlePercent(element));
      if (depth !== undefined) {
        const timeSpentSeconds = Math.round((Date.now() - mountedAt) / 1000);
        track({
          type: "read_depth_watermark",
          properties: {
            articleId,
            depth,
            ...(timeSpentSeconds > 0 ? { timeSpentSeconds } : {}),
          },
        });
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "hidden" || sentMaxRef.current) {
        return;
      }
      // visibilitychange is more reliable than beforeunload, especially on mobile.
      sentMaxRef.current = true;
      track(
        {
          type: "read_depth_max",
          properties: { articleId, depth: state.max() },
        },
        { beacon: true },
      );
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [articleId, contentRef, track]);

  return null;
}
