import { stegaEncodeSourceMap } from "@sanity/client/stega";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  cornerSectionId,
  fetchFastSlowCornerArticles,
} from "@/sanity/fast-slow-corner-articles";

type FetchInput = Readonly<{
  query: string;
  params?: Record<string, unknown>;
}>;

const mockSanityFetch = vi.hoisted(() =>
  vi.fn<(input: FetchInput) => Promise<{ data: unknown }>>(),
);

vi.mock("@/sanity/live", () => ({ sanityFetch: mockSanityFetch }));

const article = (id: string) => ({ _id: id, title: `Article ${id}` });

const paramsAsked = () =>
  mockSanityFetch.mock.calls.map((call) => call[0].params);

// A genuinely stega-encoded string. The source path is deliberately not a
// `_ref` one: @sanity/client refuses to encode paths whose last segment starts
// with "_", so encoding through the real field would produce a plain string and
// prove nothing. cornerSectionId's clean is defence-in-depth for that denylist.
const asDraftModeValue = (value: string): string => {
  const { sectionLabel } = stegaEncodeSourceMap(
    { sectionLabel: value },
    {
      documents: [{ _id: "pkg", _type: "fastSlowContentPackage" }],
      paths: ["$['sectionLabel']"],
      mappings: {
        "$['sectionLabel']": {
          source: { document: 0, path: 0, type: "documentValue" },
          type: "value",
        },
      },
    },
    { enabled: true, studioUrl: "https://studio.example" },
  );

  return sectionLabel;
};

describe("cornerSectionId", () => {
  it("gives a package with no corner section nothing to query for", () => {
    expect(cornerSectionId({ visibleCornerSectionRef: null })).toBeNull();
  });

  it("gives a package whose corner section is hidden nothing to query for", () => {
    // ACTIVE_HOME_PAGE_QUERY's hideOnFrontend guard resolves the ref to null,
    // and that projection is the only place the guard is enforced.
    expect(cornerSectionId({ visibleCornerSectionRef: undefined })).toBeNull();
  });

  it("treats a blank ref as no corner section", () => {
    expect(cornerSectionId({ visibleCornerSectionRef: "   " })).toBeNull();
  });

  it("strips stega markers so the id can match", () => {
    const encoded = asDraftModeValue("section-corner");

    expect(encoded).not.toEqual("section-corner");
    expect(cornerSectionId({ visibleCornerSectionRef: encoded })).toEqual(
      "section-corner",
    );
  });

  it("passes a plain ref through unchanged", () => {
    expect(
      cornerSectionId({ visibleCornerSectionRef: "section-corner" }),
    ).toEqual("section-corner");
  });
});

describe("fetchFastSlowCornerArticles", () => {
  beforeEach(() => {
    mockSanityFetch.mockReset();
    mockSanityFetch.mockResolvedValue({ data: [] });
  });

  it("asks for nothing when there is no corner section", async () => {
    expect(await fetchFastSlowCornerArticles(null)).toEqual([]);
    expect(mockSanityFetch).not.toHaveBeenCalled();
  });

  it("binds the section id as a param rather than correlating in the query", async () => {
    await fetchFastSlowCornerArticles("section-corner");

    expect(paramsAsked()).toEqual([{ cornerSectionId: "section-corner" }]);
  });

  it("returns the section's articles in the order the query gave them", async () => {
    mockSanityFetch.mockResolvedValueOnce({
      data: [article("a"), article("b"), article("c")],
    });

    const result = await fetchFastSlowCornerArticles("section-corner");

    expect(result.map((item) => item._id)).toEqual(["a", "b", "c"]);
  });

  it("reads published articles so a draft cannot reach the corner column", async () => {
    await fetchFastSlowCornerArticles("section-corner");

    expect(mockSanityFetch.mock.calls[0]?.[0]).toMatchObject({
      perspective: "published",
      stega: false,
    });
  });
});
