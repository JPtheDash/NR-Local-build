import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAfter = vi.hoisted(() => vi.fn());
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  after: mockAfter,
}));

const mockVerifyWebhook = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/webhooks", () => ({
  verifyWebhook: mockVerifyWebhook,
}));

const mockEnv = vi.hoisted(() => ({
  DATABASE_URL: "postgres://test",
  CLERK_WEBHOOK_SIGNING_SECRET: "whsec_test",
}));
vi.mock("@/env", () => ({
  env: mockEnv,
}));

const mockGetProjectedEmail = vi.hoisted(() => vi.fn());
const mockEnqueue = vi.hoisted(() => vi.fn());
const mockMigrateAddress = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/store", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  dbStore: {
    customerioProjectedEmails: { get: mockGetProjectedEmail },
    syncOutbox: { enqueue: mockEnqueue },
    newsletterSubscriptions: { migrateAddress: mockMigrateAddress },
  },
}));

const mockDrainOutbox = vi.hoisted(() => vi.fn());
vi.mock("@/lib/follows/drain-outbox", () => ({
  drainOutbox: mockDrainOutbox,
  drainBudgetMs: (maxDurationSeconds: number) =>
    (maxDurationSeconds - 15) * 1000,
}));

import { POST } from "./route";

function request() {
  return new NextRequest("https://example.com/api/webhooks/clerk", {
    method: "POST",
    body: "{}",
  });
}

function userUpdatedEvent(primaryEmail: string | null, userId = "user_1") {
  return {
    type: "user.updated",
    data: {
      id: userId,
      primary_email_address_id: primaryEmail == null ? null : "idn_1",
      email_addresses:
        primaryEmail == null
          ? []
          : [{ id: "idn_1", email_address: primaryEmail }],
    },
  };
}

describe("POST /api/webhooks/clerk", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockEnv.DATABASE_URL = "postgres://test";
    mockEnv.CLERK_WEBHOOK_SIGNING_SECRET = "whsec_test";
    mockVerifyWebhook.mockResolvedValue(userUpdatedEvent("new@example.com"));
    mockGetProjectedEmail.mockResolvedValue("old@example.com");
    mockEnqueue.mockResolvedValue(undefined);
    mockMigrateAddress.mockResolvedValue(undefined);
    mockDrainOutbox.mockResolvedValue(undefined);
  });

  it("returns 503 when the signing secret is not configured", async () => {
    mockEnv.CLERK_WEBHOOK_SIGNING_SECRET = undefined as unknown as string;
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(mockVerifyWebhook).not.toHaveBeenCalled();
  });

  it("rejects an invalid signature", async () => {
    mockVerifyWebhook.mockRejectedValue(new Error("bad signature"));
    const response = await POST(request());
    expect(response.status).toBe(400);
    expect(mockEnqueue).not.toHaveBeenCalled();
  });

  it("ignores event types other than user.updated", async () => {
    mockVerifyWebhook.mockResolvedValue({
      type: "user.created",
      data: { id: "user_1" },
    });
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(mockEnqueue).not.toHaveBeenCalled();
    expect(mockMigrateAddress).not.toHaveBeenCalled();
  });

  it("does nothing for a user that was never projected", async () => {
    mockGetProjectedEmail.mockResolvedValue(null);
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(mockEnqueue).not.toHaveBeenCalled();
    expect(mockMigrateAddress).not.toHaveBeenCalled();
  });

  it("does nothing when the primary email matches the projection after normalization", async () => {
    mockVerifyWebhook.mockResolvedValue(userUpdatedEvent("Old@Example.com"));
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(mockEnqueue).not.toHaveBeenCalled();
    expect(mockMigrateAddress).not.toHaveBeenCalled();
    expect(mockAfter).not.toHaveBeenCalled();
  });

  it("migrates the newsletter address, enqueues a reconcile, and schedules a drain when the primary email moved", async () => {
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(mockMigrateAddress).toHaveBeenCalledExactlyOnceWith(
      "old@example.com",
      "new@example.com",
    );
    expect(mockEnqueue).toHaveBeenCalledExactlyOnceWith(
      "user_1",
      "follow-reconcile",
      { reason: "primary-email-changed" },
    );
    expect(mockAfter).toHaveBeenCalledTimes(1);
  });
});
