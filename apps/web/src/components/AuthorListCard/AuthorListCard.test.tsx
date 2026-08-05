import { createRef } from "react";
import { fireEvent, render, screen, within } from "@/lib/test/test-utils";
import { describe, expect, it, vi } from "vitest";

import { AuthorListCard } from "@/components/AuthorListCard/AuthorListCard";

const sampleImage = {
  alt: "Caroline Downey",
  src: "/test-avatar.jpg",
} as const;

const sampleArticles = [
  {
    id: "first-article",
    title: "First Article Title",
    link: { href: "/article/first-article" },
    image: {
      src: "/test-thumbnail.jpg",
      alt: "Article thumbnail",
      width: 80,
      height: 80,
    },
  },
  {
    id: "second-article",
    title: "Second Article Title",
    link: { href: "/article/second-article" },
    image: {
      src: "/test-thumbnail.jpg",
      alt: "Article thumbnail",
      width: 80,
      height: 80,
    },
  },
];

const baseProps = {
  articles: sampleArticles,
  image: sampleImage,
  link: { href: "/author/caroline-downey" },
  name: "Caroline Downey",
} as const;

describe("AuthorListCard", () => {
  it("renders the author name as a heading with medium heading typography", () => {
    render(<AuthorListCard {...baseProps} />);
    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Caroline Downey",
    });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveClass("heading-md-regular");
  });

  it("calls onFollowClick when the follow button is clicked", () => {
    const onFollowClick = vi.fn();
    render(<AuthorListCard {...baseProps} onFollowClick={onFollowClick} />);
    fireEvent.click(
      screen.getByRole("button", { name: "Follow Caroline Downey" }),
    );
    expect(onFollowClick).toHaveBeenCalledTimes(1);
  });

  it("names the follow button after the author for screen readers", () => {
    render(<AuthorListCard {...baseProps} />);
    const followButton = screen.getByRole("button", {
      name: "Follow Caroline Downey",
    });
    expect(followButton).toHaveTextContent("Follow");
  });

  it("links the author name to the author page", () => {
    render(<AuthorListCard {...baseProps} />);
    expect(
      screen.getByRole("link", { name: "Caroline Downey" }),
    ).toHaveAttribute("href", "/author/caroline-downey");
  });

  it("renders the podcast link when podcast is provided", () => {
    render(
      <AuthorListCard
        {...baseProps}
        podcast={{ label: "Locked In", link: { href: "/podcasts/locked-in" } }}
      />,
    );
    const podcastLink = screen.getByRole("link", { name: "Locked In" });
    expect(podcastLink).toHaveAttribute("href", "/podcasts/locked-in");
    expect(
      screen.queryByTestId("author-list-card-podcast-placeholder"),
    ).not.toBeInTheDocument();
  });

  it("reserves the podcast row when podcast is absent", () => {
    render(<AuthorListCard {...baseProps} />);
    expect(
      screen.queryByRole("link", { name: "Locked In" }),
    ).not.toBeInTheDocument();
    const placeholder = screen.getByTestId(
      "author-list-card-podcast-placeholder",
    );
    expect(placeholder).toHaveClass("invisible");
    expect(placeholder).toHaveAttribute("aria-hidden", "true");
    expect(placeholder).toHaveAttribute("tabindex", "-1");
  });

  it("links each article title to its article", () => {
    render(<AuthorListCard {...baseProps} />);
    expect(
      screen.getByRole("link", { name: "First Article Title" }),
    ).toHaveAttribute("href", "/article/first-article");
    expect(
      screen.getByRole("link", { name: "Second Article Title" }),
    ).toHaveAttribute("href", "/article/second-article");
  });

  it("renders an article without an image as a title-only row", () => {
    render(
      <AuthorListCard
        {...baseProps}
        articles={[
          {
            id: "first-article",
            title: "First Article Title",
            link: { href: "/article/first-article" },
          },
          sampleArticles[1],
        ]}
      />,
    );
    const [imagelessRow, imageRow] = screen.getAllByTestId("card-root");

    expect(imagelessRow).toHaveTextContent("First Article Title");
    expect(within(imagelessRow).queryAllByRole("presentation")).toHaveLength(0);
    expect(imageRow).toHaveTextContent("Second Article Title");
    expect(within(imageRow).getAllByRole("presentation")).toHaveLength(1);
  });

  it("links the more articles cta to the author page", () => {
    render(<AuthorListCard {...baseProps} />);
    expect(screen.getByRole("link", { name: "More articles" })).toHaveAttribute(
      "href",
      "/author/caroline-downey",
    );
  });

  it("applies responsive large padding tokens by default", () => {
    render(<AuthorListCard {...baseProps} />);
    expect(screen.getByTestId("author-list-card-root")).toHaveClass(
      "p-6",
      "md:pt-10",
    );
  });

  it("applies uniform padding for the small size", () => {
    render(<AuthorListCard {...baseProps} size="sm" />);
    expect(screen.getByTestId("author-list-card-root")).toHaveClass("p-6");
    expect(screen.getByTestId("author-list-card-root")).not.toHaveClass(
      "md:pt-10",
    );
  });

  it("emphasizes the card when featured", () => {
    render(<AuthorListCard {...baseProps} featured />);
    expect(screen.getByTestId("author-list-card-root")).toHaveClass(
      "md:pt-6",
      "md:z-10",
    );
    const articleTitle = screen.getByRole("link", {
      name: "First Article Title",
    }).parentElement;
    expect(articleTitle).toHaveClass("md:heading-sm-regular");
    expect(screen.getByRole("link", { name: "More articles" })).toHaveClass(
      "body-sm-regular-italic",
    );
  });

  it("keeps the regular article title size when not featured", () => {
    render(<AuthorListCard {...baseProps} />);
    const articleTitle = screen.getByRole("link", {
      name: "First Article Title",
    }).parentElement;
    expect(articleTitle).toHaveClass("heading-xs-regular");
    expect(articleTitle).not.toHaveClass("md:heading-sm-regular");
  });

  it("renders the author name with the requested heading tag", () => {
    render(<AuthorListCard {...baseProps} headingAs="h3" />);
    expect(
      screen.getByRole("heading", { level: 3, name: "Caroline Downey" }),
    ).toBeInTheDocument();
  });

  it("falls back to author initials when no image is provided", () => {
    render(<AuthorListCard {...baseProps} image={undefined} />);
    expect(screen.getByText("CD")).toBeInTheDocument();
  });

  it("renders a single initial for mononym authors", () => {
    render(<AuthorListCard {...baseProps} image={undefined} name="Cher" />);
    expect(screen.getByText("C")).toBeInTheDocument();
    expect(screen.queryByText("CC")).not.toBeInTheDocument();
  });

  it("merges className onto the root", () => {
    render(<AuthorListCard {...baseProps} className="max-w-sm" />);
    expect(screen.getByTestId("author-list-card-root")).toHaveClass("max-w-sm");
  });

  it("has correct displayName", () => {
    expect(AuthorListCard.displayName).toBe("AuthorListCard");
  });

  it("forwards ref to the root element", () => {
    const ref = createRef<HTMLElement>();
    render(<AuthorListCard {...baseProps} ref={ref} />);
    expect(ref.current?.tagName).toBe("ARTICLE");
  });
});
