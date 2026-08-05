import type { SanityClient } from "sanity";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fetchProjectUsers } from "./fetch-project-users";

const fakeClient = {
  config: () => ({ projectId: "abc123" }),
} as unknown as SanityClient;

const jsonResponse = (body: unknown) =>
  Response.json(body, {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchProjectUsers", () => {
  it("returns an empty array when the client has no projectId", async () => {
    const client = { config: () => ({}) } as unknown as SanityClient;
    expect(await fetchProjectUsers(client)).toEqual([]);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("returns an empty array when the ACL has no non-robot members", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      jsonResponse([{ projectUserId: "bot1", isRobot: true }]),
    );

    expect(await fetchProjectUsers(fakeClient)).toEqual([]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("fetches and filters non-robot users via the project-scoped host", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        jsonResponse([
          { projectUserId: "u1", isRobot: false },
          { projectUserId: "bot1", isRobot: true },
        ]),
      )
      .mockResolvedValueOnce(
        jsonResponse([{ id: "u1", displayName: "Jane Smith" }]),
      );

    expect(await fetchProjectUsers(fakeClient)).toEqual([
      { id: "u1", displayName: "Jane Smith" },
    ]);
    expect(vi.mocked(fetch).mock.calls[0]?.[0]).toBe(
      "https://abc123.api.sanity.io/v2021-06-07/projects/abc123/acl",
    );
    expect(vi.mocked(fetch).mock.calls[1]?.[0]).toBe(
      "https://abc123.api.sanity.io/v2021-06-07/projects/abc123/users/u1",
    );
  });

  it("throws when the management API request fails", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 401 }));

    await expect(fetchProjectUsers(fakeClient)).rejects.toThrow(
      "Sanity management API request failed with 401",
    );
  });
});
