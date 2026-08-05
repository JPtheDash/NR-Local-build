import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import {
  GlobalNavigationDropdownLink,
  GlobalNavigationDropdownPanel,
  GlobalNavigationImageLink,
} from "@/components/GlobalNavigation/GlobalNavigationDropdownPanel";

describe("GlobalNavigationDropdownPanel", () => {
  it("renders default links and highlights current path", () => {
    render(
      <GlobalNavigationDropdownPanel
        currentPath="/politics/domestic"
        links={[
          { label: "Politics & Government", href: "/politics-government" },
          { label: "Domestic Policy", href: "/politics/domestic" },
        ]}
      />,
    );

    const selectedLink = screen.getByRole("link", { name: "Domestic Policy" });
    expect(selectedLink).toHaveAttribute("aria-current", "page");
  });
});

describe("GlobalNavigationDropdownLink", () => {
  it("renders a labeled link", () => {
    render(
      <GlobalNavigationDropdownLink href="/white-house" label="White House" />,
    );
    expect(screen.getByRole("link", { name: "White House" })).toHaveAttribute(
      "href",
      "/white-house",
    );
  });
});

describe("GlobalNavigationImageLink", () => {
  it("renders large-link logos at the sm wordmark height from design", () => {
    render(
      <GlobalNavigationImageLink
        href="/corner"
        image={{
          asset: {
            _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
            _type: "reference",
          },
        }}
        imageAlt="The Corner"
        label="The Corner"
      />,
    );

    expect(screen.getByRole("img", { name: "The Corner" })).toHaveClass(
      "max-h-4",
      "size-auto",
      "object-contain",
      "object-left",
    );
  });
});
