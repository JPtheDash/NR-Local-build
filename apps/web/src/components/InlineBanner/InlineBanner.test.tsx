import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { InlineBanner } from "@/components/InlineBanner/InlineBanner";

describe("InlineBanner", () => {
  it("renders nothing when no content is provided", () => {
    const { container } = render(<InlineBanner />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders headline and footer note", () => {
    render(
      <InlineBanner
        headline="$1 a week billed $4 a month"
        footerNote="Sales tax and shipping costs may apply"
      />,
    );
    expect(screen.getByText("$1 a week billed $4 a month")).toBeInTheDocument();
    expect(
      screen.getByText("Sales tax and shipping costs may apply"),
    ).toBeInTheDocument();
  });

  it("renders detail text", () => {
    render(
      <InlineBanner
        headline="20% Discount Applied"
        detail="Sale price until: May 12, 2027 | Billed every 4 weeks"
      />,
    );
    expect(screen.getByText("20% Discount Applied")).toBeInTheDocument();
    expect(
      screen.getByText("Sale price until: May 12, 2027 | Billed every 4 weeks"),
    ).toBeInTheDocument();
  });

  it("renders a destructive badge when badgeLabel is provided", () => {
    render(<InlineBanner badgeLabel="Online Exclusive" detail="Details" />);
    expect(screen.getByText("Online Exclusive")).toBeInTheDocument();
  });

  it("keeps the badge sized to its content instead of stretching full-width", () => {
    render(<InlineBanner badgeLabel="Online Exclusive" detail="Details" />);
    expect(screen.getByTestId("inline-banner")).toHaveClass("items-start");
  });

  it("applies the white bordered treatment for the online-exclusive variant", () => {
    render(
      <InlineBanner
        badgeLabel="Online Exclusive"
        detail="Details"
        variant="onlineExclusive"
      />,
    );
    expect(screen.getByTestId("inline-banner")).toHaveClass(
      "bg-bg-base-tertiary",
      "border-border-base-primary",
      "rounded-base",
    );
    expect(screen.getByTestId("inline-banner")).not.toHaveClass(
      "bg-bg-banner-default",
    );
  });

  it("applies the banner treatment by default", () => {
    render(<InlineBanner badgeLabel="Online Exclusive" detail="Details" />);
    expect(screen.getByTestId("inline-banner")).toHaveClass(
      "bg-bg-banner-default",
      "rounded-sm",
    );
  });
});
