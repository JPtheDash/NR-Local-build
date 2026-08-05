import { beforeEach, describe, expect, it, vi } from "vitest";

import type { TrackPayload } from "./types";

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_RECOMBEE_DATABASE_ID: "db-1",
    NEXT_PUBLIC_RECOMBEE_PUBLIC_TOKEN: "public-token",
    NEXT_PUBLIC_RECOMBEE_REGION: "us-west",
  },
}));

// The real request classes' constructor signatures. A value import would
// resolve to the vi.mock stub, so the module type must come from import().
// eslint-disable-next-line @typescript-eslint/consistent-type-imports -- see above
type RecombeeRequests = typeof import("recombee-js-api-client");

const send = vi.fn<(request: unknown) => Promise<unknown>>();
const AddDetailView =
  vi.fn<
    (
      ...args: ConstructorParameters<RecombeeRequests["AddDetailView"]>
    ) => unknown
  >();
const AddBookmark =
  vi.fn<
    (...args: ConstructorParameters<RecombeeRequests["AddBookmark"]>) => unknown
  >();
const SetViewPortion =
  vi.fn<
    (
      ...args: ConstructorParameters<RecombeeRequests["SetViewPortion"]>
    ) => unknown
  >();

vi.mock("recombee-js-api-client", () => ({
  ApiClient: class {
    send = send;
  },
  AddBookmark,
  AddDetailView,
  SetViewPortion,
}));

import { createRecombeeAdapter } from "./recombee";

const identity = { id: "user-1", isAuthenticated: true };

describe("createRecombeeAdapter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("is configured when the database id and public token are set", () => {
    expect(createRecombeeAdapter().isConfigured()).toBe(true);
  });

  it("sends an AddDetailView for an article view", async () => {
    const payload: TrackPayload = {
      type: "article_viewed",
      name: "Article Viewed",
      properties: { articleId: "article-9", recommId: "rec-1" },
    };

    createRecombeeAdapter().deliver(payload, identity, {});

    await vi.waitFor(() => expect(send).toHaveBeenCalled());

    expect(AddDetailView).toHaveBeenCalledWith("user-1", "article-9", {
      cascadeCreate: true,
      recommId: "rec-1",
    });
    expect(SetViewPortion).not.toHaveBeenCalled();
  });

  it("sends a SetViewPortion for a read-depth watermark", async () => {
    const payload: TrackPayload = {
      type: "read_depth_watermark",
      name: "Read Depth Watermark",
      properties: { articleId: "article-9", depth: 50, recommId: "rec-1" },
    };

    createRecombeeAdapter().deliver(payload, identity, {});

    await vi.waitFor(() => expect(send).toHaveBeenCalled());

    const options = SetViewPortion.mock.calls[0]?.[3];
    expect(typeof options?.sessionId).toBe("string");
    expect(SetViewPortion).toHaveBeenCalledWith("user-1", "article-9", 0.5, {
      cascadeCreate: true,
      recommId: "rec-1",
      sessionId: options?.sessionId,
    });
    expect(AddDetailView).not.toHaveBeenCalled();
  });

  it("sends a SetViewPortion for a video progress watermark", async () => {
    const payload: TrackPayload = {
      type: "video_progress_watermark",
      name: "Video Progress Watermark",
      properties: {
        articleId: "article-9",
        recommId: "video-rec",
        videoSrc: "/episode.mp4",
        progress: 25,
      },
    };

    createRecombeeAdapter().deliver(payload, identity, {});

    await vi.waitFor(() => expect(send).toHaveBeenCalled());

    const options = SetViewPortion.mock.calls[0]?.[3];
    expect(typeof options?.sessionId).toBe("string");
    expect(SetViewPortion).toHaveBeenCalledWith("user-1", "article-9", 0.25, {
      cascadeCreate: true,
      recommId: "video-rec",
      sessionId: options?.sessionId,
    });
  });

  it("passes the time spent through to SetViewPortion", async () => {
    const payload: TrackPayload = {
      type: "video_progress_watermark",
      name: "Video Progress Watermark",
      properties: {
        articleId: "article-9",
        videoSrc: "/episode.mp4",
        progress: 50,
        timeSpentSeconds: 42,
      },
    };

    createRecombeeAdapter().deliver(payload, identity, {});

    await vi.waitFor(() => expect(send).toHaveBeenCalled());

    const options = SetViewPortion.mock.calls[0]?.[3];
    expect(typeof options?.sessionId).toBe("string");
    expect(SetViewPortion).toHaveBeenCalledWith("user-1", "article-9", 0.5, {
      cascadeCreate: true,
      recommId: undefined,
      sessionId: options?.sessionId,
      timeSpent: 42,
    });
  });

  it("keeps the same view-portion session across watermarks", async () => {
    const adapter = createRecombeeAdapter();

    adapter.deliver(
      {
        type: "read_depth_watermark",
        name: "Read Depth Watermark",
        properties: { articleId: "article-9", depth: 25 },
      },
      identity,
      {},
    );
    adapter.deliver(
      {
        type: "video_progress_watermark",
        name: "Video Progress Watermark",
        properties: { articleId: "article-10", progress: 50 },
      },
      identity,
      {},
    );

    await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2));

    const optionsCalls = SetViewPortion.mock.calls.map((call) => call[3]);
    expect(optionsCalls[0]?.sessionId).toBeDefined();
    expect(optionsCalls[0]?.sessionId).toBe(optionsCalls[1]?.sessionId);
  });

  it("sends an AddBookmark for an attributed recommended follow", async () => {
    const payload: TrackPayload = {
      type: "follow_toggled",
      name: "Follow Toggled",
      properties: {
        targetType: "topic",
        targetId: "topic-politics",
        active: true,
        recommId: "rec-7",
      },
    };

    createRecombeeAdapter().deliver(payload, identity, {});

    await vi.waitFor(() => expect(send).toHaveBeenCalled());

    expect(AddBookmark).toHaveBeenCalledWith("user-1", "topic-politics", {
      cascadeCreate: true,
      recommId: "rec-7",
    });
  });

  it("skips unattributed follows and unfollows", async () => {
    const adapter = createRecombeeAdapter();

    adapter.deliver(
      {
        type: "follow_toggled",
        name: "Follow Toggled",
        properties: { targetType: "topic", targetId: "topic-1", active: true },
      },
      identity,
      {},
    );
    adapter.deliver(
      {
        type: "follow_toggled",
        name: "Follow Toggled",
        properties: {
          targetType: "topic",
          targetId: "topic-1",
          active: false,
          recommId: "rec-7",
        },
      },
      identity,
      {},
    );

    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
    expect(send).not.toHaveBeenCalled();
  });

  it("skips tag follows — segments have no Recombee item", async () => {
    const payload: TrackPayload = {
      type: "follow_toggled",
      name: "Follow Toggled",
      properties: {
        targetType: "tag",
        targetId: "iran-war",
        active: true,
        recommId: "rec-7",
      },
    };

    createRecombeeAdapter().deliver(payload, identity, {});

    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
    expect(send).not.toHaveBeenCalled();
  });

  it("skips events that carry no article id", async () => {
    const payload: TrackPayload = {
      type: "video_progress_watermark",
      name: "Video Progress Watermark",
      properties: { videoSrc: "/episode.mp4", progress: 25 },
    };

    createRecombeeAdapter().deliver(payload, identity, {});

    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
    expect(send).not.toHaveBeenCalled();
  });
});
