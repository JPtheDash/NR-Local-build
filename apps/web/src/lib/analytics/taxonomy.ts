import type { FollowTargetType } from "@/lib/follows/follow-target-types";

/** The canonical id every lane personalizes against, plus its auth status. */
export type TrackingIdentity = {
  id: string;
  isAuthenticated: boolean;
};

type DefineEvent<TType extends string, TProperties> = {
  type: TType;
  properties: TProperties;
};

export type ArticleViewedEvent = DefineEvent<
  "article_viewed",
  { articleId: string; recommId?: string }
>;

export type ReadDepthWatermarkEvent = DefineEvent<
  "read_depth_watermark",
  {
    articleId: string;
    depth: number;
    recommId?: string;
    /** Seconds spent on the article so far; feeds Recombee's timeSpent. */
    timeSpentSeconds?: number;
  }
>;

export type ReadDepthMaxEvent = DefineEvent<
  "read_depth_max",
  { articleId: string; depth: number }
>;

export type SearchPerformedEvent = DefineEvent<
  "search_performed",
  { query: string; resultCount?: number }
>;

export type SearchResultClickedEvent = DefineEvent<
  "search_result_clicked",
  { query: string; articleId: string; articleSlug: string; position: number }
>;

export type FollowToggledEvent = DefineEvent<
  "follow_toggled",
  {
    targetType: FollowTargetType;
    targetId: string;
    active: boolean;
    /** Recombee attribution — present when the control rendered a recommendation. */
    recommId?: string;
  }
>;

export type VideoPlaybackStartedEvent = DefineEvent<
  "video_playback_started",
  {
    /** The media article behind the video; keys the Recombee item. */
    articleId?: string;
    /** Recombee attribution when playback started from a recommendation. */
    recommId?: string;
    videoSrc: string;
    videoTitle?: string;
    /** Hosted-platform embeds report no further progress. */
    playbackMode: "native" | "embed";
  }
>;

export type VideoProgressWatermarkEvent = DefineEvent<
  "video_progress_watermark",
  {
    articleId?: string;
    recommId?: string;
    videoSrc: string;
    videoTitle?: string;
    progress: number;
    /** Seconds of actual playback so far (seeks excluded); feeds Recombee's timeSpent. */
    timeSpentSeconds?: number;
  }
>;

export type VideoProgressMaxEvent = DefineEvent<
  "video_progress_max",
  {
    articleId?: string;
    recommId?: string;
    videoSrc: string;
    videoTitle?: string;
    progress: number;
  }
>;

/** The single source of truth for what may be tracked — `track()` is checked against it. */
export type TrackingEvent =
  | ArticleViewedEvent
  | ReadDepthWatermarkEvent
  | ReadDepthMaxEvent
  | SearchPerformedEvent
  | SearchResultClickedEvent
  | FollowToggledEvent
  | VideoPlaybackStartedEvent
  | VideoProgressWatermarkEvent
  | VideoProgressMaxEvent;

export type TrackingEventType = TrackingEvent["type"];

/** Human-readable names for lanes that key on a display string (RudderStack). */
export const EVENT_NAMES: Record<TrackingEventType, string> = {
  article_viewed: "Article Viewed",
  read_depth_watermark: "Read Depth Watermark",
  read_depth_max: "Read Depth Reached",
  search_performed: "Search Performed",
  search_result_clicked: "Search Result Clicked",
  follow_toggled: "Follow Toggled",
  video_playback_started: "Video Playback Started",
  video_progress_watermark: "Video Progress Watermark",
  video_progress_max: "Video Progress Reached",
};

/**
 * GA4 event names for the GTM lane. `article_view` is custom so it never collides
 * with GA4's auto-collected `page_view`; `view_search_results` is the GA4 standard.
 */
export const GA4_EVENT_NAMES: Record<TrackingEventType, string> = {
  article_viewed: "article_view",
  read_depth_watermark: "read_depth_watermark",
  read_depth_max: "read_depth_reached",
  search_performed: "view_search_results",
  // No GA4 standard equivalent for a search result click.
  search_result_clicked: "search_result_clicked",
  follow_toggled: "follow_toggled",
  // GA4's standard enhanced-measurement names for video engagement.
  video_playback_started: "video_start",
  video_progress_watermark: "video_progress",
  video_progress_max: "video_progress_reached",
};

export function assertNever(value: never): never {
  throw new Error(`Unhandled tracking case: ${JSON.stringify(value)}`);
}
