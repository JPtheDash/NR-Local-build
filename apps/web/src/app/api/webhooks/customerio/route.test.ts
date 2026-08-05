import { createHmac } from "node:crypto";

import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAfter = vi.hoisted(() => vi.fn());
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  after: mockAfter,
}));

const WEBHOOK_SECRET = "cio-webhook-test-secret";

vi.mock("@/env", () => ({
  env: {
    DATABASE_URL: "postgres://test",
    CUSTOMERIO_WEBHOOK_SECRET: "cio-webhook-test-secret",
  },
}));

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

const mockDrainMessageInbox = vi.hoisted(() => vi.fn());
vi.mock("@/lib/message-inbox/drain", () => ({
  drainMessageInbox: mockDrainMessageInbox,
}));

import { getDb } from "@/lib/db/db";
import { messageInbox } from "@/lib/db/schema";
import { POST } from "./route";

function signedRequest(payload: unknown, options: { signature?: string } = {}) {
  const rawBody = JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature =
    options.signature ??
    // eslint-disable-next-line sonarjs/hardcoded-secret-signatures -- signature computed over a test-only secret, not a real credential
    `v0=${createHmac("sha256", WEBHOOK_SECRET)
      .update(`v0:${timestamp}:${rawBody}`)
      .digest("hex")}`;
  return new NextRequest("https://example.com/api/webhooks/customerio", {
    method: "POST",
    body: rawBody,
    headers: {
      "Content-Type": "application/json",
      "x-cio-timestamp": timestamp,
      "x-cio-signature": signature,
    },
  });
}

// Reporting-webhook shape (trimmed to the fields the route reads).
const unsubscribeEvent = {
  event_id: "01E4C4CT6YDC7Y5M7FE1GWWPQJ",
  object_type: "customer",
  metric: "unsubscribed",
  timestamp: 1613063089,
  data: {
    customer_id: "42",
    email_address: "Reader@Example.com",
    identifiers: { id: "42", email: "reader@example.com" },
  },
};

const inboxRows = () => getDb().select().from(messageInbox);

describe("POST /api/webhooks/customerio", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await getDb().delete(messageInbox);
  });

  it("rejects a bad signature", async () => {
    const response = await POST(
      signedRequest(unsubscribeEvent, { signature: "v0=deadbeef" }),
    );
    expect(response.status).toBe(401);
    expect(await inboxRows()).toEqual([]);
  });

  it("enqueues a row keyed by event_id and grouped by email, then wakes the drain", async () => {
    const response = await POST(signedRequest(unsubscribeEvent));

    expect(response.status).toBe(200);
    const rows = await inboxRows();
    expect(rows).toHaveLength(1);
    // Lowercased from the payload's mixed-case address so case-variant
    // deliveries for one person serialize in a single group.
    expect(rows[0]).toMatchObject({
      source: "customerio",
      messageId: unsubscribeEvent.event_id,
      groupKey: "reader@example.com",
    });
    expect(mockAfter).toHaveBeenCalledTimes(1);
  });

  it("collapses a duplicate delivery into a single row", async () => {
    await POST(signedRequest(unsubscribeEvent));
    const response = await POST(signedRequest(unsubscribeEvent));

    expect(response.status).toBe(200);
    expect(await inboxRows()).toHaveLength(1);
  });

  it("ignores other metrics without enqueueing", async () => {
    const response = await POST(
      signedRequest({ ...unsubscribeEvent, metric: "delivered" }),
    );
    expect(response.status).toBe(200);
    expect(await inboxRows()).toEqual([]);
    expect(mockAfter).not.toHaveBeenCalled();
  });

  it("ignores an event with no resolvable email", async () => {
    const response = await POST(
      signedRequest({
        ...unsubscribeEvent,
        data: { customer_id: "42" },
      }),
    );
    expect(response.status).toBe(200);
    expect(await inboxRows()).toEqual([]);
    expect(mockAfter).not.toHaveBeenCalled();
  });
});
