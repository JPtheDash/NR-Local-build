import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { SocialEmbedDisplay } from "./SocialEmbedDisplay";

describe("SocialEmbedDisplay", () => {
  it("renders a fallback link", () => {
    render(
      <SocialEmbedDisplay
        variant="fallback"
        href="https://x.com/jack"
        label="View this post on X"
      />,
    );

    expect(
      screen.getByRole("link", { name: "View this post on X" }),
    ).toHaveAttribute("href", "https://x.com/jack");
  });

  it("renders a Facebook plugin iframe", () => {
    render(
      <SocialEmbedDisplay
        variant="facebook"
        src="https://www.facebook.com/plugins/post.php?href=x"
        title="Facebook post"
      />,
    );

    expect(screen.getByTitle("Facebook post").getAttribute("src")).toContain(
      "facebook.com/plugins/post.php",
    );
  });

  it("renders a script-based social post embed", () => {
    render(
      <SocialEmbedDisplay
        variant="post"
        platformId="twitter"
        url="https://x.com/jack/status/20"
        postId="20"
        fallbackLabel="View this post on X"
      />,
    );

    const link = screen.getByRole("link", { name: "View this post on X" });
    expect(link).toHaveAttribute("href", "https://x.com/jack/status/20");
    expect(link.closest("blockquote")).toHaveClass("twitter-tweet");
  });
});
