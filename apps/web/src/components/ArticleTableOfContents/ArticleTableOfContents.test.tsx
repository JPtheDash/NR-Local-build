import { describe, expect, it } from "vitest";

import { articleFixture } from "@/components/ArticlePage/article-template.mocks";
import { render, screen } from "@/lib/test/test-utils";

import { ArticleTableOfContents } from "./ArticleTableOfContents";
import { buildTableOfContentsItems } from "./build-table-of-contents-items";

const items = buildTableOfContentsItems(articleFixture.bodyCopy);

describe("ArticleTableOfContents", () => {
  it("renders a link for each h2 heading in the article body", () => {
    render(<ArticleTableOfContents items={items} />);

    const links = screen.getAllByRole("link", {
      name: "Optional section title",
    });
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "#heading-h2-1");
    expect(links[1]).toHaveAttribute("href", "#heading-h2-2");
  });

  it("nests h3 links under the nearest preceding h2", () => {
    render(<ArticleTableOfContents items={items} />);

    const topLevelLinks = screen.getAllByRole("link", {
      name: "Optional section title",
    });
    const nestedLink = screen.getByRole("link", {
      name: "A finer-grained heading",
    });

    expect(nestedLink).toHaveAttribute("href", "#heading-h3");
    expect(topLevelLinks[1].closest("li")).toContainElement(nestedLink);
    expect(topLevelLinks[0].closest("li")).not.toContainElement(nestedLink);
  });

  it("names the sections without linking to them when not linked", () => {
    render(<ArticleTableOfContents items={items} linked={false} />);

    expect(screen.getAllByText("Optional section title")).toHaveLength(2);
    expect(screen.getByText("A finer-grained heading")).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
  });

  it("renders nothing when there are no items", () => {
    const { container } = render(<ArticleTableOfContents items={[]} />);

    expect(container).toBeEmptyDOMElement();
  });
});
