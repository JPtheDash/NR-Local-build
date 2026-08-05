import { render, screen, within } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { TopicContentPackage } from "@/components/TopicContentPackage/TopicContentPackage";
import {
  createSideArticles,
  mockCardTitle,
  mockFeatured,
  mockMediaCard,
  mockNewsletter,
  mockQuoteCard,
  mockRelatedStories,
} from "./TopicContentPackage.mocks";

const layoutRegionCount = 2;

const defaultProps = {
  label: "war with iran",
  featured: mockFeatured,
  mediaCard: mockMediaCard,
  newsletter: mockNewsletter,
  quoteCard: mockQuoteCard,
  relatedStories: mockRelatedStories,
  topSpacing: false,
};

const quoteLedProps = {
  label: "scotus",
  mediaCard: mockMediaCard,
  newsletter: mockNewsletter,
  quoteCard: mockQuoteCard,
  sideArticles: createSideArticles(3, "scotus"),
  topSpacing: false,
  variant: "quote-led" as const,
};

describe("TopicContentPackage", () => {
  it("renders the section label as a heading on mobile and desktop", () => {
    render(<TopicContentPackage {...defaultProps} />);
    expect(
      screen.getAllByRole("heading", { level: 2, name: "war with iran" }),
    ).toHaveLength(layoutRegionCount);
  });

  it("uses a smaller section header size on mobile than on desktop", () => {
    render(<TopicContentPackage {...defaultProps} />);
    const mobileHeading = within(
      screen.getByTestId("topic-package-section-header-mobile"),
    ).getByRole("heading", { level: 2, name: "war with iran" });
    const desktopHeading = within(
      screen.getByTestId("topic-package-section-header-desktop"),
    ).getByRole("heading", { level: 2, name: "war with iran" });
    expect(mobileHeading).toHaveClass("label-sm-all-caps-regular");
    expect(desktopHeading).toHaveClass("label-md-all-caps-regular");
  });

  it("links the section to the mobile heading with aria-labelledby", () => {
    render(
      <TopicContentPackage {...defaultProps} data-testid="topic-package" />,
    );
    const section = screen.getByTestId("topic-package");
    const heading = within(
      screen.getByTestId("topic-package-section-header-mobile"),
    ).getByRole("heading", { level: 2, name: "war with iran" });
    expect(section).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("renders as a section element", () => {
    render(
      <TopicContentPackage {...defaultProps} data-testid="topic-package" />,
    );
    expect(screen.getByTestId("topic-package").tagName).toBe("SECTION");
  });

  it("renders the featured article title in both layout regions", () => {
    render(<TopicContentPackage {...defaultProps} />);
    expect(screen.getAllByText(mockFeatured.title)).toHaveLength(
      layoutRegionCount,
    );
  });

  it("renders the video title in both layout regions", () => {
    render(<TopicContentPackage {...defaultProps} />);
    expect(
      screen.getAllByText("With the War in Iran, the Press Is Not the Story"),
    ).toHaveLength(layoutRegionCount);
  });

  it("renders the quote text in both layout regions", () => {
    render(<TopicContentPackage {...defaultProps} />);
    expect(screen.getAllByText(mockQuoteCard.quote)).toHaveLength(
      layoutRegionCount,
    );
  });

  it("renders the quote card article byline intro", () => {
    render(<TopicContentPackage {...defaultProps} />);
    expect(screen.getAllByText("by", { exact: true }).length).toBeGreaterThan(
      0,
    );
  });

  it("renders featured hero bylines with italic intro", () => {
    render(
      <TopicContentPackage {...defaultProps} data-testid="topic-package" />,
    );
    const mobileHero = within(
      screen.getByTestId("topic-package-mobile"),
    ).getByTestId("featured-hero-card");
    const desktopHero = within(
      screen.getByTestId("topic-package-desktop"),
    ).getByTestId("featured-hero-card");
    expect(
      within(within(mobileHero).getByRole("banner")).getByText(
        "Written & Narrated by",
        { exact: true },
      ),
    ).toBeInTheDocument();
    expect(
      within(within(desktopHero).getByRole("banner")).getByText("by", {
        exact: true,
      }),
    ).toBeInTheDocument();
  });

  it("renders the featured media badge on mobile only", () => {
    render(
      <TopicContentPackage {...defaultProps} data-testid="topic-package" />,
    );
    const mobileRegion = screen.getByTestId("topic-package-mobile");
    const desktopRegion = screen.getByTestId("topic-package-desktop");
    expect(within(mobileRegion).getByText("1:23")).toBeInTheDocument();
    expect(within(desktopRegion).queryByText("1:23")).not.toBeInTheDocument();
  });

  it("omits the featured image border to match Figma", () => {
    render(<TopicContentPackage {...defaultProps} />);
    const featuredCards = screen.getAllByTestId("featured-hero-card");
    featuredCards.forEach((card) => {
      const heroImage = within(card)
        .getAllByRole("presentation")
        .find((image) => image.parentElement?.className.includes("aspect-"));
      expect(heroImage?.parentElement).not.toHaveClass(
        "border-border-base-secondary",
      );
    });
  });

  it("renders mobile and desktop layout regions", () => {
    render(
      <TopicContentPackage {...defaultProps} data-testid="topic-package" />,
    );
    expect(screen.getByTestId("topic-package-mobile")).toBeInTheDocument();
    expect(screen.getByTestId("topic-package-desktop")).toBeInTheDocument();
  });

  it("uses the configured heading level for the section label", () => {
    render(<TopicContentPackage {...defaultProps} headingAs="h3" />);
    expect(
      screen.getAllByRole("heading", { level: 3, name: "war with iran" }),
    ).toHaveLength(layoutRegionCount);
  });

  it("renders optional secondary text in the section header", () => {
    render(
      <TopicContentPackage
        {...defaultProps}
        secondaryText="Decisions shaping America this week"
      />,
    );
    expect(
      screen.getAllByText("Decisions shaping America this week"),
    ).toHaveLength(layoutRegionCount);
  });

  it("renders newsletter card in both layout regions", () => {
    render(<TopicContentPackage {...defaultProps} />);
    expect(screen.getAllByTestId("newsletter-card")).toHaveLength(
      layoutRegionCount * 2,
    );
    expect(
      screen.getAllByRole("heading", { name: mockNewsletter.title }),
    ).toHaveLength(layoutRegionCount * 2);
  });

  it("omits top spacers when topSpacing is false", () => {
    render(
      <TopicContentPackage {...defaultProps} data-testid="topic-package" />,
    );
    expect(
      screen.queryByTestId("topic-package-top-spacer-mobile"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("topic-package-top-spacer-desktop"),
    ).not.toBeInTheDocument();
  });

  it("renders top spacers when topSpacing is true", () => {
    render(
      <TopicContentPackage
        {...defaultProps}
        data-testid="topic-package"
        topSpacing
      />,
    );
    expect(
      screen.getByTestId("topic-package-top-spacer-mobile"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("topic-package-top-spacer-desktop"),
    ).toBeInTheDocument();
  });

  it("renders mobile related stories as a semantic list", () => {
    render(<TopicContentPackage {...defaultProps} />);
    const mobileRegion = screen.getByTestId("topic-package-mobile");
    expect(within(mobileRegion).getByRole("list")).toBeInTheDocument();
  });

  it("omits mobile related stories when none are provided", () => {
    render(<TopicContentPackage {...defaultProps} relatedStories={[]} />);
    const mobileRegion = screen.getByTestId("topic-package-mobile");
    expect(within(mobileRegion).queryByRole("list")).not.toBeInTheDocument();
  });

  it("has the correct displayName", () => {
    expect(TopicContentPackage.displayName).toBe("TopicContentPackage");
  });

  describe("quote-led variant", () => {
    it("renders the section label", () => {
      render(<TopicContentPackage {...quoteLedProps} />);
      expect(
        screen.getAllByRole("heading", { level: 2, name: "scotus" }),
      ).toHaveLength(layoutRegionCount);
    });

    it("renders the quote text in both layout regions", () => {
      render(<TopicContentPackage {...quoteLedProps} />);
      expect(screen.getAllByText(mockQuoteCard.quote)).toHaveLength(
        layoutRegionCount,
      );
    });

    it("renders at most 2 side article titles per the fixed content model", () => {
      render(<TopicContentPackage {...quoteLedProps} />);
      const mobileList = within(
        screen.getByTestId("topic-package-mobile"),
      ).getByRole("list");
      const desktopList = within(
        screen.getByTestId("topic-package-desktop"),
      ).getByRole("list");
      expect(within(mobileList).getAllByText(mockCardTitle)).toHaveLength(2);
      expect(within(desktopList).getAllByText(mockCardTitle)).toHaveLength(2);
    });

    it("renders side articles as semantic lists in both layout regions", () => {
      render(<TopicContentPackage {...quoteLedProps} />);
      const mobileRegion = screen.getByTestId("topic-package-mobile");
      const desktopRegion = screen.getByTestId("topic-package-desktop");
      expect(within(mobileRegion).getByRole("list")).toBeInTheDocument();
      expect(within(desktopRegion).getByRole("list")).toBeInTheDocument();
    });

    it("omits side article lists when none are provided", () => {
      render(<TopicContentPackage {...quoteLedProps} sideArticles={[]} />);
      const mobileRegion = screen.getByTestId("topic-package-mobile");
      const desktopRegion = screen.getByTestId("topic-package-desktop");
      expect(within(mobileRegion).queryByRole("list")).not.toBeInTheDocument();
      expect(within(desktopRegion).queryByRole("list")).not.toBeInTheDocument();
    });

    it("renders mobile and desktop layout regions", () => {
      render(
        <TopicContentPackage {...quoteLedProps} data-testid="topic-package" />,
      );
      expect(screen.getByTestId("topic-package-mobile")).toBeInTheDocument();
      expect(screen.getByTestId("topic-package-desktop")).toBeInTheDocument();
    });
  });
});
