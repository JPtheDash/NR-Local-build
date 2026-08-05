import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { ArticleBody } from "./ArticleBody";
import {
  articleBodyValueFixture,
  articleBodyValueWithSixParagraphsFixture,
  inlineRecirculationFixture,
} from "./ArticleBody.mocks";

describe("ArticleBody", () => {
  it("renders normal blocks as paragraphs including drop cap if set", () => {
    render(<ArticleBody value={articleBodyValueFixture} layout="standard" />);

    const paragraph = screen.getByText(/discovering the real America/);
    expect(paragraph.tagName).toBe("P");
  });

  it("renders drop cap blocks as paragraphs with the drop cap class", () => {
    render(<ArticleBody value={articleBodyValueFixture} layout="standard" />);

    const paragraph = screen.getByText(
      /It's been an enjoyable online phenomenon/,
    );
    expect(paragraph.tagName).toBe("P");
    expect(paragraph).toHaveClass("body-dropcap");
  });

  it("renders footnote blocks as paragraphs", () => {
    render(<ArticleBody value={articleBodyValueFixture} layout="standard" />);

    const paragraph = screen.getByText(
      /Source: an example footnote for Storybook and tests/,
    );
    expect(paragraph.tagName).toBe("P");
  });

  it("renders smallcaps marks inline with label-lg-all-caps-regular", () => {
    render(<ArticleBody value={articleBodyValueFixture} layout="standard" />);

    const smallCaps = screen.getByText("National Review");
    expect(smallCaps.tagName).toBe("SPAN");
    expect(smallCaps).toHaveClass("label-lg-all-caps-regular");
    expect(
      screen.getByText((_content, element) =>
        element?.tagName === "P"
          ? element.textContent ===
            "We here at National Review are a great newspaper for Storybook and tests."
          : false,
      ),
    ).toBeInTheDocument();
  });

  it("demotes body headings one level below the page h1", () => {
    render(<ArticleBody value={articleBodyValueFixture} layout="standard" />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Optional standard header",
      }),
    ).toBeInTheDocument();
    const sectionHeadings = screen.getAllByRole("heading", {
      level: 3,
      name: "Optional section title",
    });
    expect(sectionHeadings).toHaveLength(2);
    expect(sectionHeadings[0]).toHaveAttribute("id", "heading-h2-1");
    expect(sectionHeadings[1]).toHaveAttribute("id", "heading-h2-2");
    expect(
      screen.getByRole("heading", {
        level: 4,
        name: "A finer-grained heading",
      }),
    ).toHaveAttribute("id", "heading-h3");
    expect(
      screen.getByRole("heading", { level: 5, name: "The smallest heading" }),
    ).toBeInTheDocument();
  });

  it("renders pullQuote blocks via PullQuoteDisplay", () => {
    render(<ArticleBody value={articleBodyValueFixture} layout="standard" />);

    const quote = screen.getByText(
      "Freedom is never more than one generation away from extinction.",
    );
    expect(quote.closest("blockquote")).not.toBeNull();
    expect(screen.getByText("Ronald Reagan").tagName).toBe("CITE");
  });

  it("renders link marks as anchors with the href", () => {
    render(<ArticleBody value={articleBodyValueFixture} layout="standard" />);

    expect(screen.getByRole("link", { name: "and linked" })).toHaveAttribute(
      "href",
      "https://example.com/webathon",
    );
  });

  it("renders decorator marks with semantic elements", () => {
    render(<ArticleBody value={articleBodyValueFixture} layout="standard" />);

    expect(screen.getByText("Bold,").tagName).toBe("STRONG");
    expect(screen.getByText("italic,").tagName).toBe("EM");
    expect(screen.getByText("underlined,").tagName).toBe("U");
    expect(screen.getByText("struck,").tagName).toBe("S");
  });

  it("renders bullet and numbered lists", () => {
    render(<ArticleBody value={articleBodyValueFixture} layout="standard" />);

    const bulletItem = screen.getByText("First takeaway").closest("li");
    expect(bulletItem?.closest("ul")).not.toBeNull();
    expect(screen.getByText("Second takeaway").closest("li")).not.toBeNull();
    expect(screen.getByText("Step one").closest("ol")).not.toBeNull();
  });

  it("renders a billboard ad after the 5th paragraph in the immersive layout", () => {
    render(
      <ArticleBody
        value={articleBodyValueWithSixParagraphsFixture}
        layout="immersive"
      />,
    );

    expect(screen.getByTestId("ad-placeholder")).toBeInTheDocument();
  });

  it("does not render a billboard ad in the standard layout", () => {
    render(
      <ArticleBody
        value={articleBodyValueWithSixParagraphsFixture}
        layout="standard"
      />,
    );

    expect(screen.queryByTestId("ad-placeholder")).not.toBeInTheDocument();
  });

  it("never renders a billboard ad or inline recirculation card when locked, even in the immersive layout", () => {
    render(
      <ArticleBody
        value={articleBodyValueWithSixParagraphsFixture}
        layout="immersive"
        inlineRecirculation={inlineRecirculationFixture}
        locked
      />,
    );

    expect(screen.queryByTestId("ad-placeholder")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("inline-recirculation"),
    ).not.toBeInTheDocument();
  });
});
