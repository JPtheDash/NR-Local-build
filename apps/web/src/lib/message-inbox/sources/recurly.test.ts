import { beforeEach, describe, expect, it, vi } from "vitest";

import * as webhookHandler from "@/lib/recurly/webhook-handler";
import { recurlyMessageSource } from "@/lib/message-inbox/sources/recurly";

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("recurlyMessageSource.parse", () => {
  it("accepts a payload matching the recurly webhook schema", () => {
    const payload = {
      object_type: "subscription",
      event_type: "created",
      uuid: "sub-1",
    };
    expect(recurlyMessageSource.parse(payload)).toEqual(payload);
  });

  it("rejects a malformed payload", () => {
    expect(recurlyMessageSource.parse({ account_code: 42 })).toBeNull();
  });
});

describe("recurlyMessageSource.process", () => {
  const payload = {
    object_type: "subscription" as const,
    event_type: "created" as const,
    uuid: "sub-1",
  };

  it("maps 'ok' to done", async () => {
    vi.spyOn(webhookHandler, "handleRecurlyWebhook").mockResolvedValue({
      status: "ok",
    });
    await expect(recurlyMessageSource.process(payload)).resolves.toEqual({
      outcome: "done",
    });
  });

  it("maps 'ignored' to done", async () => {
    vi.spyOn(webhookHandler, "handleRecurlyWebhook").mockResolvedValue({
      status: "ignored",
    });
    await expect(recurlyMessageSource.process(payload)).resolves.toEqual({
      outcome: "done",
    });
  });

  it("maps 'unresolvable' to retry", async () => {
    vi.spyOn(webhookHandler, "handleRecurlyWebhook").mockResolvedValue({
      status: "unresolvable",
    });
    await expect(recurlyMessageSource.process(payload)).resolves.toEqual({
      outcome: "retry",
      reason: "unresolvable",
    });
  });

  it("maps 'error' to retry", async () => {
    vi.spyOn(webhookHandler, "handleRecurlyWebhook").mockResolvedValue({
      status: "error",
    });
    await expect(recurlyMessageSource.process(payload)).resolves.toEqual({
      outcome: "retry",
      reason: "error",
    });
  });
});
