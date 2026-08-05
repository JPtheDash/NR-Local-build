import { afterEach, describe, expect, it, vi } from "vitest";

const mockGetSettings = vi.hoisted(() => vi.fn());
const mockGetAssignee = vi.hoisted(() => vi.fn());
const mockPost = vi.hoisted(() => vi.fn());
const mockResolveEditor = vi.hoisted(() => vi.fn());

vi.mock("@/lib/slack/settings-query", () => ({
  getSlackSettings: mockGetSettings,
}));
vi.mock("@/lib/slack/assignee-query", () => ({
  getAssigneeSlack: mockGetAssignee,
}));
vi.mock("@/lib/slack/post-message", () => ({ postSlackMessage: mockPost }));
vi.mock("@/lib/slack/resolve-editor-name", () => ({
  resolveEditorName: mockResolveEditor,
}));
vi.mock("@/env", () => ({
  env: {
    SLACK_BOT_TOKEN: "xoxb-test",
    SANITY_REVALIDATE_SECRET: "secret",
    NEXT_PUBLIC_SITE_URL: "https://www.example.com",
    NEXT_PUBLIC_SANITY_PROJECT_ID: "proj1",
    SANITY_API_READ_TOKEN: "read-token",
  },
}));

import { sanityArticleStatusMessageSource } from "@/lib/message-inbox/sources/sanity-article-status";

const draftPayload = {
  documentId: "drafts.abc123",
  title: "Why the West Won",
  slug: "why-the-west-won",
  articleType: "article",
  sectionId: "section-news",
  sectionTitle: "News",
  previousStatus: "draft",
  newStatus: "review",
  scheduledPublishAt: null,
  statuses: [
    { statusSlug: "draft", statusLabel: "Draft" },
    {
      statusSlug: "review",
      statusLabel: "In Review",
      completedBy: { userId: "user-1" },
    },
  ],
};

// Assignment change with no status transition (previousStatus === newStatus),
// so only the assignee DM should fire.
const assignmentPayload = {
  documentId: "drafts.abc123",
  title: "Why the West Won",
  slug: "why-the-west-won",
  previousStatus: "review",
  newStatus: "review",
  assignedUserId: "user-assignee",
  assignedByUserId: "user-editor",
  previousAssignedUserId: "user-previous",
};

const enabledSettings = {
  enabled: true,
  messageUsername: "Editorial Bot",
  messageIconEmoji: ":newspaper:",
  defaultChannel: { channelId: "C_DEFAULT", channelLabel: null },
  routes: [
    {
      stage: "review",
      sectionId: "section-news",
      channelId: "C_NEWS",
      channelLabel: "#news",
      muted: null,
      note: null,
    },
  ],
};

afterEach(() => {
  vi.clearAllMocks();
});

describe("sanityArticleStatusMessageSource.parse", () => {
  it("accepts a payload matching the schema", () => {
    expect(sanityArticleStatusMessageSource.parse(draftPayload)).toEqual(
      draftPayload,
    );
  });

  it("rejects a malformed payload", () => {
    expect(sanityArticleStatusMessageSource.parse({ not: "valid" })).toBeNull();
  });
});

describe("sanityArticleStatusMessageSource.process", () => {
  it("posts to the resolved channel on a valid draft status change", async () => {
    mockGetSettings.mockResolvedValue(enabledSettings);
    mockResolveEditor.mockResolvedValue("Jane Smith");
    mockPost.mockResolvedValue(true);

    await expect(
      sanityArticleStatusMessageSource.process(draftPayload),
    ).resolves.toEqual({ outcome: "done" });

    expect(mockPost).toHaveBeenCalledTimes(1);
    expect(mockPost).toHaveBeenCalledWith(
      "C_NEWS",
      expect.anything(),
      expect.objectContaining({
        botToken: "xoxb-test",
        username: "Editorial Bot",
        iconEmoji: ":newspaper:",
      }),
    );
  });

  it("does nothing when notifications are disabled", async () => {
    mockGetSettings.mockResolvedValue({ ...enabledSettings, enabled: false });

    await expect(
      sanityArticleStatusMessageSource.process(draftPayload),
    ).resolves.toEqual({ outcome: "done" });
    expect(mockPost).not.toHaveBeenCalled();
  });

  it("does nothing when no route matches and no default is set", async () => {
    mockGetSettings.mockResolvedValue({
      enabled: true,
      defaultChannel: null,
      routes: [
        {
          stage: "published",
          sectionId: null,
          channelId: "C_PUB",
          muted: null,
        },
      ],
    });

    await expect(
      sanityArticleStatusMessageSource.process(draftPayload),
    ).resolves.toEqual({ outcome: "done" });
    expect(mockPost).not.toHaveBeenCalled();
  });

  it("DMs the assignee's Slack member id on a real assignment change", async () => {
    mockGetSettings.mockResolvedValue(enabledSettings);
    mockGetAssignee.mockResolvedValue({
      slackHandle: "U0ASSIGNEE",
      displayName: "Sam Reed",
    });
    mockResolveEditor.mockResolvedValue("Jane Smith");
    mockPost.mockResolvedValue(true);

    await expect(
      sanityArticleStatusMessageSource.process(assignmentPayload),
    ).resolves.toEqual({ outcome: "done" });

    expect(mockGetAssignee).toHaveBeenCalledWith("user-assignee");
    expect(mockPost).toHaveBeenCalledTimes(1);
    expect(mockPost).toHaveBeenCalledWith(
      "U0ASSIGNEE",
      expect.anything(),
      expect.objectContaining({ botToken: "xoxb-test" }),
    );
  });

  it("does not DM on a status-only change when the assignee is unchanged", async () => {
    mockGetSettings.mockResolvedValue(enabledSettings);
    mockResolveEditor.mockResolvedValue("Jane Smith");
    mockPost.mockResolvedValue(true);

    await sanityArticleStatusMessageSource.process({
      ...draftPayload,
      assignedUserId: "user-assignee",
      assignedByUserId: "user-editor",
      previousAssignedUserId: "user-assignee",
    });

    expect(mockGetAssignee).not.toHaveBeenCalled();
    expect(mockPost).toHaveBeenCalledTimes(1);
    expect(mockPost).toHaveBeenCalledWith(
      "C_NEWS",
      expect.anything(),
      expect.anything(),
    );
  });

  it("does not DM on a self-assignment", async () => {
    mockGetSettings.mockResolvedValue(enabledSettings);

    await sanityArticleStatusMessageSource.process({
      ...assignmentPayload,
      assignedByUserId: "user-assignee",
    });

    expect(mockPost).not.toHaveBeenCalled();
  });

  it("does not DM when the assignee has no Slack member id", async () => {
    mockGetSettings.mockResolvedValue(enabledSettings);
    mockGetAssignee.mockResolvedValue({
      slackHandle: null,
      displayName: "Sam",
    });

    await sanityArticleStatusMessageSource.process(assignmentPayload);

    expect(mockPost).not.toHaveBeenCalled();
  });

  it("retries when a Slack post throws", async () => {
    mockGetSettings.mockResolvedValue(enabledSettings);
    mockResolveEditor.mockResolvedValue("Jane Smith");
    mockPost.mockRejectedValue(new Error("Slack API unavailable"));

    await expect(
      sanityArticleStatusMessageSource.process(draftPayload),
    ).rejects.toThrow("Slack API unavailable");
  });
});
