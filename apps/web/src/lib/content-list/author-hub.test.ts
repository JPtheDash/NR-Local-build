import { describe, expect, it, beforeEach, vi } from "vitest";

import {
  fetchAuthorHubPage,
  mapAuthorHubItems,
} from "@/lib/content-list/author-hub";

const mockSanityFetch = vi.hoisted(() => vi.fn());

vi.mock("@/sanity/live", () => ({ sanityFetch: mockSanityFetch }));

const person = (id: string, lastName: string) => ({
  _id: id,
  firstName: "Jane",
  middleName: null,
  lastName,
  displayNameByline: `Jane ${lastName}`,
  slug: `jane-${lastName.toLowerCase()}`,
  headshot: null,
  shortBioText: `Jane ${lastName} writes for National Review.`,
});

describe("fetchAuthorHubPage", () => {
  beforeEach(() => {
    mockSanityFetch.mockReset();
    mockSanityFetch.mockResolvedValue({
      data: { items: [person("p1", "Smith")], total: 25 },
    });
  });

  it("pages with an offset window and reports exact totals", async () => {
    const page = await fetchAuthorHubPage({
      query: "",
      page: 2,
      hitsPerPage: 10,
    });

    expect(mockSanityFetch).toHaveBeenCalledWith(
      expect.objectContaining({
        params: { q: "", offset: 20, end: 30 },
      }),
    );
    expect(page.page).toBe(2);
    expect(page.nbHits).toBe(25);
    expect(page.nbPages).toBe(3);
    expect(page.hitsPerPage).toBe(10);
    expect(page.hits).toHaveLength(1);
  });

  it("reports a single page when the flagged-author list is empty", async () => {
    mockSanityFetch.mockResolvedValue({ data: { items: [], total: 0 } });

    const page = await fetchAuthorHubPage({
      query: "",
      page: 0,
      hitsPerPage: 10,
    });

    expect(page.hits).toEqual([]);
    expect(page.nbHits).toBe(0);
    expect(page.nbPages).toBe(1);
  });

  it("wildcards the search term so a part-typed name still matches", async () => {
    await fetchAuthorHubPage({ query: "smi", page: 0, hitsPerPage: 10 });

    expect(mockSanityFetch).toHaveBeenCalledWith(
      expect.objectContaining({
        params: { q: "smi*", offset: 0, end: 10 },
      }),
    );
  });
});

describe("mapAuthorHubItems", () => {
  it("maps a person to an author hit", () => {
    const hits = mapAuthorHubItems([person("p1", "Smith")]);

    expect(hits).toEqual([
      {
        objectID: "p1",
        name: "Jane Smith",
        href: "/authors/jane-smith",
        firstName: "Jane",
        lastName: "Smith",
        shortBio: "Jane Smith writes for National Review.",
      },
    ]);
  });

  it("drops persons without a usable slug or name", () => {
    const slugless = { ...person("p2", "Doe"), slug: null };
    const nameless = { ...person("p3", "Poe"), displayNameByline: "  " };

    expect(mapAuthorHubItems([slugless, nameless])).toEqual([]);
  });

  it("omits an empty bio rather than emitting a blank field", () => {
    const bioless = { ...person("p4", "Reed"), shortBioText: null };

    const [hit] = mapAuthorHubItems([bioless]);
    expect(hit).not.toHaveProperty("shortBio");
  });
});
