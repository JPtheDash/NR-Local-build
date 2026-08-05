import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { FeaturedHeroCard } from "@/components/FeaturedHeroCard/FeaturedHeroCard";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { singleBlockPortableText } from "@/lib/test/portable-text";

const authors: BylineAuthor[] = [
  {
    _id: "author-1",
    name: "Jane Doe",
    href: "/author/jane-doe",
  },
];

const heroImage = {
  alt: "Judiciary hero image",
  height: 800,
  src: "/test-hero.jpg",
  width: 800,
};

const defaultProps = {
  authors,
  bylineLabel: "writtenBy" as const,
  href: "/articles/featured",
  image: heroImage,
  title: "Featured Story Title",
};

describe("FeaturedHeroCard", () => {
  it("renders the default h2 title", () => {
    render(<FeaturedHeroCard {...defaultProps} />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Featured Story Title" }),
    ).toBeInTheDocument();
  });

  it("renders hero image as decorative with empty alt", () => {
    render(<FeaturedHeroCard {...defaultProps} />);
    expect(screen.getByRole("presentation")).toHaveAttribute("alt", "");
  });

  it("shows media badge for audio with duration", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        mediaDuration="1:23"
        mediaType="audio"
      />,
    );
    expect(screen.getByText("1:23")).toBeInTheDocument();
    expect(
      screen.getByLabelText("Audio, 1 minute 23 seconds"),
    ).toBeInTheDocument();
  });

  it("shows media badge for video with duration", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        mediaDuration="11:30"
        mediaType="video"
      />,
    );
    expect(screen.getByText("11:30")).toBeInTheDocument();
    expect(
      screen.getByLabelText("Video, 11 minutes 30 seconds"),
    ).toBeInTheDocument();
  });

  it("omits media badge for article", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        mediaDuration="1:23"
        mediaType="article"
      />,
    );
    expect(screen.queryByText("1:23")).not.toBeInTheDocument();
  });

  it("renders translated written by label", () => {
    render(<FeaturedHeroCard {...defaultProps} bylineLabel="writtenBy" />);
    expect(screen.getByText("Written by")).toBeInTheDocument();
  });

  it("renders translated written and narrated by label", () => {
    render(
      <FeaturedHeroCard {...defaultProps} bylineLabel="writtenAndNarratedBy" />,
    );
    expect(screen.getByText("Written & Narrated by")).toBeInTheDocument();
  });

  it("renders bylineLabel independent of mediaType", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        bylineLabel="writtenBy"
        mediaDuration="1:23"
        mediaType="audio"
      />,
    );
    expect(screen.getByText("Written by")).toBeInTheDocument();
    expect(screen.queryByText("Written & Narrated by")).not.toBeInTheDocument();
  });

  it("applies Figma lg hero image 16px border via spacing-4 token", () => {
    render(<FeaturedHeroCard {...defaultProps} />);
    const image = screen.getByRole("presentation");
    expect(image.parentElement).toHaveClass(
      "border-(length:--spacing-4)",
      "border-border-base-secondary",
    );
  });

  it("renders hero image before header when imagePosition is above", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        imagePosition="above"
        title="Above"
      />,
    );
    expect(
      screen.getByTestId("featured-hero-card").firstElementChild,
    ).toHaveClass("flex-col-reverse");
    expect(
      screen.getByRole("heading", { level: 2, name: "Above" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("presentation")).toBeInTheDocument();
  });

  it("renders header before hero when imagePosition is below", () => {
    render(<FeaturedHeroCard {...defaultProps} imagePosition="below" />);
    expect(
      screen.getByTestId("featured-hero-card").firstElementChild,
    ).not.toHaveClass("flex-col-reverse");
  });

  it("uses full-height vertical separator for lg related story", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        relatedStories={[
          {
            authors,
            href: "/articles/related",
            title: "Related headline",
          },
        ]}
      />,
    );
    const section = screen.getByLabelText("Related Stories");
    const verticalSeparator = section.querySelector(".h-full.w-px");
    expect(verticalSeparator).toBeInTheDocument();
    expect(verticalSeparator).toHaveClass("bg-border-separator-default");
  });

  it("renders author name as accessible link on main byline", () => {
    render(<FeaturedHeroCard {...defaultProps} />);
    expect(screen.getByRole("link", { name: "Jane Doe" })).toBeInTheDocument();
  });

  it("fills container width for lg", () => {
    render(<FeaturedHeroCard {...defaultProps} />);
    expect(screen.getByTestId("featured-hero-card")).toHaveClass("w-full");
  });

  it("fills container width for sm", () => {
    render(<FeaturedHeroCard {...defaultProps} size="sm" />);
    expect(screen.getByTestId("featured-hero-card")).toHaveClass("w-full");
  });

  it("renders main story link", () => {
    render(<FeaturedHeroCard {...defaultProps} />);
    const mainLink = screen.getByRole("link", {
      name: /featured story title/i,
    });
    expect(mainLink).toHaveAttribute("href", "/articles/featured");
  });

  it("renders single related story when provided", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        relatedStories={[
          {
            authors,
            href: "/articles/related",
            title: "Related headline",
          },
        ]}
      />,
    );
    expect(screen.getByText("Related Stories")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Related headline" }),
    ).toHaveAttribute("href", "/articles/related");
  });

  it("renders only first two related stories when more than two are passed", () => {
    const threeStories = [
      {
        authors,
        href: "/articles/one",
        title: "Related one",
      },
      {
        authors,
        href: "/articles/two",
        title: "Related two",
      },
      {
        authors,
        href: "/articles/three",
        title: "Related three",
      },
    ];

    render(
      <FeaturedHeroCard {...defaultProps} relatedStories={threeStories} />,
    );

    expect(
      screen.getByRole("link", { name: "Related one" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Related two" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Related three" }),
    ).not.toBeInTheDocument();
  });

  it("renders lg pair related stories with label and heading-xs titles", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        relatedStories={[
          {
            authors,
            href: "/articles/one",
            title: "Related one",
          },
          {
            authors,
            href: "/articles/two",
            title: "Related two",
          },
        ]}
      />,
    );
    const section = screen.getByLabelText("Related Stories");
    expect(section).toHaveClass("gap-4");
    expect(screen.getByText("Related Stories")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Related one" }),
    ).toHaveClass("heading-xs-regular");
    expect(
      screen.getByRole("link", { name: "Related one" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Related two" }),
    ).toBeInTheDocument();
    expect(section.querySelector(".h-px.w-full")).toBeNull();
  });

  it("renders lg pair with thumbnails using separator and heading-2xs", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        relatedStories={[
          {
            authors,
            href: "/articles/one",
            image: {
              alt: "Thumb one",
              height: 80,
              src: "/thumb-one.jpg",
              width: 80,
            },
            title: "Related one",
          },
          {
            authors,
            href: "/articles/two",
            image: {
              alt: "Thumb two",
              height: 80,
              src: "/thumb-two.jpg",
              width: 80,
            },
            title: "Related two",
          },
        ]}
      />,
    );
    const section = screen.getByLabelText("Related Stories");
    expect(section).toHaveClass("gap-6");
    expect(section.querySelector(".h-px.w-full")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Related one" }),
    ).toHaveClass("heading-2xs-regular");
    const relatedSection = screen.getByLabelText("Related Stories");
    const thumbnails = relatedSection.querySelectorAll('img[alt=""]');
    expect(thumbnails).toHaveLength(2);
  });

  it("renders sm pair related stories stacked with horizontal rules", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        relatedStories={[
          {
            authors,
            href: "/articles/one",
            title: "Related one",
          },
          {
            authors,
            href: "/articles/two",
            title: "Related two",
          },
        ]}
        size="sm"
      />,
    );
    const section = screen.getByLabelText("Related Stories");
    expect(section).toHaveClass("gap-5", "px-5");
    const rules = section.querySelectorAll(".h-px.w-full");
    expect(rules).toHaveLength(3);
  });

  it("omits related stories section when relatedStories is an empty array", () => {
    render(<FeaturedHeroCard {...defaultProps} relatedStories={[]} />);
    expect(screen.queryByLabelText("Related Stories")).not.toBeInTheDocument();
  });

  it("renders the dek as Portable Text", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        dek={singleBlockPortableText("A compelling summary of the story.")}
      />,
    );
    expect(screen.getByText("A compelling summary of the story.")).toHaveClass(
      "body-md-regular",
      "text-text-base-secondary",
    );
  });

  it("omits dek when not provided", () => {
    render(<FeaturedHeroCard {...defaultProps} />);
    expect(
      screen.queryByText(/president donald trump/i),
    ).not.toBeInTheDocument();
  });

  it("omits dek when an empty array", () => {
    render(
      <FeaturedHeroCard {...defaultProps} dek={[]} title="Empty Dek Story" />,
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Empty Dek Story" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/summary/i)).not.toBeInTheDocument();
  });

  it("supports 3:2 hero image aspect ratio without border", () => {
    render(
      <FeaturedHeroCard
        {...defaultProps}
        imageAspectRatio="3/2"
        showImageBorder={false}
      />,
    );
    const image = screen.getByRole("presentation");
    expect(image.parentElement).toHaveClass("aspect-3/2");
    expect(image.parentElement).not.toHaveClass("border-border-base-secondary");
  });

  it("has correct displayName", () => {
    expect(FeaturedHeroCard.displayName).toBe("FeaturedHeroCard");
  });
});
