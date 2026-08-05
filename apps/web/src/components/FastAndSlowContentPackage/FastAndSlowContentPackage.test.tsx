import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { FastAndSlowContentPackage } from "@/components/FastAndSlowContentPackage/FastAndSlowContentPackage";
import type { FastAndSlowContentPackageProps } from "@/components/FastAndSlowContentPackage/FastAndSlowContentPackage";
import { resolveFastAndSlowArchiveColumn } from "@/components/FastAndSlowContentPackage/resolve-fast-and-slow-archive-column";

const articleImage = {
  alt: "Article",
  height: 700,
  src: "/article.jpg",
  width: 500,
};

const coverImage = {
  alt: "Cover",
  height: 400,
  src: "/cover.jpg",
  width: 300,
};

const landscapeImage = {
  alt: "Landscape",
  height: 360,
  src: "/landscape.jpg",
  width: 640,
};

const mockAuthors = [
  {
    _id: "author-1",
    href: "/author/jane-doe",
    name: "Jane Doe",
  },
] as const;

const magazineArticle = (
  title: string,
  href: string,
  image = articleImage,
) => ({
  title,
  href,
  authors: [...mockAuthors],
  image,
});

const magazineIssue = (issueDate: string, href: string) => ({
  coverImage,
  issueDate,
  href,
  isLatestIssue: true,
  showViewIssueButton: true,
});

const defaultProps: FastAndSlowContentPackageProps = {
  magazineIssues: [magazineIssue("April 2026", "/magazine/april-2026")],
  magazineArticles: [
    magazineArticle("Archive feature story", "/articles/archive-feature"),
  ],
  cornerArticles: [
    magazineArticle("Corner one", "/articles/corner-one", landscapeImage),
    magazineArticle("Corner two", "/articles/corner-two", landscapeImage),
    magazineArticle("Corner three", "/articles/corner-three", landscapeImage),
  ],
  recommendedArticles: [
    magazineArticle("Recommended one", "/articles/rec-one"),
    magazineArticle("Recommended two", "/articles/rec-two"),
    magazineArticle("Recommended three", "/articles/rec-three"),
  ],
};

describe("resolveFastAndSlowArchiveColumn", () => {
  it("resolves one issue and one article", () => {
    const column = resolveFastAndSlowArchiveColumn({
      magazineIssues: [magazineIssue("April 2026", "/magazine/latest")],
      magazineArticles: [magazineArticle("Story", "/articles/one")],
    });
    expect(column.layout).toBe("issueAndArticle");
  });

  it("resolves two issues", () => {
    const column = resolveFastAndSlowArchiveColumn({
      magazineIssues: [
        magazineIssue("April 2026", "/magazine/april"),
        magazineIssue("March 2026", "/magazine/march"),
      ],
      magazineArticles: [],
    });
    expect(column.layout).toBe("twoIssues");
  });

  it("resolves two articles", () => {
    const column = resolveFastAndSlowArchiveColumn({
      magazineIssues: [],
      magazineArticles: [
        magazineArticle("One", "/articles/one"),
        magazineArticle("Two", "/articles/two"),
      ],
    });
    expect(column.layout).toBe("twoArticles");
  });

  it("throws for invalid archive column counts", () => {
    expect(() =>
      resolveFastAndSlowArchiveColumn({
        magazineIssues: [magazineIssue("April 2026", "/magazine/april")],
        magazineArticles: [],
      }),
    ).toThrow();
  });
});

describe("FastAndSlowContentPackage", () => {
  it("renders package landmark with archive, corner, and recommended regions", () => {
    render(<FastAndSlowContentPackage {...defaultProps} />);

    expect(screen.getByTestId("fast-and-slow-content-package")).toHaveAttribute(
      "aria-label",
      "Fast and slow content package",
    );
    expect(
      screen.getByTestId("fast-and-slow-archive-section"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("fast-and-slow-corner-section"),
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("fast-and-slow-recommended-section"),
    ).toBeInTheDocument();
  });

  it("renders archive section heading and latest issue eyebrow", () => {
    render(<FastAndSlowContentPackage {...defaultProps} />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "70 Year Magazine Archive",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Latest Issue")).toBeInTheDocument();
    expect(screen.getByText("April 2026")).toBeInTheDocument();
  });

  it("renders view issue CTA when showViewIssueButton is true", () => {
    render(<FastAndSlowContentPackage {...defaultProps} />);

    expect(
      screen.getByRole("link", { name: "View The Issue" }),
    ).toBeInTheDocument();
  });

  it("renders The Corner section heading and recommended section heading", () => {
    render(<FastAndSlowContentPackage {...defaultProps} />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "The Corner",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "recommended for you",
      }),
    ).toBeInTheDocument();
  });

  it("links article titles without wrapping the full card in a link", () => {
    render(<FastAndSlowContentPackage {...defaultProps} />);

    const titleLink = screen.getByRole("link", {
      name: "Archive feature story",
    });
    expect(titleLink.tagName).toBe("A");
    expect(titleLink.closest('[data-testid="card-root"]')?.tagName).toBe("DIV");
  });

  it("applies tokenized package background", () => {
    render(<FastAndSlowContentPackage {...defaultProps} />);

    expect(screen.getByTestId("fast-and-slow-content-package")).toHaveClass(
      "bg-bg-base-secondary",
    );
  });

  it("renders recommended section as a horizontally scrollable list on mobile", () => {
    render(<FastAndSlowContentPackage {...defaultProps} />);

    const scrollRegion = screen.getByTestId("fast-and-slow-recommended-scroll");
    expect(scrollRegion).toHaveClass(
      "-mx-(--grid-margin)",
      "overflow-x-auto",
      "lg:mx-0",
      "lg:overflow-visible",
    );

    const list = scrollRegion.querySelector("ul");
    expect(list).toHaveClass(
      "w-max",
      "gap-4",
      "px-(--grid-margin)",
      "lg:w-full",
      "lg:gap-6",
      "lg:px-0",
    );

    const items = scrollRegion.querySelectorAll("li");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveClass("shrink-0");
    expect(items[0]).toHaveClass("lg:w-auto", "lg:flex-1");
  });

  it("uses grid-standard for package layout", () => {
    render(<FastAndSlowContentPackage {...defaultProps} />);

    expect(
      screen
        .getByTestId("fast-and-slow-content-package")
        .querySelector(".grid-standard"),
    ).toBeInTheDocument();
  });

  it("renders top and bottom spacers on mobile layout", () => {
    render(<FastAndSlowContentPackage {...defaultProps} />);

    expect(screen.getByTestId("fast-and-slow-top-spacer")).toHaveClass(
      "h-16",
      "lg:hidden",
    );
    expect(screen.getByTestId("fast-and-slow-bottom-spacer")).toHaveClass(
      "h-16",
      "lg:hidden",
    );
  });

  it("has correct displayName", () => {
    expect(FastAndSlowContentPackage.displayName).toBe(
      "FastAndSlowContentPackage",
    );
  });
});
