import { describe, expect, it } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { GlobalNavigationFeaturedColumn } from "@/components/GlobalNavigation/GlobalNavigationFeaturedColumn";
import { sampleMagazinePromo } from "@/components/GlobalNavigation/GlobalNavigation.mocks";

describe("GlobalNavigationFeaturedColumn", () => {
  it("renders Featured heading, articles, and magazine row", () => {
    render(
      <GlobalNavigationFeaturedColumn
        articles={[
          {
            title: "Card Title Lorem Ipsum Dolor Sit Amet",
            href: "/corner/card-one",
            byline: "First Last Name",
            imageUrl: "/avatar.jpg",
            imageAlt: "Article thumbnail",
          },
        ]}
        layout="desktop"
        magazinePromo={sampleMagazinePromo}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Featured" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "Card Title Lorem Ipsum Dolor Sit Amet",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("June 2026 Issue")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Read Now" })).toHaveAttribute(
      "href",
      sampleMagazinePromo.href,
    );
  });

  it("renders a CMS image in the featured column", () => {
    render(
      <GlobalNavigationFeaturedColumn
        articles={[
          {
            title: "Featured article",
            href: "/article/featured",
          },
        ]}
        columnImage={{
          asset: {
            _ref: "image-Tb9Ew8CXIwaY6R1kjMvI0uRR-2000x3000-jpg",
            _type: "reference",
          },
        }}
        columnImageAlt="Capital Matters"
        layout="desktop"
      />,
    );

    expect(
      screen.getByRole("img", { name: "Capital Matters" }),
    ).toBeInTheDocument();
  });
});
