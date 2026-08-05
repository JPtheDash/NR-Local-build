import type { SanityClient } from "sanity";
import { describe, expect, it, vi } from "vitest";

import {
  applyScheduleForTransition,
  buildCreateSchedulePayload,
  shouldCancelOnLeave,
} from "./schedule-publishing";

type RecordedRequest = {
  method?: string;
  uri?: string;
  query?: Record<string, unknown>;
  body?: unknown;
};

const fakeClient = (schedules: { id: string }[] = []) => {
  const requests: RecordedRequest[] = [];
  // eslint-disable-next-line @typescript-eslint/require-await
  const request = vi.fn(async (options: RecordedRequest) => {
    requests.push(options);
    if (options.method === "GET") {
      return { schedules };
    }
    return {};
  });
  const client = {
    config: () => ({ projectId: "proj", dataset: "production" }),
    request,
    withConfig: () => client,
  } as unknown as SanityClient;
  return { client, requests };
};

describe("shouldCancelOnLeave", () => {
  it("cancels when moving back from final-production to review", () => {
    expect(shouldCancelOnLeave("final-production", "review")).toBe(true);
  });

  it("cancels when moving from final-production forward to published", () => {
    expect(shouldCancelOnLeave("final-production", "published")).toBe(true);
  });

  it("does not cancel when staying in final-production", () => {
    expect(shouldCancelOnLeave("final-production", "final-production")).toBe(
      false,
    );
  });

  it("does not cancel when the move does not originate from final-production", () => {
    expect(shouldCancelOnLeave("review", "scheduled")).toBe(false);
  });

  it("does not cancel when there is no source stage", () => {
    expect(shouldCancelOnLeave(null, "review")).toBe(false);
  });
});

describe("buildCreateSchedulePayload", () => {
  it("builds the documents array, name, and executeAt", () => {
    expect(
      buildCreateSchedulePayload(
        "article-123",
        "2077-01-01T00:00:00.000Z",
        "My Headline",
      ),
    ).toEqual({
      documents: [{ documentId: "article-123" }],
      name: "Publish: My Headline",
      executeAt: "2077-01-01T00:00:00.000Z",
    });
  });
});

describe("applyScheduleForTransition", () => {
  it("creates a publish schedule when entering final-production with a publish date", async () => {
    const { client, requests } = fakeClient();
    await applyScheduleForTransition(client, {
      documentId: "article-123",
      title: "My Headline",
      fromSlug: "scheduled",
      targetSlug: "final-production",
      scheduledPublishAt: "2077-01-01T00:00:00.000Z",
    });
    const post = requests.find((req) => req.method === "POST");
    expect(post?.uri).toBe("/schedules/proj/production");
    expect(post?.body).toEqual({
      documents: [{ documentId: "article-123" }],
      name: "Publish: My Headline",
      executeAt: "2077-01-01T00:00:00.000Z",
    });
  });

  it("does not schedule when entering final-production without a publish date (ASAP)", async () => {
    const { client, requests } = fakeClient();
    await applyScheduleForTransition(client, {
      documentId: "article-123",
      title: "My Headline",
      fromSlug: "review",
      targetSlug: "final-production",
      scheduledPublishAt: null,
    });
    expect(requests).toHaveLength(0);
  });

  it("cancels the pending schedule when moving back out of final-production", async () => {
    const { client, requests } = fakeClient([{ id: "sch-1" }]);
    await applyScheduleForTransition(client, {
      documentId: "article-123",
      title: "My Headline",
      fromSlug: "final-production",
      targetSlug: "proof",
      scheduledPublishAt: "2077-01-01T00:00:00.000Z",
    });
    const patch = requests.find((req) => req.method === "PATCH");
    expect(patch?.uri).toBe("/schedules/proj/production/sch-1");
    expect(patch?.body).toEqual({ state: "cancelled" });
  });

  it("does nothing for a move unrelated to final-production", async () => {
    const { client, requests } = fakeClient();
    await applyScheduleForTransition(client, {
      documentId: "article-123",
      title: "My Headline",
      fromSlug: "review",
      targetSlug: "scheduled",
      scheduledPublishAt: "2077-01-01T00:00:00.000Z",
    });
    expect(requests).toHaveLength(0);
  });
});
