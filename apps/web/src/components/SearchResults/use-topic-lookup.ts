"use client";

import { useEffect, useState } from "react";

import { fetchTopicLookup } from "@/lib/content-search/fetch-topic-lookup";
import type { SearchTopicLookup } from "@/lib/content-search/fetch-topic-lookup";

type TopicLookupState = Readonly<{
  topics: Map<string, SearchTopicLookup>;
  isLoading: boolean;
}>;

type TopicLookupResult = Readonly<{
  key: string;
  topics: Map<string, SearchTopicLookup>;
}>;

const EMPTY_TOPICS = new Map<string, SearchTopicLookup>();

export function useTopicLookup(ids: readonly string[]): TopicLookupState {
  const key = [...new Set(ids)]
    .toSorted((a, b) => a.localeCompare(b))
    .join(",");
  const [result, setResult] = useState<TopicLookupResult | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const requestedIds = key.split(",").filter(Boolean);
    fetchTopicLookup(requestedIds, controller.signal)
      .then((resolved) => {
        if (!controller.signal.aborted) {
          setResult({ key, topics: resolved });
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          // eslint-disable-next-line no-console -- a failed lookup just leaves ids unresolved; log for observability
          console.error("Topic lookup failed", error);
          setResult({ key, topics: EMPTY_TOPICS });
        }
      });
    return () => {
      controller.abort();
    };
  }, [key]);

  return {
    topics: result?.key === key ? result.topics : EMPTY_TOPICS,
    isLoading: result?.key !== key,
  };
}
