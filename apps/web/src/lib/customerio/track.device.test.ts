import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/env", () => ({
  env: { CUSTOMERIO_SITE_ID: "site", CUSTOMERIO_TRACK_API_KEY: "key" },
}));

import { deleteDevice, putDevice } from "@/lib/customerio/track";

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

function lastCall() {
  const call = fetchMock.mock.calls.at(-1);
  if (call == null) {
    throw new Error("fetch was not called");
  }
  const [url, init] = call;
  const rawBody = init.body;
  const body: unknown =
    typeof rawBody === "string" ? JSON.parse(rawBody) : undefined;
  return { url, init, body };
}

describe("putDevice", () => {
  it("sends the token in the Classic Track API 'id' field, not 'token'", async () => {
    await putDevice("reader@example.com", {
      token: "abc123",
      platform: "ios",
      lastUsed: 42,
    });

    const { url, init, body } = lastCall();
    expect(init.method).toBe("PUT");
    expect(url).toBe(
      "https://track.customer.io/api/v1/customers/reader%40example.com/devices",
    );
    expect(body).toEqual({
      device: { id: "abc123", platform: "ios", last_used: 42 },
    });
  });

  it("omits last_used when not provided", async () => {
    await putDevice("reader@example.com", {
      token: "abc",
      platform: "android",
    });
    expect(lastCall().body).toEqual({
      device: { id: "abc", platform: "android" },
    });
  });

  it("throws a CustomerioTrackError carrying the status on failure", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 400 }));
    await expect(
      putDevice("reader@example.com", { token: "abc", platform: "ios" }),
    ).rejects.toMatchObject({ status: 400 });
  });
});

describe("deleteDevice", () => {
  it("DELETEs the token under the person by email", async () => {
    await deleteDevice("reader@example.com", "abc123");

    const { url, init } = lastCall();
    expect(init.method).toBe("DELETE");
    expect(url).toBe(
      "https://track.customer.io/api/v1/customers/reader%40example.com/devices/abc123",
    );
    expect(init.body).toBeUndefined();
  });

  it("surfaces a 5xx as a CustomerioTrackError carrying the status", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 503 }));
    await expect(
      deleteDevice("reader@example.com", "abc"),
    ).rejects.toMatchObject({ status: 503 });
  });
});
