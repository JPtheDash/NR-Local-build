import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BreakerPromo } from "@/components/BreakerPromo/BreakerPromo";

const defaultProps = {
  images: [
    {
      src: "https://placeholdit.com/343x191/dddddd/999999",
      width: 343,
      height: 191,
    },
  ],
  title: "Join the National Review community",
  description: "Create a free account to save articles and comment.",
  primaryCta: { label: "Create an account", href: "/sign-up" },
};

describe("BreakerPromo", () => {
  it("renders the title, description, and primary CTA", () => {
    render(<BreakerPromo {...defaultProps} />);

    expect(
      screen.getByText("Join the National Review community"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Create an account" }),
    ).toHaveAttribute("href", "/sign-up");
  });

  it("does not render a counter, unlike the Paywall promo", () => {
    render(<BreakerPromo {...defaultProps} />);
    expect(screen.queryByText(/remaining/)).not.toBeInTheDocument();
  });

  it("renders the secondary CTA link when provided", () => {
    render(
      <BreakerPromo
        {...defaultProps}
        secondaryCta={{ label: "Sign in", href: "/sign-in" }}
      />,
    );
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/sign-in",
    );
  });

  it("renders the eyebrow label when provided", () => {
    render(<BreakerPromo {...defaultProps} eyebrowLabel="Exclusive Offer" />);
    expect(screen.getByText("Exclusive Offer")).toBeInTheDocument();
  });

  it("does not render rounded corners, unlike the Paywall promo", () => {
    render(<BreakerPromo {...defaultProps} />);
    expect(screen.getByTestId("flexible-cta-promo")).not.toHaveClass(
      "rounded-lg",
    );
  });

  it("switches to the flanking-image layout when two images are provided", () => {
    render(
      <BreakerPromo
        {...defaultProps}
        images={[
          {
            src: "https://placeholdit.com/171x190/dddddd/999999",
            width: 171,
            height: 190,
          },
          {
            src: "https://placeholdit.com/172x190/dddddd/999999",
            width: 172,
            height: 190,
          },
        ]}
      />,
    );
    expect(screen.getByTestId("flexible-cta-promo")).toHaveClass("lg:flex-row");
  });
});
