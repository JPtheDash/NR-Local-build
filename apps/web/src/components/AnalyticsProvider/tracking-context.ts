import { createContext, use } from "react";

import type { Track } from "@/lib/analytics/dispatcher";

export const TrackingContext = createContext<Track | undefined>(undefined);

/** The one API components use to emit an event; vendor SDKs are never called directly. */
export function useTracking(): Track {
  const track = use(TrackingContext);
  if (!track) {
    throw new Error("useTracking must be used within <AnalyticsProvider>");
  }
  return track;
}
