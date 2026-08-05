import { createRef } from "react";
import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { QuoteCard } from "@/components/QuoteCard/QuoteCard";

const sampleArticleAuthors = [
  {
    _id: "1",
    name: "First Last Name",
    href: "/author/first-last-name",
  },
] as const;

const sampleArticleLink = { href: "/articles/sample" } as const;

const articleImage = {
  alt: "Article thumbnail",
  height: 80,
  src: "/test-thumbnail.jpg",
  width: 80,
};

describe("QuoteCard", () => {
  it("renders quote, quote author, and linked article title", () => {
    render(
      <QuoteCard
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Card Title Lorem Ipsum Dolor Sit Amet"
        link={sampleArticleLink}
        quote="“A security win can look and feel like a loss”"
        quoteAuthor="Andrew C. McCarthy"
      />,
    );

    expect(
      screen.getByText("“A security win can look and feel like a loss”"),
    ).toBeInTheDocument();
    expect(screen.getByText("Andrew C. McCarthy")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Card Title Lorem Ipsum Dolor Sit Amet",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: /card title lorem ipsum dolor sit amet/i,
      }),
    ).toHaveAttribute("href", "/articles/sample");
  });

  it("uses md quote typography by default", () => {
    render(
      <QuoteCard
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Article"
        link={sampleArticleLink}
        quote="Quoted text"
        quoteAuthor="Author Name"
      />,
    );

    const quote = screen.getByText("Quoted text");
    expect(quote).toHaveClass("heading-md-regular");
  });

  it("uses sm quote typography when size is sm", () => {
    render(
      <QuoteCard
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Article"
        link={sampleArticleLink}
        quote="Quoted text"
        quoteAuthor="Author Name"
        size="sm"
      />,
    );

    const quote = screen.getByText("Quoted text");
    expect(quote).toHaveClass("heading-sm-regular");
  });

  it("renders article byline with caller-provided intro text", () => {
    render(
      <QuoteCard
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Article"
        bylineIntro="by"
        link={sampleArticleLink}
        quote="Quoted text"
        quoteAuthor="Author Name"
      />,
    );

    expect(screen.getByText("by", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("First Last Name")).toBeInTheDocument();
  });

  it("omits byline intro when bylineIntro is not provided", () => {
    render(
      <QuoteCard
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Article"
        link={sampleArticleLink}
        quote="Quoted text"
        quoteAuthor="Author Name"
      />,
    );

    expect(screen.queryByText("by", { exact: true })).not.toBeInTheDocument();
    expect(screen.getByText("First Last Name")).toBeInTheDocument();
  });

  it("renders thumbnail image only for sm size", () => {
    const { rerender } = render(
      <QuoteCard
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Article"
        image={articleImage}
        link={sampleArticleLink}
        quote="Quoted text"
        quoteAuthor="Author Name"
        size="md"
      />,
    );

    expect(screen.queryByRole("presentation")).toBeNull();

    rerender(
      <QuoteCard
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Article"
        image={articleImage}
        link={sampleArticleLink}
        quote="Quoted text"
        quoteAuthor="Author Name"
        size="sm"
      />,
    );

    const image = screen.getByRole("presentation");
    expect(image).toHaveClass(
      "aspect-square",
      "w-20",
      "object-cover",
      "object-bottom",
    );
  });

  it("renders byline author names as links to their bio pages", () => {
    render(
      <QuoteCard
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Article"
        bylineIntro="by"
        link={sampleArticleLink}
        quote="Quoted text"
        quoteAuthor="Author Name"
      />,
    );

    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(
      screen.getByRole("link", { name: "First Last Name" }),
    ).toHaveAttribute("href", "/author/first-last-name");
  });

  it("nests quote attribution inside blockquote", () => {
    render(
      <QuoteCard
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Article"
        link={sampleArticleLink}
        quote="Quoted text"
        quoteAuthor="Author Name"
      />,
    );

    const blockquote = screen.getByText("Quoted text").closest("blockquote");
    expect(blockquote).toContainElement(screen.getByText("Author Name"));
  });

  it("wraps the article title in a link to the article page", () => {
    render(
      <QuoteCard
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Article"
        link={sampleArticleLink}
        quote="Quoted text"
        quoteAuthor="Author Name"
      />,
    );

    expect(screen.getByRole("link", { name: /article/i })).toHaveAttribute(
      "href",
      "/articles/sample",
    );
  });

  it("merges className onto the root", () => {
    render(
      <QuoteCard
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Article"
        className="max-w-sm"
        link={sampleArticleLink}
        quote="Quoted text"
        quoteAuthor="Author Name"
      />,
    );

    expect(screen.getByTestId("quote-card-root")).toHaveClass("max-w-sm");
  });

  it("has correct displayName", () => {
    expect(QuoteCard.displayName).toBe("QuoteCard");
  });

  it("forwards ref to the root element", () => {
    const ref = createRef<HTMLElement>();
    render(
      <QuoteCard
        ref={ref}
        articleAuthors={[...sampleArticleAuthors]}
        articleTitle="Article"
        link={sampleArticleLink}
        quote="Quoted text"
        quoteAuthor="Author Name"
      />,
    );

    expect(ref.current?.tagName).toBe("ARTICLE");
  });
});
