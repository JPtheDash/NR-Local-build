"use client";

import { use, useEffect, useRef } from "react";

import { TrackingContext } from "@/components/AnalyticsProvider/tracking-context";

export type SearchPerformedTrackerProps = Readonly<{
  query: string;
  resultCount: number;
  isLoading: boolean;
}>;

// Tolerant read, not useTracking() — SearchResultsPage renders without <AnalyticsProvider> in stories/tests.
export function SearchPerformedTracker({
  query,
  resultCount,
  isLoading,
}: SearchPerformedTrackerProps) {
  const track = use(TrackingContext);
  const lastTrackedKeyRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    // eslint-disable-next-line react-you-might-not-need-an-effect/no-event-handler -- syncing with InstantSearch's external query state settling, not a local UI event; matches React's own "log analytics on value change" Effect example.
    if (isLoading || !query.trim()) {
      return;
    }
    const key = `${query}::${resultCount}`;
    // eslint-disable-next-line react-you-might-not-need-an-effect/no-event-handler -- same as above, guarding the dedupe check.
    if (lastTrackedKeyRef.current === key) {
      return;
    }
    lastTrackedKeyRef.current = key;
    track?.({ type: "search_performed", properties: { query, resultCount } });
  }, [query, resultCount, isLoading, track]);

  return null;
}

SearchPerformedTracker.displayName = "SearchPerformedTracker";
