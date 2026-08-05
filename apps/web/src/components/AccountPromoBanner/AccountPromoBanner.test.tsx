import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AccountPromoBanner } from "@/components/AccountPromoBanner/AccountPromoBanner";
import { AccountPromoBannerContentPackage } from "@/components/AccountPromoBanner/AccountPromoBannerContentPackage";

const defaultProps = {
  headline: "Upgrade to NR Plus",
  subtitle: "Unlock 70 years of journalism. From $19.99/month.",
  cta: { label: "Unlock Archive", href: "/subscribe" },
};

describe("AccountPromoBanner", () => {
  it("renders the headline and subtitle", () => {
    render(<AccountPromoBanner {...defaultProps} />);

    expect(screen.getByText("Upgrade to NR Plus")).toBeInTheDocument();
    expect(
      screen.getByText("Unlock 70 years of journalism. From $19.99/month."),
    ).toBeInTheDocument();
  });

  it("renders the CTA as a keyboard-accessible link", () => {
    render(<AccountPromoBanner {...defaultProps} />);

    const link = screen.getByRole("link", { name: "Unlock Archive" });
    expect(link).toHaveAttribute("href", "/subscribe");
  });

  it("uses the information background by default", () => {
    render(<AccountPromoBanner {...defaultProps} />);

    expect(screen.getByTestId("account-promo-banner")).toHaveClass(
      "bg-bg-base-information",
    );
  });

  it("supports the promo background variant", () => {
    render(<AccountPromoBanner {...defaultProps} background="promo" />);

    expect(screen.getByTestId("account-promo-banner")).toHaveClass(
      "bg-bg-promo-offer-default",
    );
  });

  it("stacks content on small screens and aligns the CTA in a row on desktop", () => {
    render(<AccountPromoBanner {...defaultProps} />);

    expect(screen.getByTestId("account-promo-banner")).toHaveClass(
      "flex-col",
      "md:flex-row",
      "md:items-center",
    );
  });

  it("meets the 44x44 minimum tap target", () => {
    render(<AccountPromoBanner {...defaultProps} />);

    expect(screen.getByRole("link", { name: "Unlock Archive" })).toHaveClass(
      "h-11",
      "px-3",
      "py-2",
    );
  });

  it("uses a bold headline", () => {
    render(<AccountPromoBanner {...defaultProps} />);

    expect(screen.getByText("Upgrade to NR Plus")).toHaveClass(
      "heading-xs-medium",
    );
  });
});

describe("AccountPromoBannerContentPackage", () => {
  it("renders nothing for subscribers when hideForSubscribers is enabled", () => {
    const { container } = render(
      <AccountPromoBannerContentPackage
        {...defaultProps}
        hideForSubscribers
        isSubscriber
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders for subscribers when hideForSubscribers is disabled", () => {
    render(
      <AccountPromoBannerContentPackage
        {...defaultProps}
        hideForSubscribers={false}
        isSubscriber
      />,
    );

    expect(screen.getByText("Upgrade to NR Plus")).toBeInTheDocument();
  });
});
