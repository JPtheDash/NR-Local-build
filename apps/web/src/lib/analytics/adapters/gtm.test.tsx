import { sendGTMEvent } from "@next/third-parties/google";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { TrackPayload } from "./types";

vi.mock("@/env", () => ({
  env: { NEXT_PUBLIC_GTM_CONTAINER_ID: "GTM-TEST123" },
}));

vi.mock("@next/third-parties/google", () => ({
  sendGTMEvent: vi.fn(),
}));

import { createGtmAdapter, updateGtmConsent } from "./gtm";

const sendGTMEventMock = vi.mocked(sendGTMEvent);
const identity = { id: "u1", isAuthenticated: true };
const payload: TrackPayload = {
  type: "read_depth_max",
  name: "Read Depth Reached",
  properties: { articleId: "a1", depth: 100 },
};

describe("createGtmAdapter", () => {
  beforeEach(() => {
    sendGTMEventMock.mockClear();
  });

  it("is configured when a container id is set", () => {
    expect(createGtmAdapter().isConfigured()).toBe(true);
  });

  it("reports an article view as a custom GA4 event, not the auto-collected page_view", () => {
    createGtmAdapter().deliver(
      {
        type: "article_viewed",
        name: "Article Viewed",
        properties: { articleId: "a1" },
      },
      identity,
      {},
    );

    expect(sendGTMEventMock).toHaveBeenCalledWith({
      event: "article_view",
      articleId: "a1",
    });
  });

  it("reports a search as the GA4 view_search_results event", () => {
    createGtmAdapter().deliver(
      {
        type: "search_performed",
        name: "Search Performed",
        properties: { query: "tariffs" },
      },
      identity,
      {},
    );

    expect(sendGTMEventMock).toHaveBeenCalledWith({
      event: "view_search_results",
      query: "tariffs",
    });
  });

  it("reports read depth as a custom GA4 event with its parameters", () => {
    createGtmAdapter().deliver(payload, identity, {});

    expect(sendGTMEventMock).toHaveBeenCalledWith({
      event: "read_depth_reached",
      articleId: "a1",
      depth: 100,
    });
  });
});

describe("updateGtmConsent", () => {
  beforeEach(() => {
    window.gtag = vi.fn();
  });

  it("pushes a Consent Mode update through the GTM consent command shim", () => {
    updateGtmConsent(false);

    expect(window.gtag).toHaveBeenCalledWith("consent", "update", {
      ad_storage: "denied",
      analytics_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  });
});
