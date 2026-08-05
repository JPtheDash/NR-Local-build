"use client";

import { useEffect } from "react";

import { useTracking } from "./tracking-context";

function readRecommId(): string | undefined {
  return (
    new URLSearchParams(window.location.search).get("recommId") ?? undefined
  );
}

/**
 * Fires one `article_viewed` per mount — navigating to an article remounts this,
 * so each visit counts. Reads `?recommId=` so Recombee can attribute the view to
 * the recommendation that produced it.
 */
export function ArticleViewTracker({
  articleId,
}: Readonly<{ articleId: string }>) {
  const track = useTracking();

  useEffect(() => {
    const recommId = readRecommId();
    track({
      type: "article_viewed",
      properties: { articleId, ...(recommId ? { recommId } : {}) },
    });
  }, [articleId, track]);

  return null;
}
