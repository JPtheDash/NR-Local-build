import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FlexibleCtaPromo } from "@/components/FlexibleCtaPromo/FlexibleCtaPromo";

const defaultProps = {
  images: [
    {
      src: "https://placeholdit.com/122x135/dddddd/999999",
      width: 122,
      height: 135,
    },
  ],
  eyebrowLabel: "Exclusive Offer",
  title: "You have 2 free articles remaining",
  description:
    "Support fearless conservative journalism. Unlock full access for 60% off.",
  primaryCta: { label: "Become a Member", href: "/subscribe" },
};

describe("FlexibleCtaPromo", () => {
  it("renders the eyebrow, title, and description", () => {
    render(<FlexibleCtaPromo {...defaultProps} />);
    expect(screen.getByText("Exclusive Offer")).toBeInTheDocument();
    expect(
      screen.getByText("You have 2 free articles remaining"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Support fearless conservative journalism. Unlock full access for 60% off.",
      ),
    ).toBeInTheDocument();
  });

  it("renders the primary CTA as a filled button link", () => {
    render(<FlexibleCtaPromo {...defaultProps} />);
    const link = screen.getByRole("link", { name: "Become a Member" });
    expect(link).toHaveAttribute("href", "/subscribe");
  });

  it("does not render an eyebrow when not provided", () => {
    render(<FlexibleCtaPromo {...defaultProps} eyebrowLabel={undefined} />);
    expect(screen.queryByText("Exclusive Offer")).not.toBeInTheDocument();
  });

  it("does not render a description when not provided", () => {
    render(<FlexibleCtaPromo {...defaultProps} description={undefined} />);
    expect(
      screen.queryByText(/Unlock full access for 60% off/),
    ).not.toBeInTheDocument();
  });

  it("does not render a secondary CTA when not provided", () => {
    render(<FlexibleCtaPromo {...defaultProps} />);
    expect(screen.queryAllByRole("link")).toHaveLength(1);
  });

  it("renders the secondary CTA as a tertiary button link", () => {
    render(
      <FlexibleCtaPromo
        {...defaultProps}
        secondaryCta={{ label: "Or Sign In To Access", href: "/sign-in" }}
      />,
    );
    const link = screen.getByRole("link", { name: "Or Sign In To Access" });
    expect(link).toHaveAttribute("href", "/sign-in");
  });

  it("renders a single image as decorative", () => {
    render(<FlexibleCtaPromo {...defaultProps} />);
    expect(screen.getAllByRole("presentation")).toHaveLength(1);
  });

  it("applies rounded corners by default", () => {
    render(<FlexibleCtaPromo {...defaultProps} />);
    expect(screen.getByTestId("flexible-cta-promo")).toHaveClass("rounded-lg");
  });

  it("omits rounded corners when rounded is false", () => {
    render(<FlexibleCtaPromo {...defaultProps} rounded={false} />);
    expect(screen.getByTestId("flexible-cta-promo")).not.toHaveClass(
      "rounded-lg",
    );
  });

  describe("with two images (Breaker flanking-image layout)", () => {
    const twoImages = [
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
    ];

    it("renders the first image twice (mobile-stacked copy + lg flanking copy) and the second once (lg flanking only)", () => {
      render(<FlexibleCtaPromo {...defaultProps} images={twoImages} />);
      expect(screen.getAllByRole("presentation")).toHaveLength(3);
    });

    it("switches the container to a row layout at the lg breakpoint", () => {
      render(<FlexibleCtaPromo {...defaultProps} images={twoImages} />);
      expect(screen.getByTestId("flexible-cta-promo")).toHaveClass(
        "lg:flex-row",
      );
    });
  });
});
