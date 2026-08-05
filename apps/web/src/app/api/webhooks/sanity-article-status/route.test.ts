import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mockParseBody = vi.hoisted(() => vi.fn());
vi.mock("next-sanity/webhook", () => ({ parseBody: mockParseBody }));
vi.mock("@/env", () => ({
  env: {
    SLACK_BOT_TOKEN: "xoxb-test",
    SANITY_REVALIDATE_SECRET: "secret",
    NEXT_PUBLIC_SITE_URL: "https://www.example.com",
    NEXT_PUBLIC_SANITY_PROJECT_ID: "proj1",
    SANITY_API_READ_TOKEN: "read-token",
    DATABASE_URL: "postgres://test",
  },
}));

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

const mockAfter = vi.hoisted(() => vi.fn());
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  after: mockAfter,
}));

const mockDrainMessageInbox = vi.hoisted(() => vi.fn());
vi.mock("@/lib/message-inbox/drain", () => ({
  drainMessageInbox: mockDrainMessageInbox,
}));

import { getDb } from "@/lib/db/db";
import { messageInbox } from "@/lib/db/schema";
import { POST } from "@/app/api/webhooks/sanity-article-status/route";

const request = () =>
  new NextRequest("https://app/api/webhooks", { method: "POST" });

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

const inboxRows = () => getDb().select().from(messageInbox);

beforeEach(async () => {
  await getDb().delete(messageInbox);
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/webhooks/sanity-article-status", () => {
  it("enqueues a row grouped by documentId on a valid draft status change", async () => {
    mockParseBody.mockResolvedValue({
      isValidSignature: true,
      body: draftPayload,
    });

    const response = await POST(request());

    expect(response.status).toBe(200);
    const rows = await inboxRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      source: "sanity-article-status",
      groupKey: "drafts.abc123",
    });
    expect(mockAfter).toHaveBeenCalledTimes(1);
  });

  it("collapses a byte-identical redelivery into a single row", async () => {
    mockParseBody.mockResolvedValue({
      isValidSignature: true,
      body: draftPayload,
    });

    await POST(request());
    const response = await POST(request());

    expect(response.status).toBe(200);
    expect(await inboxRows()).toHaveLength(1);
  });

  it("rejects an invalid signature with 401", async () => {
    mockParseBody.mockResolvedValue({ isValidSignature: false, body: null });

    const response = await POST(request());

    expect(response.status).toBe(401);
    expect(await inboxRows()).toEqual([]);
  });

  it("returns Bad Request for a payload failing schema validation", async () => {
    mockParseBody.mockResolvedValue({
      isValidSignature: true,
      body: { not: "a valid payload" },
    });

    const response = await POST(request());

    expect(response.status).toBe(400);
    expect(await inboxRows()).toEqual([]);
  });

  it("ignores published-document echoes (non-draft ids) without enqueueing", async () => {
    mockParseBody.mockResolvedValue({
      isValidSignature: true,
      body: { ...draftPayload, documentId: "abc123" },
    });

    const response = await POST(request());

    expect(response.status).toBe(200);
    expect(await inboxRows()).toEqual([]);
    expect(mockAfter).not.toHaveBeenCalled();
  });
});
