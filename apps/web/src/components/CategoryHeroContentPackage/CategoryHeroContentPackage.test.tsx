import { render, screen, within } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { CategoryHeroContentPackage } from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage";
import { CategoryHeroContentPackageDisplay } from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackageDisplay";
import {
  imageDisplayPackageArgs,
  imagePackageArgs,
  videoDisplayPackageArgs,
  videoPackageArgs,
} from "@/components/CategoryHeroContentPackage/CategoryHeroContentPackage.mocks";

describe("CategoryHeroContentPackage", () => {
  it("names the landmark from the hero heading", async () => {
    render(await CategoryHeroContentPackage(imagePackageArgs));

    expect(
      screen.getByRole("region", { name: imagePackageArgs.hero.title }),
    ).toBeInTheDocument();
  });

  it("translates the byline intro from the story's translation key", async () => {
    render(await CategoryHeroContentPackage(imagePackageArgs));

    expect(screen.getByText("Written & Narrated by")).toBeInTheDocument();
  });

  it("builds a spoken accessible label for the video duration badge", async () => {
    render(await CategoryHeroContentPackage(videoPackageArgs));

    expect(
      screen.getAllByLabelText("Video, 11 minutes 30 seconds").length,
    ).toBeGreaterThan(0);
  });
});

