import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { ArticleToolbar } from "./ArticleToolbar";

describe("ArticleToolbar", () => {
  it("renders a labelled toolbar carrying the article id", async () => {
    render(
      await ArticleToolbar({
        articleId: "article-123",
        title: "A Great Article",
        url: "https://www.nationalreview.com/article",
        pdfDownloadUrl: null,
        pdfDownloadFileName: null,
      }),
    );

    const toolbar = screen.getByRole("toolbar", { name: "Article tools" });
    expect(toolbar).toHaveAttribute("data-article-id", "article-123");
  });
});
