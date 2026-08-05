import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PaywallPromo } from "./PaywallPromo";

const defaultProps = {
  freeRemaining: 2,
  isSubscriber: false,
  image: {
    src: "https://placeholdit.com/122x135/dddddd/999999",
    width: 122,
    height: 135,
  },
  eyebrowLabel: "Exclusive Offer",
  title: "You have {{count}} free articles remaining",
  description:
    "Support fearless conservative journalism. Unlock full access for 60% off.",
  primaryCta: { label: "Become a Member", href: "/subscribe" },
};

describe("PaywallPromo", () => {
  it("interpolates the free remaining count into the title", () => {
    render(<PaywallPromo {...defaultProps} />);

    expect(
      screen.getByText("You have 2 free articles remaining"),
    ).toBeInTheDocument();
  });

  it("renders the eyebrow and primary CTA for non-subscribers", () => {
    render(<PaywallPromo {...defaultProps} />);

    expect(screen.getByText("Exclusive Offer")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Become a Member" }),
    ).toHaveAttribute("href", "/subscribe");
  });

  it("interpolates a zero count", () => {
    render(<PaywallPromo {...defaultProps} freeRemaining={0} />);

    expect(
      screen.getByText("You have 0 free articles remaining"),
    ).toBeInTheDocument();
  });

  it("renders nothing for subscribers", () => {
    const { container } = render(
      <PaywallPromo {...defaultProps} isSubscriber />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
