import { describe, expect, it, vi } from "vitest";

import { createAuthors } from "@/components/AuthorContentPackage/AuthorContentPackage.mocks";
import { SectionVoicesPackage } from "@/components/SectionVoicesPackage/SectionVoicesPackage";
import { render, screen } from "@/lib/test/test-utils";

const jsonResponse = (body: unknown) => Response.json(body);

const renderPackage = (
  overrides: Partial<Parameters<typeof SectionVoicesPackage>[0]> = {},
) =>
  render(
    <SectionVoicesPackage
      initialAuthors={createAuthors(3)}
      initialHasMore={false}
      label="Our Voices"
      searchPath="/authors"
      sectionId="section-1"
      {...overrides}
    />,
  );

describe("SectionVoicesPackage", () => {
  it("renders the authors the server already resolved", () => {
    renderPackage();

    expect(
      screen.getByRole("heading", { name: "Our Voices" }),
    ).toBeInTheDocument();
    expect(screen.getAllByTestId("author-list-card-root")).toHaveLength(3);
  });

  it("does not request a page when the server said there are no more", () => {
    const fetchPage = vi.fn();
    renderPackage({ fetchPage });

    expect(fetchPage).not.toHaveBeenCalled();
  });

  it("renders nothing when the section has no authors", () => {
    renderPackage({ initialAuthors: [] });

    expect(
      screen.queryByRole("heading", { name: "Our Voices" }),
    ).not.toBeInTheDocument();
  });

  it("still renders every author while more pages remain", () => {
    renderPackage({
      initialHasMore: true,
      fetchPage: () =>
        Promise.resolve(
          jsonResponse({ authors: createAuthors(3), page: 1, hasMore: false }),
        ),
    });

    expect(screen.getAllByTestId("author-list-card-root")).toHaveLength(3);
  });
});

// What a fetched page does to the list — appended, deduped against the authors
// already shown, or abandoned on failure — is covered by the reducer's own
// tests. The trigger that requests one is driven by embla's slide measurements,
// which jsdom has no layout to produce, so it is verified in a real browser
// rather than asserted here against a carousel that never measures.
