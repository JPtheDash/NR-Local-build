import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "./route";

const mockMergeUsers = vi.hoisted(() => vi.fn());
const mockAddDetailView = vi.hoisted(() => vi.fn());
const mockSetUserEmail = vi.hoisted(() => vi.fn());
const mockAddUser = vi.hoisted(() => vi.fn());
const mockDeleteUser = vi.hoisted(() => vi.fn());
const mockEnv = vi.hoisted(() => {
  const env: Record<string, string | undefined> = {
    CDP_CONTENT_RELAY_SECRET: "relay-secret",
  };
  return { env };
});

vi.mock("@nr/recombee/add-detail-view", () => ({
  addDetailView: mockAddDetailView,
}));
vi.mock("@nr/recombee/users", () => ({
  mergeUsers: mockMergeUsers,
  setUserEmail: mockSetUserEmail,
  addUser: mockAddUser,
  deleteUser: mockDeleteUser,
}));
vi.mock("@/env", () => mockEnv);
vi.mock("@/lib/recombee/client", () => ({
  isRecombeeConfigured: () => true,
  getRecombeeClient: () => ({}),
}));

const aliasEvent = {
  type: "alias",
  previousId: "anon-123",
  userId: "jane@example.com",
};

const viewedEvent = {
  type: "track",
  event: "Article Viewed",
  anonymousId: "anon-123",
  originalTimestamp: "2026-06-12T17:00:00.000Z",
  properties: { articleId: "article-1", recommId: "rec-1" },
};

const validHeaders = { "x-cdp-secret": "relay-secret" };

const deliver = (body: unknown, headers: Record<string, string>) =>
  POST(
    new NextRequest("https://example.com/api/cdp/recombee/events", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    }),
  );

beforeEach(() => {
  mockMergeUsers.mockReset();
  mockAddDetailView.mockReset();
  mockSetUserEmail.mockReset();
  mockAddUser.mockReset();
  mockDeleteUser.mockReset();
  mockMergeUsers.mockResolvedValue({ outcome: "merged" });
  mockAddUser.mockResolvedValue({ outcome: "created" });
  mockDeleteUser.mockResolvedValue({ outcome: "deleted" });
  mockEnv.env.CDP_CONTENT_RELAY_SECRET = "relay-secret";
});

describe("POST /api/cdp/recombee/events — alias", () => {
  it("merges previousId into userId", async () => {
    const response = await deliver(aliasEvent, validHeaders);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      message: "Merged",
      outcome: "merged",
    });
    expect(mockMergeUsers).toHaveBeenCalledWith({
      client: {},
      targetUserId: "jane@example.com",
      sourceUserId: "anon-123",
    });
  });

  it("returns 200 when the source user was already merged", async () => {
    mockMergeUsers.mockResolvedValue({ outcome: "source-not-found" });

    const response = await deliver(aliasEvent, validHeaders);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      message: "Merged",
      outcome: "source-not-found",
    });
  });

  it("ignores a self-merge", async () => {
    const response = await deliver(
      {
        type: "alias",
        previousId: "jane@example.com",
        userId: "jane@example.com",
      },
      validHeaders,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ message: "Ignored" });
    expect(mockMergeUsers).not.toHaveBeenCalled();
  });
});

describe("POST /api/cdp/recombee/events — Article Viewed", () => {
  it("records an anonymous detail view with the original time", async () => {
    const response = await deliver(viewedEvent, validHeaders);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      message: "Viewed",
      viewerId: "anon-123",
    });
    expect(mockAddDetailView).toHaveBeenCalledWith({
      client: {},
      userId: "anon-123",
      itemId: "article-1",
      timestamp: "2026-06-12T17:00:00.000Z",
      recommId: "rec-1",
    });
  });

  it("prefers the signed-in userId over the anonymousId", async () => {
    const response = await deliver(
      { ...viewedEvent, userId: "jane@example.com" },
      validHeaders,
    );

    expect(response.status).toBe(200);
    expect(mockAddDetailView).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "jane@example.com" }),
    );
  });

  it("acknowledges a view with no identity without calling Recombee", async () => {
    const response = await deliver(
      {
        type: "track",
        event: "Article Viewed",
        properties: { articleId: "article-1" },
      },
      validHeaders,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ message: "No viewer identity" });
    expect(mockAddDetailView).not.toHaveBeenCalled();
  });

  it("rejects a view without an articleId", async () => {
    const response = await deliver(
      {
        type: "track",
        event: "Article Viewed",
        anonymousId: "anon-123",
        properties: {},
      },
      validHeaders,
    );

    expect(response.status).toBe(400);
    expect(mockAddDetailView).not.toHaveBeenCalled();
  });
});

