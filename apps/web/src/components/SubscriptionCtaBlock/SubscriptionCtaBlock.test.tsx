import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SubscriptionCtaBlock } from "@/components/SubscriptionCtaBlock/SubscriptionCtaBlock";

const defaultProps = {
  text: "A better way to keep up with the news.",
  image: {
    height: 191,
    src: "https://placeholdit.com/172x191/dddddd/999999",
    width: 172,
  },
  cta: {
    label: "Subscribe for $2 a week",
    href: "/subscribe",
  },
};

describe("SubscriptionCtaBlock", () => {
  it("renders the promo text", () => {
    render(<SubscriptionCtaBlock {...defaultProps} />);
    expect(
      screen.getByText("A better way to keep up with the news."),
    ).toBeInTheDocument();
  });

  it("renders the CTA link", () => {
    render(<SubscriptionCtaBlock {...defaultProps} />);
    const link = screen.getByRole("link", {
      name: "Subscribe for $2 a week",
    });
    expect(link).toHaveAttribute("href", "/subscribe");
  });

  it("renders the illustration as decorative", () => {
    render(<SubscriptionCtaBlock {...defaultProps} />);
    expect(screen.getByRole("presentation")).toBeInTheDocument();
  });

  it("renders the small horizontal layout when size is small", () => {
    render(<SubscriptionCtaBlock {...defaultProps} size="small" />);
    expect(screen.getByTestId("subscription-cta-block")).toHaveAttribute(
      "data-size",
      "small",
    );
  });
});
