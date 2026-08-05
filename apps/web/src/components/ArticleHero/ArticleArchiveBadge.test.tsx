import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { ArticleArchiveBadge } from "./ArticleArchiveBadge";

describe("ArticleArchiveBadge", () => {
  it("renders the archive badge label", () => {
    render(<ArticleArchiveBadge />);

    expect(screen.getByTestId("article-archive-badge")).toHaveTextContent(
      "70 Year Magazine Archive",
    );
  });
});
