import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/PdfBundlePage/PdfBundleCheckout", () => ({
  PdfBundleCheckout: () => <div data-testid="pdf-bundle-checkout" />,
}));

import { PdfBundlePageContentDisplay } from "@/components/PdfBundlePage/PdfBundlePageContentDisplay";
import type { PdfBundleArticle } from "@/lib/recombee/pdf-bundle-articles";
import { render, screen } from "@/lib/test/test-utils";

const articles: PdfBundleArticle[] = [
  {
    id: "article-1",
    title: "The Archival Deep Dive",
    href: "/article/archival-deep-dive?recommId=rec-1",
    image: {
      src: "https://cdn.sanity.io/images/x/production/a.jpg",
      alt: "",
      width: 160,
      height: 160,
    },
    authors: [
      { _id: "person-1", name: "Jane Writer", href: "/author/jane-writer" },
    ],
  },
];

const labels = {
  title: "Your PDF article bundle",
  description: "A personalized collection of archival articles.",
  articleCountLabel: "1 article",
  emptyMessage:
    "We couldn't put a bundle together for you right now. Check back soon.",
};

describe("PdfBundlePageContentDisplay", () => {
  it("renders the heading, articles, and checkout", () => {
    render(
      <PdfBundlePageContentDisplay
        articles={articles}
        recommId="rec-1"
        {...labels}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Your PDF article bundle" }),
    ).toBeInTheDocument();
    expect(screen.getByText("The Archival Deep Dive")).toBeInTheDocument();
    expect(screen.getByText("1 article")).toBeInTheDocument();
    expect(screen.getByTestId("pdf-bundle-checkout")).toBeInTheDocument();
  });

  it("shows the empty message without a checkout when there are no articles", () => {
    render(<PdfBundlePageContentDisplay articles={[]} {...labels} />);

    expect(
      screen.getByText(
        "We couldn't put a bundle together for you right now. Check back soon.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("pdf-bundle-checkout")).not.toBeInTheDocument();
  });
});
