import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/env", () => ({
  env: { CRON_SECRET: "cron-secret" },
}));

const mockTombstoneStale = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/store", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  dbStore: { deviceTokens: { tombstoneStale: mockTombstoneStale } },
}));

const mockDrainOutbox = vi.hoisted(() => vi.fn());
vi.mock("@/lib/follows/drain-outbox", () => ({
  drainOutbox: mockDrainOutbox,
  drainBudgetMs: (maxDurationSeconds: number) =>
    (maxDurationSeconds - 15) * 1000,
}));

import { GET, POST } from "./route";

function request(authorization?: string) {
  return new NextRequest("https://example.com/api/jobs/prune-device-tokens", {
    headers: authorization == null ? {} : { authorization },
  });
}

describe("/api/jobs/prune-device-tokens", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockTombstoneStale.mockResolvedValue(0);
    mockDrainOutbox.mockResolvedValue(undefined);
  });

  it("rejects a missing bearer token", async () => {
    const response = await GET(request());
    expect(response.status).toBe(401);
    expect(mockTombstoneStale).not.toHaveBeenCalled();
  });

  it("rejects a wrong bearer token", async () => {
    const response = await GET(request("Bearer wrong"));
    expect(response.status).toBe(401);
  });

  it("tombstones stale tokens then drains", async () => {
    const response = await GET(request("Bearer cron-secret"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ message: "Pruned.", retired: 0 });
    expect(mockTombstoneStale).toHaveBeenCalledTimes(1);
    // The handler subtracts the loop's elapsed time from the budget, so assert
    // a range rather than an exact value that a ms boundary could break.
    const budget = mockDrainOutbox.mock.calls[0]?.[0] as number;
    expect(budget).toBeLessThanOrEqual((300 - 15) * 1000);
    expect(budget).toBeGreaterThan((300 - 15) * 1000 - 5000);
  });

  it("keeps batching while a full batch comes back, then reports the total", async () => {
    mockTombstoneStale.mockResolvedValueOnce(500).mockResolvedValueOnce(3);

    const response = await GET(request("Bearer cron-secret"));

    expect(mockTombstoneStale).toHaveBeenCalledTimes(2);
    expect(await response.json()).toEqual({ message: "Pruned.", retired: 503 });
  });

  it("accepts POST for manual triggering", async () => {
    const response = await POST(request("Bearer cron-secret"));
    expect(response.status).toBe(200);
  });
});
