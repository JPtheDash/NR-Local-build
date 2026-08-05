import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { ArticleHeroDateline } from "./ArticleHeroDateline";

const datelineProps = {
  publishedLabel: "February 25, 2026 10:10 am",
  publicationDate: "2026-02-25T10:10:00Z",
};

describe("ArticleHeroDateline", () => {
  it("renders the publication date", () => {
    render(<ArticleHeroDateline {...datelineProps} layout="fast" />);

    expect(screen.getByText("February 25, 2026 10:10 am")).toBeInTheDocument();
  });

  it("does not render the archive badge when showArchiveBadge is false", () => {
    render(<ArticleHeroDateline {...datelineProps} layout="fast" />);

    expect(
      screen.queryByTestId("article-archive-badge"),
    ).not.toBeInTheDocument();
  });

  it("renders the archive badge when showArchiveBadge is true", () => {
    render(
      <ArticleHeroDateline {...datelineProps} layout="fast" showArchiveBadge />,
    );

    expect(screen.getByTestId("article-archive-badge")).toBeInTheDocument();
  });

  it("uses the fast layout marker", () => {
    render(
      <ArticleHeroDateline {...datelineProps} layout="fast" showArchiveBadge />,
    );

    expect(screen.getByTestId("article-hero-dateline")).toHaveAttribute(
      "data-layout",
      "fast",
    );
  });

  it("uses the slow layout marker", () => {
    render(
      <ArticleHeroDateline {...datelineProps} layout="slow" showArchiveBadge />,
    );

    expect(screen.getByTestId("article-hero-dateline")).toHaveAttribute(
      "data-layout",
      "slow",
    );
  });

  it("stacks the fast archive badge above the date on mobile and inline on desktop", () => {
    render(
      <ArticleHeroDateline {...datelineProps} layout="fast" showArchiveBadge />,
    );

    const dateline = screen.getByTestId("article-hero-dateline");
    expect(dateline).toHaveClass("flex-col", "md:flex-row");
    expect(dateline).toContainElement(
      screen.getByText("February 25, 2026 10:10 am"),
    );
    expect(dateline).toContainElement(
      screen.getByTestId("article-archive-badge"),
    );
  });

  it("keeps the slow archive badge inline with the date", () => {
    render(
      <ArticleHeroDateline {...datelineProps} layout="slow" showArchiveBadge />,
    );

    const dateline = screen.getByTestId("article-hero-dateline");
    expect(dateline).toHaveClass("flex-wrap");
    expect(dateline).toContainElement(
      screen.getByText("February 25, 2026 10:10 am"),
    );
    expect(dateline).toContainElement(
      screen.getByTestId("article-archive-badge"),
    );
  });
});
