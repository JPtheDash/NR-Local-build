import { render, screen } from "@/lib/test/test-utils";
import { describe, expect, it } from "vitest";

import { PullQuoteDisplay } from "./PullQuoteDisplay";

describe("PullQuoteDisplay", () => {
  it("renders the quote and attribution using semantic markup", () => {
    render(
      <PullQuoteDisplay
        quote="Freedom is never more than one generation away from extinction."
        attribution="Ronald Reagan"
      />,
    );

    const quoteText = screen.getByText(
      "Freedom is never more than one generation away from extinction.",
    );

    expect(quoteText.closest("blockquote")).not.toBeNull();
    expect(screen.getByText("Ronald Reagan").tagName).toBe("CITE");
  });

  it("renders sub-copy when provided", () => {
    render(
      <PullQuoteDisplay
        quote="Freedom is never more than one generation away from extinction."
        attribution="Ronald Reagan"
        subCopy="Remarks to the Phoenix Chamber of Commerce, 1961"
      />,
    );

    expect(
      screen.getByText("Remarks to the Phoenix Chamber of Commerce, 1961"),
    ).toBeInTheDocument();
  });

  it("does not render sub-copy when not provided", () => {
    render(
      <PullQuoteDisplay
        quote="Freedom is never more than one generation away from extinction."
        attribution="Ronald Reagan"
      />,
    );

    expect(screen.queryByText(/remarks/i)).not.toBeInTheDocument();
  });

  it("centers the quote and attribution for the immersive article type", () => {
    render(
      <PullQuoteDisplay
        quote="Freedom is never more than one generation away from extinction."
        attribution="Ronald Reagan"
        articleType="immersive"
      />,
    );

    expect(
      screen
        .getByText(
          "Freedom is never more than one generation away from extinction.",
        )
        .closest("blockquote"),
    ).toHaveClass("text-center");
  });

  it("renders nothing when the quote is missing", () => {
    const { container } = render(
      <PullQuoteDisplay quote="" attribution="Ronald Reagan" />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders the quote without a citation when attribution is missing", () => {
    render(
      <PullQuoteDisplay quote="Freedom is never more than one generation away from extinction." />,
    );

    const blockquote = screen
      .getByText(
        "Freedom is never more than one generation away from extinction.",
      )
      .closest("blockquote");

    expect(blockquote?.querySelector("cite")).toBeNull();
  });
});
