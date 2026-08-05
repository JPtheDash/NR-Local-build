"use client";

import { useEffect, useState } from "react";

import { fetchAuthorLookup } from "@/lib/content-search/fetch-author-lookup";
import type { SearchAuthorLookup } from "@/lib/content-search/fetch-author-lookup";

export function useAuthorLookup(
  ids: readonly string[],
): Map<string, SearchAuthorLookup> {
  const key = [...new Set(ids)]
    .toSorted((a, b) => a.localeCompare(b))
    .join(",");
  const [authors, setAuthors] = useState<Map<string, SearchAuthorLookup>>(
    () => new Map(),
  );

  useEffect(() => {
    const controller = new AbortController();
    const requestedIds = key.split(",").filter(Boolean);
    fetchAuthorLookup(requestedIds, controller.signal)
      .then((resolved) => {
        if (!controller.signal.aborted) {
          setAuthors(resolved);
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          // eslint-disable-next-line no-console -- a failed lookup just leaves ids unresolved; log for observability
          console.error("Author lookup failed", error);
        }
      });
    return () => {
      controller.abort();
    };
  }, [key]);

  return authors;
}
