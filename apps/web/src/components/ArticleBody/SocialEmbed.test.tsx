import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { SocialEmbed } from "./SocialEmbed";

describe("SocialEmbed", () => {
  it("renders an X/Twitter blockquote for the embed script to hydrate", async () => {
    render(await SocialEmbed({ url: "https://x.com/jack/status/20" }));

    const link = screen.getByRole("link", { name: "View this post on X" });
    expect(link).toHaveAttribute("href", "https://x.com/jack/status/20");
    expect(link.closest("blockquote")).toHaveClass("twitter-tweet");
  });

  it("renders an Instagram blockquote with the permalink", async () => {
    render(await SocialEmbed({ url: "https://www.instagram.com/p/AbC123/" }));

    const link = screen.getByRole("link", {
      name: "View this post on Instagram",
    });
    expect(link.closest("blockquote")).toHaveAttribute(
      "data-instgrm-permalink",
      "https://www.instagram.com/p/AbC123/",
    );
  });

  it("renders a TikTok blockquote with the video ID", async () => {
    render(
      await SocialEmbed({
        url: "https://www.tiktok.com/@user/video/123456789",
      }),
    );

    const link = screen.getByRole("link", {
      name: "View this post on TikTok",
    });
    expect(link.closest("blockquote")).toHaveAttribute(
      "data-video-id",
      "123456789",
    );
  });

  it("renders a Facebook plugin iframe", async () => {
    render(
      await SocialEmbed({ url: "https://www.facebook.com/page/posts/123" }),
    );

    expect(screen.getByTitle("Facebook post").getAttribute("src")).toContain(
      "facebook.com/plugins/post.php",
    );
  });

  it("renders a fallback link when the post ID cannot be resolved", async () => {
    render(await SocialEmbed({ url: "https://x.com/jack" }));

    expect(
      screen.getByRole("link", { name: "View this post on X" }),
    ).toHaveAttribute("href", "https://x.com/jack");
  });

  it("renders nothing when no URL is provided", async () => {
    const { container } = render(await SocialEmbed({}));

    expect(container).toBeEmptyDOMElement();
  });
});
