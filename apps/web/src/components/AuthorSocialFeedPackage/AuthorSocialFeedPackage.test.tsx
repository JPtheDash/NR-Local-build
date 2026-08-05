import { describe, expect, it } from "vitest";

import { AuthorSocialFeedPackage } from "@/components/AuthorSocialFeedPackage/AuthorSocialFeedPackage";
import { render, screen } from "@/lib/test/test-utils";

describe("AuthorSocialFeedPackage", () => {
  it("renders the section label and one embed per post", () => {
    render(
      <AuthorSocialFeedPackage
        label="From Social"
        posts={[
          {
            id: "post-1",
            variant: "post",
            platformId: "twitter",
            url: "https://x.com/NRO/status/1",
            postId: "1",
            fallbackLabel: "View this post on X",
          },
          {
            id: "fallback-1",
            variant: "fallback",
            href: "https://x.com/NRO/status/2",
            label: "Open on X",
          },
        ]}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "From Social" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View this post on X" }),
    ).toHaveAttribute("href", "https://x.com/NRO/status/1");
    expect(screen.getByRole("link", { name: "Open on X" })).toHaveAttribute(
      "href",
      "https://x.com/NRO/status/2",
    );
  });

  it("renders nothing without posts", () => {
    render(<AuthorSocialFeedPackage label="From Social" posts={[]} />);
    expect(
      screen.queryByTestId("author-social-feed-root"),
    ).not.toBeInTheDocument();
  });
});
