import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/env", () => ({
  env: { CUSTOMERIO_SITE_ID: "site", CUSTOMERIO_TRACK_API_KEY: "key" },
}));

import { mergeCustomers } from "@/lib/customerio/track";

const fetchMock =
  vi.fn<(url: string, init: RequestInit) => Promise<Response>>();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response(null, { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("mergeCustomers", () => {
  it("POSTs the primary and secondary by email to merge_customers", async () => {
    await mergeCustomers("new@example.com", "old@example.com");

    const call = fetchMock.mock.calls.at(-1);
    if (call == null) {
      throw new Error("fetch was not called");
    }
    const [url, init] = call;
    expect(init.method).toBe("POST");
    expect(url).toBe("https://track.customer.io/api/v1/merge_customers");
    const rawBody = init.body;
    const body: unknown =
      typeof rawBody === "string" ? JSON.parse(rawBody) : undefined;
    expect(body).toEqual({
      primary: { email: "new@example.com" },
      secondary: { email: "old@example.com" },
    });
  });

  it("throws a CustomerioTrackError carrying the status on failure", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 429 }));
    await expect(
      mergeCustomers("new@example.com", "old@example.com"),
    ).rejects.toMatchObject({ status: 429 });
  });
});
