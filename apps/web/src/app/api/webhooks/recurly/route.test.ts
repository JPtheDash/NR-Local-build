/* eslint-disable sonarjs/hardcoded-secret-signatures -- test fixture only */
import { createHash, createHmac } from "node:crypto";

import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const WEBHOOK_KEY = "test-webhook-key";

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_publishable_key",
    NEXT_PUBLIC_SITE_URL: "https://example.com",
    DATABASE_URL: "postgres://test",
  },
}));

vi.mock("@/lib/recurly/client", () => ({
  getRecurlyWebhookKey: () => WEBHOOK_KEY,
  isRecurlyConfigured: () => true,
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
import { POST } from "./route";

function buildSignatureHeader(rawBody: string, timestamp = Date.now()): string {
  const signature = createHmac("sha256", WEBHOOK_KEY)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
  return `${timestamp},${signature}`;
}

function deliver(rawBody: string, headers: Record<string, string> = {}) {
  return POST(
    new NextRequest("https://example.com/api/webhooks/recurly", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "recurly-signature": buildSignatureHeader(rawBody),
        ...headers,
      },
      body: rawBody,
    }),
  );
}

const inboxRows = () => getDb().select().from(messageInbox);

beforeEach(async () => {
  vi.clearAllMocks();
  await getDb().delete(messageInbox);
});

describe("POST /api/webhooks/recurly", () => {
  it("returns 401 for invalid webhook auth", async () => {
    const rawBody = '{"object_type":"subscription","event_type":"created"}';

    const response = await POST(
      new NextRequest("https://example.com/api/webhooks/recurly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: rawBody,
      }),
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      error: { code: "WEBHOOK_INVALID" },
    });
    expect(await inboxRows()).toEqual([]);
  });

  it("enqueues a row for a known event type, grouped by uuid, and wakes the drain", async () => {
    const rawBody =
      '{"object_type":"subscription","event_type":"created","uuid":"sub-1"}';

    const response = await deliver(rawBody);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    const rows = await inboxRows();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      source: "recurly",
      groupKey: "sub-1",
      messageId: createHash("sha256").update(rawBody).digest("hex"),
    });
    expect(mockAfter).toHaveBeenCalledTimes(1);
  });

  it("groups by account_code over uuid when both are present", async () => {
    const rawBody =
      '{"object_type":"subscription","event_type":"created","uuid":"sub-1","account_code":"acct-1"}';

    await deliver(rawBody);

    const rows = await inboxRows();
    expect(rows[0]?.groupKey).toBe("acct-1");
  });

  it("uses the payload id as messageId when present", async () => {
    const rawBody =
      '{"id":"wh-123","object_type":"subscription","event_type":"created","uuid":"sub-1"}';

    await deliver(rawBody);

    const rows = await inboxRows();
    expect(rows[0]?.messageId).toBe("wh-123");
  });

  it("collapses a duplicate delivery into a single row", async () => {
    const rawBody =
      '{"id":"wh-123","object_type":"subscription","event_type":"created","uuid":"sub-1"}';

    await deliver(rawBody);
    const response = await deliver(rawBody);

    expect(response.status).toBe(200);
    expect(await inboxRows()).toHaveLength(1);
  });

  it("ignores an unknown event type without enqueueing a row", async () => {
    const rawBody = '{"object_type":"something_else","event_type":"created"}';

    const response = await deliver(rawBody);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(await inboxRows()).toEqual([]);
    expect(mockAfter).not.toHaveBeenCalled();
  });

  it("returns a structured 500 when the enqueue insert itself fails", async () => {
    const { dbStore } = await import("@/lib/db/store");
    vi.spyOn(dbStore.messageInbox, "enqueue").mockRejectedValueOnce(
      new Error("insert failed"),
    );
    const rawBody =
      '{"object_type":"subscription","event_type":"created","uuid":"sub-1"}';

    const response = await deliver(rawBody);

    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({
      error: { code: "INTERNAL" },
    });
    expect(mockAfter).not.toHaveBeenCalled();
  });
});
