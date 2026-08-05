import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";
import { describe, expect, it, vi } from "vitest";

import { addDetailView } from "./add-detail-view";

const clientWith = (send: ReturnType<typeof vi.fn>) =>
  ({ send }) as unknown as ApiClient;

describe("addDetailView", () => {
  it("sends a cascadeCreate AddDetailView request", async () => {
    const send = vi.fn().mockResolvedValue("ok");

    await addDetailView({
      client: clientWith(send),
      userId: "anon-123",
      itemId: "article-1",
      timestamp: "2026-06-12T17:00:00.000Z",
      recommId: "rec-1",
    });

    expect(send).toHaveBeenCalledTimes(1);
    const request = send.mock.calls[0]?.[0] as requests.AddDetailView;
    expect(request).toBeInstanceOf(requests.AddDetailView);
    expect(request.userId).toBe("anon-123");
    expect(request.itemId).toBe("article-1");
    expect(request.cascadeCreate).toBe(true);
    expect(request.timestamp).toBe("2026-06-12T17:00:00.000Z");
    expect(request.recommId).toBe("rec-1");
  });

  it("omits timestamp and recommId when not provided", async () => {
    const send = vi.fn().mockResolvedValue("ok");

    await addDetailView({
      client: clientWith(send),
      userId: "jane@example.com",
      itemId: "article-2",
    });

    const request = send.mock.calls[0]?.[0] as requests.AddDetailView;
    expect(request.timestamp).toBeUndefined();
    expect(request.recommId).toBeUndefined();
  });

  it("propagates Recombee errors", async () => {
    const send = vi.fn().mockRejectedValue(new Error("recombee unavailable"));

    await expect(
      addDetailView({
        client: clientWith(send),
        userId: "anon-123",
        itemId: "article-1",
      }),
    ).rejects.toThrow("recombee unavailable");
  });
});
