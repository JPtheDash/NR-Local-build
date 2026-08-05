import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { ArticleRecommendationsRail } from "./ArticleRecommendationsRail";

const cardImage = {
  src: "/thumb.jpg",
  alt: "",
  width: 160,
  height: 160,
};

describe("ArticleRecommendationsRail", () => {
  it("renders the heading and a linked card per article", async () => {
    render(
      await ArticleRecommendationsRail({
        articles: [
          {
            title: "First Recommendation",
            href: "/article/first",
            image: cardImage,
            authors: [{ _id: "a1", name: "Jane Smith", href: "/author/jane" }],
          },
          {
            title: "Second Recommendation",
            href: "/article/second",
            image: cardImage,
          },
        ],
      }),
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "You may also like" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /First Recommendation/ }),
    ).toHaveAttribute("href", "/article/first");
    expect(
      screen.getByRole("link", { name: /Second Recommendation/ }),
    ).toHaveAttribute("href", "/article/second");
    expect(screen.getByText("Jane Smith")).toBeInTheDocument();
  });

  it("renders skeleton cards while loading", async () => {
    render(await ArticleRecommendationsRail({ loading: true }));

    expect(screen.getByTestId("article-recommendations-rail")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(
      screen.getAllByTestId("article-recommendations-rail-skeleton"),
    ).toHaveLength(4);
  });

  it("renders nothing when there are no articles", async () => {
    const { container } = render(
      await ArticleRecommendationsRail({ articles: [] }),
    );

    expect(container).toBeEmptyDOMElement();
  });
});
