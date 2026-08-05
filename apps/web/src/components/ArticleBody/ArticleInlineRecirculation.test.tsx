import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { inlineRecirculationFixture } from "./ArticleBody.mocks";
import { ArticleInlineRecirculation } from "./ArticleInlineRecirculation";

describe("ArticleInlineRecirculation", () => {
  it("renders the heading and a card per article", async () => {
    render(
      await ArticleInlineRecirculation({
        articles: inlineRecirculationFixture,
      }),
    );

    expect(
      screen.getByRole("heading", { name: "Related Articles" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "The Case for Missile Defense" }),
    ).toHaveAttribute("href", "/article/the-case-for-missile-defense");
    expect(
      screen.getByRole("link", { name: "Why Alliances Still Matter" }),
    ).toHaveAttribute("href", "/article/why-alliances-still-matter");
  });

  it("renders a separator before and after the content", async () => {
    render(
      await ArticleInlineRecirculation({
        articles: inlineRecirculationFixture,
      }),
    );

    expect(screen.getAllByTestId("separator")).toHaveLength(2);
  });

  it("renders nothing when there are no related articles", async () => {
    const { container } = render(
      await ArticleInlineRecirculation({ articles: [] }),
    );

    expect(container).toBeEmptyDOMElement();
  });
});
