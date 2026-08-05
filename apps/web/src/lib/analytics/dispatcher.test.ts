import { describe, expect, it, vi } from "vitest";

import { createDispatcher } from "./dispatcher";
import type { Lane } from "./lanes";

function stubAdapter(lane: Lane, configured = true) {
  return { lane, isConfigured: () => configured, deliver: vi.fn() };
}

const identity = { id: "u1", isAuthenticated: true };

describe("createDispatcher", () => {
  it("routes an event to exactly its registered lanes", () => {
    const rudderstack = stubAdapter("rudderstack");
    const gtm = stubAdapter("gtm");
    const recombee = stubAdapter("recombee");
    const track = createDispatcher({
      identity,
      consentGate: () => true,
      adapters: { rudderstack, gtm, recombee },
    });

    track({
      type: "read_depth_watermark",
      properties: { articleId: "a1", depth: 25 },
    });

    expect(recombee.deliver).toHaveBeenCalledTimes(1);
    expect(rudderstack.deliver).not.toHaveBeenCalled();
    expect(gtm.deliver).not.toHaveBeenCalled();
  });

  it("suppresses a lane the consent gate denies", () => {
    const rudderstack = stubAdapter("rudderstack");
    const gtm = stubAdapter("gtm");
    const track = createDispatcher({
      identity,
      consentGate: (lane) => lane !== "gtm",
      adapters: { rudderstack, gtm },
    });

    track({
      type: "read_depth_max",
      properties: { articleId: "a1", depth: 100 },
    });

    expect(rudderstack.deliver).toHaveBeenCalledTimes(1);
    expect(gtm.deliver).not.toHaveBeenCalled();
  });

  it("skips adapters that are not configured", () => {
    const rudderstack = stubAdapter("rudderstack", false);
    const gtm = stubAdapter("gtm", true);
    const track = createDispatcher({
      identity,
      consentGate: () => true,
      adapters: { rudderstack, gtm },
    });

    track({ type: "search_performed", properties: { query: "tariffs" } });

    expect(rudderstack.deliver).not.toHaveBeenCalled();
    expect(gtm.deliver).toHaveBeenCalledTimes(1);
  });

  it("passes the default payload of type, display name, and properties", () => {
    const gtm = stubAdapter("gtm");
    const track = createDispatcher({
      identity,
      consentGate: () => true,
      adapters: { gtm },
    });

    track({ type: "article_viewed", properties: { articleId: "a1" } });

    expect(gtm.deliver).toHaveBeenCalledWith(
      {
        type: "article_viewed",
        name: "Article Viewed",
        properties: { articleId: "a1" },
      },
      identity,
      {},
    );
  });
});
