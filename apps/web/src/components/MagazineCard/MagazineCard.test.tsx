import { createRef } from "react";
import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { MagazineCard } from "@/components/MagazineCard/MagazineCard";

const coverImage = {
  alt: "Magazine cover",
  src: "/test-avatar.jpg",
} as const;

const sampleAuthors = [
  {
    _id: "1",
    name: "First Last Name",
    href: "/author/first-last-name",
  },
] as const;

describe("MagazineCard", () => {
  it("renders title as a heading with large typography by default", () => {
    render(
      <MagazineCard image={coverImage} title="From the Earth to the Moon" />,
    );
    const heading = screen.getByRole("heading", {
      level: 3,
      name: "From the Earth to the Moon",
    });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveClass("heading-md-regular");
  });

  it("uses compact heading typography for medium and small sizes", () => {
    const { rerender } = render(
      <MagazineCard image={coverImage} size="md" title="Medium title" />,
    );
    expect(screen.getByRole("heading", { name: "Medium title" })).toHaveClass(
      "heading-sm-regular",
    );

    rerender(<MagazineCard image={coverImage} size="sm" title="Small title" />);
    expect(screen.getByRole("heading", { name: "Small title" })).toHaveClass(
      "heading-sm-regular",
    );
  });

  it("renders byline copy when authors are provided", () => {
    render(
      <MagazineCard
        authors={[...sampleAuthors]}
        image={coverImage}
        title="Story title"
      />,
    );
    expect(screen.getByText("by", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("First Last Name")).toBeInTheDocument();
  });

  it("omits byline when authors are absent", () => {
    render(<MagazineCard image={coverImage} title="Story title" />);
    expect(screen.queryByText("by", { exact: true })).not.toBeInTheDocument();
  });

  it("omits byline when authors is an empty array", () => {
    render(
      <MagazineCard authors={[]} image={coverImage} title="Story title" />,
    );
    expect(screen.queryByText("by", { exact: true })).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("magazine-card-byline"),
    ).not.toBeInTheDocument();
  });

  it("reserves a minimum-height byline region when reserveBylineSpace is set and authors are absent", () => {
    render(
      <MagazineCard
        authors={[]}
        image={coverImage}
        reserveBylineSpace
        title="Story title"
      />,
    );
    const region = screen.getByTestId("magazine-card-byline");
    expect(region).toHaveClass("min-h-8");
    expect(screen.queryByText("by", { exact: true })).not.toBeInTheDocument();
  });

  it("applies the minimum byline height without clipping when reserveBylineSpace is set and authors are present", () => {
    render(
      <MagazineCard
        authors={[...sampleAuthors]}
        image={coverImage}
        reserveBylineSpace
        title="Story title"
      />,
    );
    const region = screen.getByTestId("magazine-card-byline");
    expect(region).toHaveClass("min-h-8");
    expect(region).not.toHaveClass("overflow-hidden");
    expect(screen.getByText("First Last Name")).toBeInTheDocument();
  });

  it("keeps the byline region content-sized when reserveBylineSpace is not set", () => {
    render(
      <MagazineCard
        authors={[...sampleAuthors]}
        image={coverImage}
        title="Story title"
      />,
    );
    expect(screen.getByTestId("magazine-card-byline")).not.toHaveClass(
      "min-h-8",
    );
  });

  it("lays out sections as shared grid rows when subgridRows is set", () => {
    render(
      <MagazineCard
        authors={[...sampleAuthors]}
        image={coverImage}
        link={{ href: "/" }}
        subgridRows
        title="Story title"
      />,
    );
    const root = screen.getByTestId("magazine-card-root");
    expect(root).toHaveClass("grid");
    expect(root).toHaveClass("grid-rows-subgrid");
    expect(root).toHaveClass("row-span-3");
    expect(screen.getByTestId("magazine-card-cover")).toHaveClass(
      "row-start-2",
    );
    expect(screen.getByRole("heading", { name: "Story title" })).toHaveClass(
      "row-start-3",
    );
  });

  it("pins the cover and title rows when subgridRows is set and authors are absent", () => {
    render(
      <MagazineCard
        authors={[]}
        image={coverImage}
        subgridRows
        title="Story title"
      />,
    );
    expect(
      screen.queryByTestId("magazine-card-byline"),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("magazine-card-cover")).toHaveClass(
      "row-start-2",
    );
    expect(screen.getByRole("heading", { name: "Story title" })).toHaveClass(
      "row-start-3",
    );
  });

  it("applies secondary background classes by default", () => {
    render(<MagazineCard image={coverImage} title="Story title" />);
    expect(screen.getByTestId("magazine-card-root")).toHaveClass(
      "bg-bg-card-magazine-secondary",
    );
  });

  it("applies primary background classes when background is primary", () => {
    render(
      <MagazineCard
        background="primary"
        image={coverImage}
        title="Story title"
      />,
    );
    expect(screen.getByTestId("magazine-card-root")).toHaveClass(
      "bg-bg-card-magazine-primary",
    );
  });

  it("applies size-specific shell layout tokens", () => {
    const { rerender } = render(
      <MagazineCard image={coverImage} title="Story title" />,
    );
    expect(screen.getByTestId("magazine-card-root")).toHaveClass("gap-10");

    rerender(<MagazineCard image={coverImage} size="md" title="Story title" />);
    expect(screen.getByTestId("magazine-card-root")).toHaveClass("gap-8");

    rerender(<MagazineCard image={coverImage} size="sm" title="Story title" />);
    expect(screen.getByTestId("magazine-card-root")).toHaveClass("p-6");
  });

  it("applies square cover dimensions for large secondary cards", () => {
    render(<MagazineCard image={coverImage} title="Story title" />);
    expect(screen.getByTestId("magazine-card-cover")).toHaveClass("size-60");
  });

  it("applies portrait cover dimensions for large primary cards", () => {
    render(
      <MagazineCard
        background="primary"
        image={coverImage}
        title="Story title"
      />,
    );
    expect(screen.getByTestId("magazine-card-cover")).toHaveClass("h-60");
    expect(screen.getByTestId("magazine-card-cover")).not.toHaveClass(
      "size-60",
    );
  });

  it("applies portrait cover dimensions for medium primary cards", () => {
    render(
      <MagazineCard
        background="primary"
        image={coverImage}
        size="md"
        title="Story title"
      />,
    );
    expect(screen.getByTestId("magazine-card-cover")).toHaveClass("aspect-3/4");
    expect(screen.getByTestId("magazine-card-cover")).not.toHaveClass(
      "size-[calc(var(--spacing-9)*5)]",
    );
  });

  it("links the title to the article when link is provided", () => {
    render(
      <MagazineCard
        authors={[...sampleAuthors]}
        image={coverImage}
        link={{ href: "/magazine/issue-1" }}
        title="Story title"
      />,
    );
    const titleLink = screen.getByRole("link", { name: "Story title" });
    expect(titleLink).toHaveAttribute("href", "/magazine/issue-1");
    expect(titleLink).toHaveClass("group-hover/card-link:underline");
    expect(
      screen.getByRole("link", { name: "First Last Name" }),
    ).toHaveAttribute("href", "/author/first-last-name");
  });

  it("renders linked author names when the card is not a link", () => {
    render(
      <MagazineCard
        authors={[...sampleAuthors]}
        image={coverImage}
        title="Story title"
      />,
    );
    const authorLink = screen.getByRole("link", { name: "First Last Name" });
    expect(authorLink).toHaveAttribute("href", "/author/first-last-name");
  });

  it("merges className onto the root", () => {
    render(
      <MagazineCard
        className="max-w-sm"
        image={coverImage}
        title="Story title"
      />,
    );
    expect(screen.getByTestId("magazine-card-root")).toHaveClass("max-w-sm");
  });

  it("renders a portrait cover that is compact on mobile and full width on desktop for the image-only background variant", () => {
    render(
      <MagazineCard
        background="image-only"
        image={coverImage}
        title="Story title"
      />,
    );
    expect(screen.getByTestId("magazine-card-cover")).toHaveClass(
      "aspect-3/4",
      "w-20",
      "lg:w-full",
    );
  });

  it("renders eyebrow text in the image-only background variant", () => {
    render(
      <MagazineCard
        background="image-only"
        eyebrow="Latest Issue"
        image={coverImage}
        title="Story title"
      />,
    );
    expect(screen.getByText("Latest Issue")).toBeInTheDocument();
    expect(screen.getByText("Latest Issue")).toHaveClass("eyebrow-sm-medium");
  });

  it("omits eyebrow when the eyebrow prop is absent", () => {
    render(
      <MagazineCard
        background="image-only"
        image={coverImage}
        title="Story title"
      />,
    );
    expect(screen.queryByText("Latest Issue")).not.toBeInTheDocument();
  });

  it("renders the cta button in the image-only background variant", () => {
    render(
      <MagazineCard
        background="image-only"
        cta={{ label: "Explore the Archive", link: { href: "/archive" } }}
        image={coverImage}
        title="Story title"
      />,
    );
    const ctaLink = screen.getByRole("link", { name: "Explore the Archive" });
    expect(ctaLink).toBeInTheDocument();
    expect(ctaLink).toHaveAttribute("href", "/archive");
    expect(ctaLink).toHaveClass("w-fit", "body-sm-regular-italic");
    expect(ctaLink).not.toHaveClass("w-full");
  });

  it("renders a hug-content primary cta button for medium and large image-only cards", () => {
    const { rerender } = render(
      <MagazineCard
        background="image-only"
        cta={{ label: "Explore the Archive", link: { href: "/archive" } }}
        image={coverImage}
        size="lg"
        title="Story title"
      />,
    );
    const largeCtaLink = screen.getByRole("link", {
      name: "Explore the Archive",
    });
    expect(largeCtaLink).toHaveClass("body-sm-regular-italic", "w-fit");
    expect(largeCtaLink).not.toHaveClass("w-full");

    rerender(
      <MagazineCard
        background="image-only"
        cta={{ label: "Explore the Archive", link: { href: "/archive" } }}
        image={coverImage}
        size="md"
        title="Story title"
      />,
    );
    const mediumCtaLink = screen.getByRole("link", {
      name: "Explore the Archive",
    });
    expect(mediumCtaLink).toHaveClass("body-sm-regular-italic", "w-fit");
    expect(mediumCtaLink).not.toHaveClass("w-full");
  });

  it("renders a full-width large-size primary cta button for small image-only cards", () => {
    render(
      <MagazineCard
        background="image-only"
        cta={{ label: "Explore the Archive", link: { href: "/archive" } }}
        image={coverImage}
        size="sm"
        title="Story title"
      />,
    );
    expect(
      screen.getByRole("link", { name: "Explore the Archive" }),
    ).toHaveClass("body-md-regular-italic", "w-full");
  });

  it("applies a horizontal mobile and vertical desktop shell layout for the image-only background variant", () => {
    render(
      <MagazineCard
        background="image-only"
        image={coverImage}
        title="Story title"
      />,
    );
    expect(screen.getByTestId("magazine-card-root")).toHaveClass(
      "flex-row",
      "items-stretch",
      "lg:flex-col",
      "lg:items-start",
    );
    expect(screen.getByTestId("magazine-card-root")).not.toHaveClass(
      "bg-bg-card-magazine-primary",
      "bg-bg-card-magazine-secondary",
    );
  });

  it("applies tokenized shell gaps for image-only cards", () => {
    const { rerender } = render(
      <MagazineCard
        background="image-only"
        image={coverImage}
        size="lg"
        title="Story title"
      />,
    );
    expect(screen.getByTestId("magazine-card-root")).toHaveClass(
      "gap-4",
      "lg:gap-5",
    );

    rerender(
      <MagazineCard
        background="image-only"
        image={coverImage}
        size="md"
        title="Story title"
      />,
    );
    expect(screen.getByTestId("magazine-card-root")).toHaveClass(
      "gap-4",
      "lg:gap-5",
    );

    rerender(
      <MagazineCard
        background="image-only"
        image={coverImage}
        size="sm"
        title="Story title"
      />,
    );
    expect(screen.getByTestId("magazine-card-root")).toHaveClass(
      "gap-4",
      "lg:gap-5",
    );
  });

  it("links the image-only title without the card-wide overlay pseudo-element", () => {
    render(
      <MagazineCard
        background="image-only"
        image={coverImage}
        link={{ href: "/magazine/april-2026" }}
        title="April 2026"
      />,
    );
    const titleLink = screen.getByRole("link", { name: "April 2026" });
    expect(titleLink).toHaveAttribute("href", "/magazine/april-2026");
    expect(titleLink.className).not.toMatch(/after:inset-0/);
    expect(titleLink).not.toHaveClass("group-hover/card-link:underline");
    expect(titleLink).toHaveClass("heading-md-regular", "hover:underline");
  });

  it("renders separate title and cta links in the image-only background variant", () => {
    render(
      <MagazineCard
        background="image-only"
        cta={{ label: "Explore the Archive", link: { href: "/archive" } }}
        image={coverImage}
        link={{ href: "/magazine/april-2026" }}
        title="April 2026"
      />,
    );
    expect(screen.getByRole("link", { name: "April 2026" })).toHaveAttribute(
      "href",
      "/magazine/april-2026",
    );
    expect(
      screen.getByRole("link", { name: "Explore the Archive" }),
    ).toHaveAttribute("href", "/archive");
  });

  it("has correct displayName", () => {
    expect(MagazineCard.displayName).toBe("MagazineCard");
  });

  it("forwards ref to the root element", () => {
    const ref = createRef<HTMLElement>();
    render(<MagazineCard image={coverImage} ref={ref} title="Story title" />);
    expect(ref.current?.tagName).toBe("ARTICLE");
  });
});
