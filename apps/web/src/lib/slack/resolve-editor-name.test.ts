import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/env", () => ({
  env: {
    NEXT_PUBLIC_SANITY_PROJECT_ID: "proj1",
    SANITY_API_READ_TOKEN: "tok1",
  },
}));

import { resolveEditorName } from "@/lib/slack/resolve-editor-name";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("resolveEditorName", () => {
  it("returns null without calling out when the user id is null", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const name = await resolveEditorName(null);

    expect(name).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns the display name from the Sanity users API", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ displayName: "Jane Smith" }, { status: 200 }),
    );

    const name = await resolveEditorName("user-1");

    expect(name).toBe("Jane Smith");
  });

  it("returns null when the lookup fails", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("nope", { status: 404 }),
    );

    const name = await resolveEditorName("user-1");

    expect(name).toBeNull();
  });

  it("returns null when the response has no name", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({}, { status: 200 }),
    );

    const name = await resolveEditorName("user-1");

    expect(name).toBeNull();
  });

  it("returns null when the request throws", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network"));

    const name = await resolveEditorName("user-1");

    expect(name).toBeNull();
  });
});
