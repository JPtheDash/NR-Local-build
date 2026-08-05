import { describe, expect, it } from "vitest";

import { render, screen } from "@/lib/test/test-utils";

import { ArticleHeroCaption } from "./ArticleHeroCaption";

describe("ArticleHeroCaption", () => {
  it("renders the photo label and caption text", () => {
    render(<ArticleHeroCaption caption="A crowd gathers at sunset." />);

    expect(screen.getByText("Photo")).toBeInTheDocument();
    expect(screen.getByText("A crowd gathers at sunset.")).toBeInTheDocument();
  });

  it("renders the photo label without caption text when only credit is given", () => {
    render(<ArticleHeroCaption credit="Jane Doe/Getty Images" />);

    expect(screen.getByText("Photo")).toBeInTheDocument();
    expect(screen.queryByText("Jane Doe/Getty Images")).not.toBeInTheDocument();
  });

  it("renders nothing without a caption or credit", () => {
    const { container } = render(<ArticleHeroCaption />);

    expect(container).toBeEmptyDOMElement();
  });
});
