import { afterEach, describe, expect, it, vi } from "vitest";

import { fetchSocialPost } from "@/lib/oembed/fetch-social-post";

describe("fetchSocialPost", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the post text for a supported platform", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          html: "<blockquote><p>The post text.</p></blockquote>",
          author_name: "NR",
        }),
      ),
    );

    await expect(fetchSocialPost("https://x.com/nr/status/1")).resolves.toEqual(
      {
        text: "The post text.",
        authorName: "NR",
        platformName: "X",
      },
    );
  });

  it("returns null for platforms without a tokenless oEmbed endpoint", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    await expect(
      fetchSocialPost("https://www.instagram.com/p/abc/"),
    ).resolves.toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns null when the provider errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 404 })),
    );

    await expect(
      fetchSocialPost("https://x.com/nr/status/1"),
    ).resolves.toBeNull();
  });
});
