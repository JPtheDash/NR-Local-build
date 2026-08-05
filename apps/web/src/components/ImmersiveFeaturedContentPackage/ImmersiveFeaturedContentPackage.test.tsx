import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { ImmersiveFeaturedContentPackage } from "@/components/ImmersiveFeaturedContentPackage/ImmersiveFeaturedContentPackage";
import type { ImmersiveFeaturedContentPackageArticle } from "@/components/ImmersiveFeaturedContentPackage/ImmersiveFeaturedContentPackage";

const mockBackgroundImage = {
  alt: "",
  src: "/background.jpg",
  sizes: "100vw",
} as const;

const mockCoverImage = {
  alt: "War of the Lawyers cover",
  src: "/cover.jpg",
  sizes: "240px",
} as const;

const mockAuthor = {
  _id: "1",
  name: "First Last Name",
  href: "/author/first-last-name",
} as const;

const mockArticle: ImmersiveFeaturedContentPackageArticle = {
  title: "War of the Lawyers",
  link: { href: "/articles/war-of-the-lawyers" },
  image: mockCoverImage,
  authors: [mockAuthor],
  background: "secondary",
};

const mockTitle = "Space Exploration";
const mockDek =
  "Lorem ipsum dolor sit amet consectetur. Porttitor sollicitudin enim justo amet.";

const defaultProps = {
  sectionLabel: "Recommended For You",
  title: mockTitle,
  dek: mockDek,
  backgroundImage: mockBackgroundImage,
  articles: [mockArticle] as const,
} as const;

describe("ImmersiveFeaturedContentPackage", () => {
  it("renders the section label text", () => {
    render(<ImmersiveFeaturedContentPackage {...defaultProps} />);

    expect(screen.getByText("Recommended For You")).toBeInTheDocument();
  });

  it("renders the title as an h2", () => {
    render(<ImmersiveFeaturedContentPackage {...defaultProps} />);

    expect(
      screen.getByRole("heading", { level: 2, name: mockTitle }),
    ).toBeInTheDocument();
  });

  it("links the section to the title with aria-labelledby", () => {
    render(<ImmersiveFeaturedContentPackage {...defaultProps} />);

    const section = screen.getByTestId("immersive-featured-content-package");
    const heading = screen.getByRole("heading", {
      level: 2,
      name: mockTitle,
    });

    expect(section).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("renders the dek when provided", () => {
    render(<ImmersiveFeaturedContentPackage {...defaultProps} />);

    expect(screen.getByText(mockDek)).toBeInTheDocument();
  });

  it("omits the dek when not provided", () => {
    render(
      <ImmersiveFeaturedContentPackage {...defaultProps} dek={undefined} />,
    );

    expect(screen.queryByText(mockDek)).not.toBeInTheDocument();
  });

  it("renders the background image with aria-hidden", () => {
    render(<ImmersiveFeaturedContentPackage {...defaultProps} />);

    const bgWrapper = screen
      .getByTestId("immersive-featured-content-package")
      .querySelector("[aria-hidden]");

    expect(bgWrapper).toBeInTheDocument();
  });

  it("renders a single article card without a carousel when one article is provided", () => {
    render(<ImmersiveFeaturedContentPackage {...defaultProps} />);

    expect(
      screen.queryByRole("region", { name: `${mockTitle} carousel` }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole("article").length).toBeGreaterThan(0);
  });

  it("renders a carousel when multiple articles are provided", () => {
    const secondArticle: ImmersiveFeaturedContentPackageArticle = {
      title: "The Deep State Goes to Court",
      link: { href: "/articles/deep-state" },
      image: mockCoverImage,
      authors: [mockAuthor],
      background: "secondary",
    };

    render(
      <ImmersiveFeaturedContentPackage
        {...defaultProps}
        articles={[mockArticle, secondArticle]}
      />,
    );

    expect(
      screen.getByRole("region", { name: `${mockTitle} carousel` }),
    ).toBeInTheDocument();
  });

  it("renders prev and next carousel buttons when multiple articles are provided", () => {
    const secondArticle: ImmersiveFeaturedContentPackageArticle = {
      title: "The Deep State Goes to Court",
      link: { href: "/articles/deep-state" },
      image: mockCoverImage,
      authors: [mockAuthor],
      background: "secondary",
    };

    render(
      <ImmersiveFeaturedContentPackage
        {...defaultProps}
        articles={[mockArticle, secondArticle]}
      />,
    );

    expect(
      screen.getByRole("button", { name: "previous slide" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "next slide" }),
    ).toBeInTheDocument();
  });

  it("renders the article card title as a link", () => {
    render(<ImmersiveFeaturedContentPackage {...defaultProps} />);

    const link = screen
      .getAllByRole("link")
      .find((el) => el.getAttribute("href") === "/articles/war-of-the-lawyers");

    expect(link).toBeInTheDocument();
  });

  it("renders the author byline when authors are provided", () => {
    render(<ImmersiveFeaturedContentPackage {...defaultProps} />);

    expect(screen.getAllByText("First Last Name").length).toBeGreaterThan(0);
  });
});
