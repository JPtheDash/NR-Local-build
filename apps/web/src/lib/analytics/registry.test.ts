import { describe, expect, it } from "vitest";

import { ROUTING } from "./registry";

describe("ROUTING", () => {
  it("sends read-depth watermarks only to Recombee", () => {
    expect(ROUTING.read_depth_watermark.lanes).toEqual(["recombee"]);
  });

  it("sends the session-max read depth to the CDP but never to Recombee", () => {
    expect(ROUTING.read_depth_max.lanes).toContain("rudderstack");
    expect(ROUTING.read_depth_max.lanes).not.toContain("recombee");
  });

  it("fans an article view out to the CDP, GTM, Recombee, and Algolia", () => {
    expect(ROUTING.article_viewed.lanes).toEqual([
      "rudderstack",
      "gtm",
      "recombee",
      "algolia",
    ]);
  });

  it("keeps GTM off the watermark stream to protect the RudderStack cap", () => {
    expect(ROUTING.read_depth_watermark.lanes).not.toContain("gtm");
    expect(ROUTING.read_depth_watermark.lanes).not.toContain("rudderstack");
  });

  it("fans a playback start out to the CDP, GTM, and Recombee", () => {
    expect(ROUTING.video_playback_started.lanes).toEqual([
      "rudderstack",
      "gtm",
      "recombee",
    ]);
  });

  it("sends video watermarks only to Recombee, like read depth", () => {
    expect(ROUTING.video_progress_watermark.lanes).toEqual(["recombee"]);
  });

  it("sends the session-max video progress to the CDP but never to Recombee", () => {
    expect(ROUTING.video_progress_max.lanes).toEqual(["rudderstack", "gtm"]);
  });

  it("sends a search result click to the CDP and GTM, matching search performed", () => {
    expect(ROUTING.search_result_clicked.lanes).toEqual(["rudderstack", "gtm"]);
  });

  it("keeps a search result click off the algolia lane, since Algolia's own click Insights already fire natively", () => {
    expect(ROUTING.search_result_clicked.lanes).not.toContain("algolia");
  });
});
