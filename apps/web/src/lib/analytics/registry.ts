import type { TrackPayload } from "@/lib/analytics/adapters/types";

import type { Lane } from "./lanes";
import type {
  TrackingEvent,
  TrackingEventType,
  TrackingIdentity,
} from "./taxonomy";

export type LaneTransform = (
  event: TrackingEvent,
  identity: TrackingIdentity,
) => TrackPayload;

export type EventRoute = {
  lanes: Lane[];
  /** Optional per-lane override of the default payload shaping. */
  transforms?: Partial<Record<Lane, LaneTransform>>;
};

/**
 * Pure routing data: which lanes each event takes. Read depth is the canonical
 * split — every watermark goes to Recombee, only the session max goes to the CDP.
 */
export const ROUTING: Record<TrackingEventType, EventRoute> = {
  article_viewed: { lanes: ["rudderstack", "gtm", "recombee", "algolia"] },
  read_depth_watermark: { lanes: ["recombee"] },
  read_depth_max: { lanes: ["rudderstack", "gtm"] },
  search_performed: { lanes: ["rudderstack", "gtm"] },
  // Algolia's own click Insights (queryID + position) already fires natively
  // via search-insights in ContentListingResults — no need to duplicate it
  // through the dispatcher's algolia lane, which has no notion of queryID.
  search_result_clicked: { lanes: ["rudderstack", "gtm"] },
  // Recombee only consumes the attributed subset (a recommendation click);
  // the follow sets themselves sync server-side as user properties.
  follow_toggled: { lanes: ["rudderstack", "gtm", "recombee"] },
  // Video progress mirrors read depth: every watermark feeds Recombee,
  // only the session max reaches the CDP.
  video_playback_started: { lanes: ["rudderstack", "gtm", "recombee"] },
  video_progress_watermark: { lanes: ["recombee"] },
  video_progress_max: { lanes: ["rudderstack", "gtm"] },
};
