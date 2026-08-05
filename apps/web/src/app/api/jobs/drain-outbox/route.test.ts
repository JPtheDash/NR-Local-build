import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/env", () => ({
  env: { CRON_SECRET: "cron-secret" },
}));

const mockDrainOutbox = vi.hoisted(() => vi.fn());
vi.mock("@/lib/follows/drain-outbox", () => ({
  drainOutbox: mockDrainOutbox,
  drainBudgetMs: (maxDurationSeconds: number) =>
    (maxDurationSeconds - 15) * 1000,
}));

import { GET, POST } from "./route";

function request(authorization?: string) {
  return new NextRequest("https://example.com/api/jobs/drain-outbox", {
    headers: authorization == null ? {} : { authorization },
  });
}

describe("/api/jobs/drain-outbox", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDrainOutbox.mockResolvedValue(undefined);
  });

  it("rejects a missing bearer token", async () => {
    const response = await GET(request());
    expect(response.status).toBe(401);
    expect(mockDrainOutbox).not.toHaveBeenCalled();
  });

  it("rejects a wrong bearer token", async () => {
    const response = await GET(request("Bearer wrong"));
    expect(response.status).toBe(401);
  });

  it("drains with the budget derived from the route's maxDuration", async () => {
    const response = await GET(request("Bearer cron-secret"));
    expect(response.status).toBe(200);
    expect(mockDrainOutbox).toHaveBeenCalledWith((300 - 15) * 1000);
  });

  it("accepts POST for manual triggering", async () => {
    const response = await POST(request("Bearer cron-secret"));
    expect(response.status).toBe(200);
  });
});
