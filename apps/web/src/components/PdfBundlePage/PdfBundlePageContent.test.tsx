import { describe, expect, it, vi } from "vitest";

vi.mock("@/components/PdfBundlePage/PdfBundleCheckout", () => ({
  PdfBundleCheckout: () => <div data-testid="pdf-bundle-checkout" />,
}));

import { PdfBundlePageContent } from "@/components/PdfBundlePage/PdfBundlePageContent";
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
  {
    id: "article-2",
    title: "Embeds of Every Kind",
    href: "/article/embeds-of-every-kind?recommId=rec-1",
    image: {
      src: "https://cdn.sanity.io/images/x/production/b.jpg",
      alt: "",
      width: 160,
      height: 160,
    },
    authors: [],
  },
];

describe("PdfBundlePageContent", () => {
  it("renders every bundle article and the checkout", async () => {
    render(await PdfBundlePageContent({ articles, recommId: "rec-1" }));

    expect(screen.getByText("The Archival Deep Dive")).toBeInTheDocument();
    expect(screen.getByText("Embeds of Every Kind")).toBeInTheDocument();
    expect(screen.getByText("2 articles")).toBeInTheDocument();
    expect(screen.getByTestId("pdf-bundle-checkout")).toBeInTheDocument();
  });

  it("shows the empty state when no recommendations are available", async () => {
    render(await PdfBundlePageContent({ articles: [] }));

    expect(
      screen.getByText(
        "We couldn't put a bundle together for you right now. Check back soon.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("pdf-bundle-checkout")).not.toBeInTheDocument();
  });
});