describe("POST /api/cdp/recombee/events — user created/updated", () => {
  it("sets the email on a created user via Set User Values", async () => {
    const response = await deliver(
      {
        type: "track",
        event: "User Created",
        userId: "user_clerk_1",
        properties: { email: "jane@example.com" },
      },
      validHeaders,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      message: "Upserted",
      userId: "user_clerk_1",
    });
    expect(mockSetUserEmail).toHaveBeenCalledWith({
      client: {},
      userId: "user_clerk_1",
      email: "jane@example.com",
    });
  });

  it("sets the email on an updated user via Set User Values", async () => {
    const response = await deliver(
      {
        type: "track",
        event: "User Updated",
        userId: "user_clerk_1",
        properties: { email: "new@example.com" },
      },
      validHeaders,
    );

    expect(response.status).toBe(200);
    expect(mockSetUserEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user_clerk_1",
        email: "new@example.com",
      }),
    );
  });

  it("registers a created user with no email via Add User", async () => {
    const response = await deliver(
      {
        type: "track",
        event: "User Created",
        userId: "user_clerk_1",
        properties: {},
      },
      validHeaders,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      message: "Created",
      userId: "user_clerk_1",
      outcome: "created",
    });
    expect(mockAddUser).toHaveBeenCalledWith({
      client: {},
      userId: "user_clerk_1",
    });
    expect(mockSetUserEmail).not.toHaveBeenCalled();
  });

  it("treats an already-present created user as success", async () => {
    mockAddUser.mockResolvedValue({ outcome: "already-exists" });

    const response = await deliver(
      {
        type: "track",
        event: "User Created",
        userId: "user_clerk_1",
        properties: {},
      },
      validHeaders,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      message: "Created",
      userId: "user_clerk_1",
      outcome: "already-exists",
    });
  });

  it("acknowledges an updated user with no email without calling Recombee", async () => {
    const response = await deliver(
      {
        type: "track",
        event: "User Updated",
        userId: "user_clerk_1",
        properties: {},
      },
      validHeaders,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ message: "Ignored" });
    expect(mockSetUserEmail).not.toHaveBeenCalled();
    expect(mockAddUser).not.toHaveBeenCalled();
  });
});

describe("POST /api/cdp/recombee/events — user deleted", () => {
  it("deletes the user", async () => {
    const response = await deliver(
      { type: "track", event: "User Deleted", userId: "user_clerk_1" },
      validHeaders,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      message: "Deleted",
      outcome: "deleted",
    });
    expect(mockDeleteUser).toHaveBeenCalledWith({
      client: {},
      userId: "user_clerk_1",
    });
  });

  it("returns 200 when the user was already deleted", async () => {
    mockDeleteUser.mockResolvedValue({ outcome: "not-found" });

    const response = await deliver(
      { type: "track", event: "User Deleted", userId: "user_clerk_1" },
      validHeaders,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      message: "Deleted",
      outcome: "not-found",
    });
  });
});

describe("POST /api/cdp/recombee/events — envelope", () => {
  it("returns 503 when the relay secret is not configured", async () => {
    mockEnv.env.CDP_CONTENT_RELAY_SECRET = undefined;

    const response = await deliver(aliasEvent, validHeaders);

    expect(response.status).toBe(503);
    expect(mockMergeUsers).not.toHaveBeenCalled();
  });

  it("returns 401 on a wrong secret", async () => {
    const response = await deliver(aliasEvent, { "x-cdp-secret": "wrong" });

    expect(response.status).toBe(401);
    expect(mockMergeUsers).not.toHaveBeenCalled();
  });

  it("returns 400 on an unrecognized event", async () => {
    const response = await deliver(
      { type: "track", event: "Something Else", properties: {} },
      validHeaders,
    );

    expect(response.status).toBe(400);
    expect(mockAddDetailView).not.toHaveBeenCalled();
  });

  it("returns 500 so RudderStack retries when the Recombee write fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => null);
    mockAddDetailView.mockRejectedValue(new Error("recombee unavailable"));

    const response = await deliver(viewedEvent, validHeaders);

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ message: "recombee unavailable" });
  });
});
