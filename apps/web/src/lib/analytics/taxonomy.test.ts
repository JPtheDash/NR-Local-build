import { describe, expect, it } from "vitest";

import { assertNever, EVENT_NAMES, GA4_EVENT_NAMES } from "./taxonomy";

describe("EVENT_NAMES", () => {
  it("maps every event type to a display name", () => {
    expect(EVENT_NAMES.article_viewed).toBe("Article Viewed");
    expect(EVENT_NAMES.read_depth_watermark).toBe("Read Depth Watermark");
    expect(EVENT_NAMES.read_depth_max).toBe("Read Depth Reached");
    expect(EVENT_NAMES.search_performed).toBe("Search Performed");
    expect(EVENT_NAMES.search_result_clicked).toBe("Search Result Clicked");
  });
});

describe("GA4_EVENT_NAMES", () => {
  it("uses a custom article_view event so it never duplicates GA4's auto-collected page_view", () => {
    expect(GA4_EVENT_NAMES.article_viewed).toBe("article_view");
  });

  it("reports a search as the GA4 view_search_results event", () => {
    expect(GA4_EVENT_NAMES.search_performed).toBe("view_search_results");
  });

  it("keeps a search result click as a custom event with no GA4 standard equivalent", () => {
    expect(GA4_EVENT_NAMES.search_result_clicked).toBe("search_result_clicked");
  });

  it("keeps read depth as a custom event with no GA4 standard equivalent", () => {
    expect(GA4_EVENT_NAMES.read_depth_max).toBe("read_depth_reached");
  });
});

describe("assertNever", () => {
  it("throws when an unhandled case reaches it", () => {
    expect(() => assertNever("unexpected" as never)).toThrow(
      "Unhandled tracking case",
    );
  });
});
