import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { PaywallIndicator } from "./PaywallIndicator";

describe("PaywallIndicator", () => {
  it("stays centered on a fixed width to align with the grid", async () => {
    render(
      await PaywallIndicator({
        accessLevel: { title: "NR Plus" },
        articlePath: null,
      }),
    );

    expect(screen.getByTestId("paywall-indicator")).toHaveClass("lg:w-159");
  });

  it("names the required access level in the heading", async () => {
    render(
      await PaywallIndicator({
        accessLevel: { title: "NR Plus" },
        articlePath: null,
      }),
    );

    expect(
      screen.getByText("This article is for NR Plus subscribers"),
    ).toBeInTheDocument();
  });

  it("falls back to generic copy when there is no access level title", async () => {
    render(await PaywallIndicator({ accessLevel: null, articlePath: null }));

    expect(
      screen.getByText("This article is for subscribers"),
    ).toBeInTheDocument();
  });

  it("links the CTA to the access level's subscription landing page URL when set", async () => {
    render(
      await PaywallIndicator({
        accessLevel: {
          title: "NR Plus",
          subscriptionLandingPageUrl: "/subscribe/dca",
        },
        articlePath: null,
      }),
    );

    expect(screen.getByRole("link", { name: "Subscribe" })).toHaveAttribute(
      "href",
      "/subscribe/dca?ref=paywall",
    );
  });

  it("falls back to /subscribe when there is no subscription landing page URL", async () => {
    render(
      await PaywallIndicator({
        accessLevel: { title: "NR Plus" },
        articlePath: null,
      }),
    );

    expect(screen.getByRole("link", { name: "Subscribe" })).toHaveAttribute(
      "href",
      "/subscribe?ref=paywall",
    );
  });

  it("includes the article path as returnUrl when provided", async () => {
    render(
      await PaywallIndicator({
        accessLevel: { title: "NR Plus" },
        articlePath: "/culture/some-article",
      }),
    );

    expect(screen.getByRole("link", { name: "Subscribe" })).toHaveAttribute(
      "href",
      "/subscribe?ref=paywall&returnUrl=%2Fculture%2Fsome-article",
    );
  });
});