describe("CategoryHeroContentPackageDisplay", () => {
  it("renders the hero title as a level 2 heading", () => {
    render(<CategoryHeroContentPackageDisplay {...imageDisplayPackageArgs} />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: imageDisplayPackageArgs.hero.title,
      }),
    ).toBeInTheDocument();
  });

  it("renders the secondary title as a level 3 heading", () => {
    render(<CategoryHeroContentPackageDisplay {...imageDisplayPackageArgs} />);

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: imageDisplayPackageArgs.secondary.title,
      }),
    ).toBeInTheDocument();
  });

  it("renders the rail title as a level 3 heading", () => {
    render(<CategoryHeroContentPackageDisplay {...imageDisplayPackageArgs} />);

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: imageDisplayPackageArgs.rail.title,
      }),
    ).toBeInTheDocument();
  });

  it("links the hero title to its story", () => {
    render(<CategoryHeroContentPackageDisplay {...imageDisplayPackageArgs} />);

    expect(
      screen.getByRole("link", { name: imageDisplayPackageArgs.hero.title }),
    ).toHaveAttribute("href", imageDisplayPackageArgs.hero.href);
  });

  it("links the secondary title to its story", () => {
    render(<CategoryHeroContentPackageDisplay {...imageDisplayPackageArgs} />);

    expect(
      screen.getByRole("link", {
        name: imageDisplayPackageArgs.secondary.title,
      }),
    ).toHaveAttribute("href", imageDisplayPackageArgs.secondary.href);
  });

  it("renders the advertisement slot", () => {
    render(<CategoryHeroContentPackageDisplay {...imageDisplayPackageArgs} />);

    expect(screen.getByTestId("ad-slot")).toBeInTheDocument();
  });

  it("omits the byline when a card has no authors", () => {
    render(
      <CategoryHeroContentPackageDisplay
        {...imageDisplayPackageArgs}
        secondary={{
          ...imageDisplayPackageArgs.secondary,
          authors: undefined,
        }}
      />,
    );

    const secondaryCard = screen.getByTestId("category-hero-story-card");

    expect(within(secondaryCard).queryByText("by")).toBeNull();
  });

  it("omits the byline on a video rail card even when authors are supplied", () => {
    render(
      <CategoryHeroContentPackageDisplay
        {...videoDisplayPackageArgs}
        rail={{
          ...videoDisplayPackageArgs.rail,
          authors: [
            { _id: "author-lowry", name: "Rich Lowry", href: "/author/lowry" },
          ],
        }}
      />,
    );

    const railCard = screen.getByTestId("category-hero-rail-card");

    expect(within(railCard).queryByText("Rich Lowry")).toBeNull();
  });

  it("renders the byline on an image rail card", () => {
    render(<CategoryHeroContentPackageDisplay {...imageDisplayPackageArgs} />);

    const railCard = screen.getByTestId("category-hero-rail-card");

    expect(within(railCard).getByText("Rich Lowry")).toBeInTheDocument();
  });

  it("omits the media frame when a card has no media", () => {
    render(
      <CategoryHeroContentPackageDisplay
        hero={{ ...imageDisplayPackageArgs.hero, media: undefined }}
        rail={{ ...imageDisplayPackageArgs.rail, media: undefined }}
        secondary={{ ...imageDisplayPackageArgs.secondary, media: undefined }}
      />,
    );

    expect(screen.queryByTestId("category-hero-media-frame")).toBeNull();
  });

  it("labels the video duration badge with the supplied spoken label", () => {
    render(<CategoryHeroContentPackageDisplay {...videoDisplayPackageArgs} />);

    expect(
      screen.getAllByLabelText("Video, 11 minutes 30 seconds").length,
    ).toBeGreaterThan(0);
  });

  it("omits the duration badge when a video card has no duration", () => {
    render(
      <CategoryHeroContentPackageDisplay
        hero={{ ...videoDisplayPackageArgs.hero, duration: undefined }}
        rail={{ ...videoDisplayPackageArgs.rail, duration: undefined }}
        secondary={{
          ...videoDisplayPackageArgs.secondary,
          duration: undefined,
        }}
      />,
    );

    expect(screen.queryByLabelText(/^Video,/)).toBeNull();
  });

  it("renders the rail eyebrow for a video card", () => {
    render(<CategoryHeroContentPackageDisplay {...videoDisplayPackageArgs} />);

    expect(screen.getByText("Episode 862")).toBeInTheDocument();
  });

  it("omits the rail eyebrow when it is not supplied", () => {
    render(
      <CategoryHeroContentPackageDisplay
        {...videoDisplayPackageArgs}
        rail={{ ...videoDisplayPackageArgs.rail, eyebrow: undefined }}
      />,
    );

    expect(screen.queryByText("Episode 862")).toBeNull();
  });

  it("renders contributor avatars with meaningful alt text", () => {
    render(<CategoryHeroContentPackageDisplay {...videoDisplayPackageArgs} />);

    expect(screen.getByAltText("Andrew Stuttaford")).toBeInTheDocument();
  });

  it("omits contributor avatars when none are supplied", () => {
    render(
      <CategoryHeroContentPackageDisplay
        {...videoDisplayPackageArgs}
        rail={{ ...videoDisplayPackageArgs.rail, contributors: undefined }}
      />,
    );

    expect(screen.queryByAltText("Rich Lowry")).toBeNull();
  });

  it("renders a spacer row above and below by default", () => {
    render(<CategoryHeroContentPackageDisplay {...imageDisplayPackageArgs} />);

    expect(screen.getAllByTestId("category-hero-spacer")).toHaveLength(4);
  });

  it("omits the top spacer row when topSpacing is false", () => {
    render(
      <CategoryHeroContentPackageDisplay
        {...imageDisplayPackageArgs}
        topSpacing={false}
      />,
    );

    expect(screen.getAllByTestId("category-hero-spacer")).toHaveLength(2);
  });

  it("removes every spacer and all residual padding when both spacing props are false", () => {
    render(
      <CategoryHeroContentPackageDisplay
        {...imageDisplayPackageArgs}
        bottomSpacing={false}
        topSpacing={false}
      />,
    );

    const section = screen.getByTestId("category-hero-content-package");

    expect(screen.queryAllByTestId("category-hero-spacer")).toHaveLength(0);
    // Padding on the root would survive both props being false at small breakpoints.
    expect(section.className).not.toMatch(/(^|\s)-?p[btxy]?-/);
  });

  it("hides the separators from assistive technology", () => {
    render(<CategoryHeroContentPackageDisplay {...imageDisplayPackageArgs} />);

    expect(screen.queryAllByRole("separator")).toHaveLength(0);
  });
});
