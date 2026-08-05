import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CollapsibleRibbonPromoBanner } from "@/components/CollapsibleRibbonPromoBanner/CollapsibleRibbonPromoBanner";

const defaultProps = {
  image: {
    src: "https://placeholdit.com/145x161/dddddd/999999",
    width: 145,
    height: 161,
  },
  headline:
    "Expanded title copy lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor",
  subCopy:
    "Want to read more? Create a free account to keep exploring National Review.",
  primaryCta: { label: "Create an account", href: "/sign-up" },
  secondaryCta: { label: "Or Sign In To Access", href: "/sign-in" },
  disclaimerHeadline: "Shared with you by a National Review subscriber.",
};

describe("CollapsibleRibbonPromoBanner", () => {
  it("renders expanded content by default", () => {
    render(<CollapsibleRibbonPromoBanner {...defaultProps} />);

    expect(screen.getByText(defaultProps.headline)).toBeVisible();
    expect(screen.getByText(defaultProps.subCopy)).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Create an account" }),
    ).toHaveAttribute("href", "/sign-up");
    expect(
      screen.getByRole("link", { name: "Or Sign In To Access" }),
    ).toHaveAttribute("href", "/sign-in");
    expect(screen.getByRole("button", { name: "Collapse" })).toBeVisible();
  });

  it("renders the disclaimer headline when collapsed", async () => {
    const user = userEvent.setup();

    render(
      <CollapsibleRibbonPromoBanner
        {...defaultProps}
        defaultExpanded={false}
      />,
    );

    expect(
      screen.getByText("Shared with you by a National Review subscriber."),
    ).toBeVisible();
    expect(screen.queryByText(defaultProps.headline)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Expand" })).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Expand" }));

    expect(screen.getByText(defaultProps.headline)).toBeVisible();
    expect(screen.getByRole("button", { name: "Collapse" })).toBeVisible();
  });

  it("falls back to the headline when no disclaimer is provided", () => {
    render(
      <CollapsibleRibbonPromoBanner
        {...defaultProps}
        defaultExpanded={false}
        disclaimerHeadline={undefined}
      />,
    );

    expect(screen.getByText(defaultProps.headline)).toBeVisible();
  });

  it("does not render sub-copy when not provided", () => {
    render(
      <CollapsibleRibbonPromoBanner {...defaultProps} subCopy={undefined} />,
    );

    expect(screen.queryByText(defaultProps.subCopy)).not.toBeInTheDocument();
  });

  it("does not render a secondary CTA when not provided", () => {
    render(
      <CollapsibleRibbonPromoBanner
        {...defaultProps}
        secondaryCta={undefined}
      />,
    );

    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("does not render an image when not provided", () => {
    render(
      <CollapsibleRibbonPromoBanner {...defaultProps} image={undefined} />,
    );

    expect(screen.queryByRole("presentation")).not.toBeInTheDocument();
  });

  it("renders the image as decorative when provided", () => {
    render(<CollapsibleRibbonPromoBanner {...defaultProps} />);

    expect(screen.getByRole("presentation")).toBeInTheDocument();
  });
});
