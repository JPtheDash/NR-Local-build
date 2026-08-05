import { render, screen } from "@/lib/test/test-utils";
import { setNavigationMockPathname } from "@/lib/test/navigation-mock";
import { describe, expect, it } from "vitest";

import { GlobalNavigationAuthorItem } from "@/components/GlobalNavigation/GlobalNavigationAuthorItem";

describe("GlobalNavigationAuthorItem", () => {
  it("renders author name as a link", () => {
    render(
      <GlobalNavigationAuthorItem
        author={{
          firstName: "Rich",
          lastName: "Lowry",
          name: "Rich Lowry",
          href: "/authors/rich-lowry",
        }}
      />,
    );
    expect(screen.getByRole("link", { name: /Rich Lowry/ })).toHaveAttribute(
      "href",
      "/authors/rich-lowry",
    );
  });

  it("renders avatar image hidden from accessibility tree when imageUrl is provided", () => {
    render(
      <GlobalNavigationAuthorItem
        author={{
          firstName: "Rich",
          lastName: "Lowry",
          name: "Rich Lowry",
          href: "/authors/rich-lowry",
          imageUrl: "/avatar.jpg",
          imageAlt: "Rich Lowry",
        }}
      />,
    );
    // The empty alt keeps the decorative avatar out of the accessibility
    // tree entirely — it exposes no img role, only a presentational node.
    expect(screen.queryByRole("img", { hidden: true })).not.toBeInTheDocument();
    expect(screen.getByRole("presentation", { hidden: true })).toHaveAttribute(
      "src",
      expect.stringContaining("avatar.jpg"),
    );
  });

  it("shows initials fallback when no image is provided", () => {
    render(
      <GlobalNavigationAuthorItem
        author={{
          firstName: "Rich",
          lastName: "Lowry",
          name: "Rich Lowry",
          href: "/authors/rich-lowry",
        }}
      />,
    );
    expect(screen.getByText("RL")).toBeInTheDocument();
  });

  it("applies selected navigation border token for the current path", () => {
    setNavigationMockPathname("/authors/rich-lowry");

    render(
      <GlobalNavigationAuthorItem
        author={{
          firstName: "Rich",
          lastName: "Lowry",
          name: "Rich Lowry",
          href: "/authors/rich-lowry",
        }}
      />,
    );

    expect(screen.getByText("Rich Lowry")).toHaveClass(
      "border-border-navigation-selected",
    );
    expect(screen.getByRole("link", { name: /Rich Lowry/ })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
