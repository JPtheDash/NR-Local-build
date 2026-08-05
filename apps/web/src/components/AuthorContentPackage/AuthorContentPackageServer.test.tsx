import { beforeEach, describe, expect, it, vi } from "vitest";

import { createMockEmblaApi } from "@/lib/test/embla-carousel-mock";
import { render, screen } from "@/lib/test/test-utils";

vi.mock("embla-carousel-react", () => ({
  default: vi.fn(() => [vi.fn(), createMockEmblaApi({ slideCount: 2 })]),
}));
// Factory mocks rather than automocks: importing the real modules pulls in
// `defineLive`, which refuses to load outside a server component.
vi.mock("@/sanity/author-latest-articles", () => ({
  fetchAuthorLatestArticles: vi.fn(),
}));
vi.mock("@/sanity/author-listing-authors", () => ({
  fetchAuthorListingAuthors: vi.fn(),
}));

import { AuthorContentPackageServer } from "@/components/AuthorContentPackage/AuthorContentPackageServer";
import { fetchAuthorLatestArticles } from "@/sanity/author-latest-articles";
import { fetchAuthorListingAuthors } from "@/sanity/author-listing-authors";
import type { AuthorContentPackageData } from "@/sanity/map-author-content-package";

const makeAuthor = (id: string, firstName: string, lastName: string) => ({
  _id: id,
  firstName,
  middleName: null,
  lastName,
  displayNameByline: `${firstName} ${lastName}`,
  slug: id,
  headshot: null,
  podcastSeries: null,
});

const curatedAuthors = [
  makeAuthor("curated-1", "Rich", "Lowry"),
  makeAuthor("curated-2", "Kathryn", "Lopez"),
];

const listingAuthors = [
  makeAuthor("listing-1", "Jonathan", "Adler"),
  makeAuthor("listing-2", "Nash", "Keune"),
];

const makePackage = (
  featuredAuthors: unknown,
  featuredAuthorId: string | null = null,
) =>
  ({
    _key: "pkg-1",
    _type: "authorContentPackage",
    internalLabel: null,
    sectionLabel: "Our Voices",
    featuredAuthorId,
    featuredAuthors,
  }) as unknown as AuthorContentPackageData;

const renderedNames = () =>
  screen
    .getAllByRole("heading", { level: 3 })
    .map((heading) => heading.textContent);

describe("AuthorContentPackageServer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(fetchAuthorLatestArticles).mockResolvedValue({});
    vi.mocked(fetchAuthorListingAuthors).mockResolvedValue(listingAuthors);
  });

  it("renders the curated authors without querying the authors listing", async () => {
    render(
      await AuthorContentPackageServer({
        contentPackage: makePackage(curatedAuthors),
      }),
    );

    expect(renderedNames()).toEqual(["Rich Lowry", "Kathryn Lopez"]);
    expect(fetchAuthorListingAuthors).not.toHaveBeenCalled();
  });

  it("keeps the curated featured author centered on the opening slide", async () => {
    render(
      await AuthorContentPackageServer({
        contentPackage: makePackage(curatedAuthors, "curated-2"),
      }),
    );

    expect(renderedNames()[0]).toBe("Kathryn Lopez");
  });

  it("falls back to the authors listing when the pick list is empty", async () => {
    render(
      await AuthorContentPackageServer({ contentPackage: makePackage([]) }),
    );

    expect(renderedNames()).toEqual(["Jonathan Adler", "Nash Keune"]);
    expect(fetchAuthorLatestArticles).toHaveBeenCalledWith([
      "listing-1",
      "listing-2",
    ]);
  });

  it("falls back to the authors listing when no authors were ever picked", async () => {
    render(
      await AuthorContentPackageServer({ contentPackage: makePackage(null) }),
    );

    expect(renderedNames()).toEqual(["Jonathan Adler", "Nash Keune"]);
  });

  it("keeps the package label on the fallback carousel", async () => {
    render(
      await AuthorContentPackageServer({ contentPackage: makePackage([]) }),
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Our Voices" }),
    ).toBeInTheDocument();
  });

  it("renders nothing when the authors listing is empty too", async () => {
    vi.mocked(fetchAuthorListingAuthors).mockResolvedValue([]);

    const { container } = render(
      await AuthorContentPackageServer({ contentPackage: makePackage(null) }),
    );

    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("search")).not.toBeInTheDocument();
  });
});
