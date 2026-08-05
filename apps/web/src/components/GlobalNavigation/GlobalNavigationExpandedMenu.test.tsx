import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { ExpandedMenuSlot } from "@/components/GlobalNavigation/GlobalNavigationExpandedMenu";

describe("ExpandedMenuSlot", () => {
  it("renders no dividers between items for non-topic link lists", () => {
    render(
      <ExpandedMenuSlot
        slot={{
          type: "smallLinksList",
          title: "About Us",
          links: [
            { label: "Donate", href: "/donate" },
            { label: "About", href: "/about" },
          ],
        }}
      />,
    );

    const list = screen.getByRole("list");
    expect(list.querySelectorAll('[aria-hidden="true"]')).toHaveLength(0);
  });

  it("renders a divider after every topic item, including the last", () => {
    render(
      <ExpandedMenuSlot
        slot={{
          type: "topicsList",
          title: "Topics",
          links: [
            { label: "The Latest", href: "/latest" },
            { label: "Elections", href: "/elections" },
            { label: "Economy", href: "/economy" },
          ],
        }}
      />,
    );

    const list = screen.getByRole("list");
    expect(list.querySelectorAll('[aria-hidden="true"]')).toHaveLength(3);
  });

  it("renders large links with image links when an image is set", () => {
    render(
      <ExpandedMenuSlot
        slot={{
          type: "largeLinksList",
          title: "Features",
          links: [
            {
              label: "The Corner",
              href: "/corner",
              image: {
                asset: {
                  _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
                  _type: "reference",
                },
              },
              imageAlt: "The Corner",
            },
          ],
        }}
      />,
    );

    expect(
      screen.getByRole("link", { name: "The Corner" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "The Corner" })).toBeInTheDocument();
    expect(document.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2);
  });

  it("renders large links without images as heading-style text links", () => {
    render(
      <ExpandedMenuSlot
        slot={{
          type: "largeLinksList",
          title: "Features",
          links: [{ label: "Podcast & Videos", href: "/podcasts-videos" }],
        }}
      />,
    );

    expect(screen.getByRole("link", { name: "Podcast & Videos" })).toHaveClass(
      "heading-xs-regular",
      "text-text-navigation-base-default",
      "border-b",
      "hover:border-border-navigation-hover",
    );
  });
});
