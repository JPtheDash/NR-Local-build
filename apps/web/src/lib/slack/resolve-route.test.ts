import { describe, expect, it } from "vitest";

import { resolveSlackRoute } from "@/lib/slack/resolve-route";
import type { SlackChannel, SlackRoute } from "@/lib/slack/types";

const channel = (channelId: string): SlackChannel => ({ channelId });

describe("resolveSlackRoute", () => {
  it("matches a route on exact stage and exact section", () => {
    const routes: SlackRoute[] = [
      { stage: "review", sectionId: "section-books", channelId: "C_BOOKS" },
    ];

    const result = resolveSlackRoute(routes, null, {
      newStatus: "review",
      sectionId: "section-books",
    });

    expect(result).toBe("C_BOOKS");
  });

  it("matches an 'any' stage route regardless of status", () => {
    const routes: SlackRoute[] = [
      { stage: "any", sectionId: "section-news", channelId: "C_NEWS" },
    ];

    const result = resolveSlackRoute(routes, null, {
      newStatus: "published",
      sectionId: "section-news",
    });

    expect(result).toBe("C_NEWS");
  });

  it("matches a route with no section against any section", () => {
    const routes: SlackRoute[] = [
      { stage: "published", channelId: "C_PUBLISHED" },
    ];

    const result = resolveSlackRoute(routes, null, {
      newStatus: "published",
      sectionId: "section-anything",
    });

    expect(result).toBe("C_PUBLISHED");
  });

  it("returns null when the matching route is muted", () => {
    const routes: SlackRoute[] = [
      {
        stage: "review",
        sectionId: "section-books",
        channelId: "C_BOOKS",
        muted: true,
      },
    ];

    const result = resolveSlackRoute(routes, channel("C_DEFAULT"), {
      newStatus: "review",
      sectionId: "section-books",
    });

    expect(result).toBeNull();
  });

  it("falls back to the default channel when no route matches", () => {
    const routes: SlackRoute[] = [
      { stage: "review", sectionId: "section-books", channelId: "C_BOOKS" },
    ];

    const result = resolveSlackRoute(routes, channel("C_DEFAULT"), {
      newStatus: "published",
      sectionId: "section-news",
    });

    expect(result).toBe("C_DEFAULT");
  });

  it("returns null when no route matches and no default is set", () => {
    const routes: SlackRoute[] = [
      { stage: "review", sectionId: "section-books", channelId: "C_BOOKS" },
    ];

    const result = resolveSlackRoute(routes, null, {
      newStatus: "published",
      sectionId: "section-news",
    });

    expect(result).toBeNull();
  });

  it("returns the first matching route when several could match", () => {
    const routes: SlackRoute[] = [
      { stage: "published", channelId: "C_FIRST" },
      { stage: "published", sectionId: "section-news", channelId: "C_SECOND" },
    ];

    const result = resolveSlackRoute(routes, null, {
      newStatus: "published",
      sectionId: "section-news",
    });

    expect(result).toBe("C_FIRST");
  });
});
