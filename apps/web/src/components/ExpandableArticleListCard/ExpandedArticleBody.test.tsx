import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/ArticlePage/PaywallIndicator", () => ({
  PaywallIndicator: () => <div data-testid="stub-indicator" />,
}));

import { ExpandedArticleBody } from "@/components/ExpandableArticleListCard/ExpandedArticleBody";
import type { ArticleExpandedBody } from "@/sanity/get-article-expanded-body";
import { render, screen } from "@/lib/test/test-utils";

const paragraph = (key: string, text: string) => ({
  _type: "block",
  _key: key,
  style: "normal",
  markDefs: [],
  children: [{ _type: "span", _key: `${key}-span`, text, marks: [] }],
});

const articleFixture = {
  _id: "article-1",
  articleType: "article",
  slug: "story-1",
  section: { slug: "the-corner" },
  podcastSeries: null,
  accessLevel: {
    title: "NR Plus",
    entitlementCode: "dca",
    subscriptionLandingPageUrl: null,
  },
  bodyCopy: [
    paragraph("p1", "First paragraph."),
    paragraph("p2", "Second paragraph."),
    paragraph("p3", "Third paragraph."),
    paragraph("p4", "Fourth paragraph."),
    paragraph("p5", "Fifth paragraph."),
  ],
} as unknown as ArticleExpandedBody;

describe("ExpandedArticleBody", () => {
  it("renders the full body without a paywall when unlocked", () => {
    render(<ExpandedArticleBody article={articleFixture} locked={false} />);

    expect(screen.getByText("First paragraph.")).toBeInTheDocument();
    expect(screen.getByText("Fifth paragraph.")).toBeInTheDocument();
    expect(screen.queryByTestId("stub-indicator")).not.toBeInTheDocument();
  });

  it("renders only the teaser paragraphs plus the paywall when locked", () => {
    render(<ExpandedArticleBody article={articleFixture} locked />);

    expect(screen.getByText("Third paragraph.")).toBeInTheDocument();
    expect(screen.queryByText("Fourth paragraph.")).not.toBeInTheDocument();
    expect(screen.queryByText("Fifth paragraph.")).not.toBeInTheDocument();
    expect(screen.getByTestId("stub-indicator")).toBeInTheDocument();
  });

  it("renders nothing without a body", () => {
    const { container } = render(
      <ExpandedArticleBody
        article={{ ...articleFixture, bodyCopy: null }}
        locked={false}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
