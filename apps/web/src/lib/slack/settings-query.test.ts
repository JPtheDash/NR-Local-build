import { afterEach, describe, expect, it, vi } from "vitest";

const mockFetch = vi.hoisted(() => vi.fn());
const mockWithConfig = vi.hoisted(() => vi.fn(() => ({ fetch: mockFetch })));

vi.mock("@/sanity/client", () => ({
  client: { withConfig: mockWithConfig },
}));

vi.mock("@/sanity/token", () => ({
  getToken: () => "read-token",
}));

import { getSlackSettings } from "@/lib/slack/settings-query";

afterEach(() => {
  vi.clearAllMocks();
});

describe("getSlackSettings", () => {
  it("returns the singleton fetched without CDN or stega", async () => {
    mockFetch.mockResolvedValue({ enabled: true, routes: [] });

    const settings = await getSlackSettings();

    expect(settings).toEqual({ enabled: true, routes: [] });
    expect(mockWithConfig).toHaveBeenCalledWith(
      expect.objectContaining({ useCdn: false, perspective: "published" }),
    );
  });
});
