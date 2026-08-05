import { beforeEach, describe, expect, it, vi } from "vitest";

import type { TrackPayload } from "./types";

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_RUDDERSTACK_DATA_PLANE_URL: "https://dp.example.com",
    NEXT_PUBLIC_RUDDERSTACK_WRITE_KEY: "test-write-key",
  },
}));

const load = vi.fn();
const track = vi.fn();
const setAnonymousId = vi.fn();
const alias = vi.fn();

vi.mock("@rudderstack/analytics-js", () => ({
  RudderAnalytics: class {
    load = load;
    track = track;
    setAnonymousId = setAnonymousId;
    alias = alias;
  },
}));

import { aliasIdentity, createRudderStackAdapter } from "./rudderstack";

const identity = { id: "anon-1", isAuthenticated: false };
const payload: TrackPayload = {
  type: "article_viewed",
  name: "Article Viewed",
  properties: { articleId: "a1" },
};

describe("createRudderStackAdapter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("is configured when the data plane url and write key are set", () => {
    expect(createRudderStackAdapter().isConfigured()).toBe(true);
  });

  it("loads the SDK with the Beacon transport, sets the anonymous id, and tracks", async () => {
    createRudderStackAdapter().deliver(payload, identity, {});

    await vi.waitFor(() => expect(track).toHaveBeenCalled());

    expect(load).toHaveBeenCalledWith(
      "test-write-key",
      "https://dp.example.com",
      { useBeacon: true },
    );
    expect(setAnonymousId).toHaveBeenCalledWith("anon-1");
    expect(track).toHaveBeenCalledWith("Article Viewed", { articleId: "a1" });
  });
});

describe("aliasIdentity", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("aliases the previous anonymous id to the known user and reports success", async () => {
    const delivered = await aliasIdentity("user-1", "anon-1");

    expect(alias).toHaveBeenCalledWith("user-1", "anon-1");
    expect(delivered).toBe(true);
  });
});
