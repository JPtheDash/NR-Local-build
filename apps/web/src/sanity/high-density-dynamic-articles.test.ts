import { stegaEncodeSourceMap } from "@sanity/client/stega";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  fetchHighDensityDynamicArticles,
  highDensityFiltersBySlot,
} from "@/sanity/high-density-dynamic-articles";
import type {
  HighDensityData,
  HighDensitySlot,
} from "@/sanity/map-high-density-content-package";

type FetchInput = Readonly<{
  query: string;
  params?: Record<string, unknown>;
}>;

const mockSanityFetch = vi.hoisted(() =>
  vi.fn<(input: FetchInput) => Promise<{ data: unknown }>>(),
);

vi.mock("@/sanity/live", () => ({ sanityFetch: mockSanityFetch }));

const article = (id: string) => ({ _id: id, title: `Article ${id}` });

const slot = (fields: Partial<HighDensitySlot>): HighDensitySlot =>
  ({
    slotType: "standardCardList",
    standardCardList: null,
    smallCardList: null,
    videoCard: null,
    dynamicVideo: null,
    visibleSectionRefs: null,
    visibleTopicRefs: null,
    taxonomyTagValues: null,
    ...fields,
  }) as unknown as HighDensitySlot;

const emptyPackage = (fields: Partial<HighDensityData>): HighDensityData =>
  ({
    _type: "highDensityContentPackage",
    sectionLabel: "Politics",
    legacyFeaturedArticles: null,
    primarySlot: null,
    secondarySlot: null,
    tertiarySlot: null,
    quaternarySlot: null,
    ...fields,
  }) as unknown as HighDensityData;

const paramsAsked = () =>
  mockSanityFetch.mock.calls.map((call) => call[0].params);

// What a draft-mode home page fetch hands back: the same encoder sanityFetch
// runs when stega is on, so this proves tag values really do arrive encoded.
const asDraftModeTagValue = (value: string): string => {
  const { taxonomyTagValues } = stegaEncodeSourceMap(
    { taxonomyTagValues: [value] },
    {
      documents: [{ _id: "pkg", _type: "highDensityContentPackage" }],
      paths: ["$['filters']['taxonomyTags'][0]['value']"],
      mappings: {
        "$['taxonomyTagValues'][0]": {
          source: { document: 0, path: 0, type: "documentValue" },
          type: "value",
        },
      },
    },
    { enabled: true, studioUrl: "https://studio.example" },
  );

  return taxonomyTagValues[0] ?? value;
};

describe("highDensityFiltersBySlot", () => {
  it("gives a slot with no filters nothing to query for", () => {
    const filters = highDensityFiltersBySlot(
      emptyPackage({ primarySlot: slot({}) }),
    );

    expect(filters.primarySlot).toEqual({
      sectionRefs: [],
      topicRefs: [],
      taxonomyTagValues: [],
    });
  });

  it("collects each slot's own section and topic refs", () => {
    const filters = highDensityFiltersBySlot(
      emptyPackage({
        primarySlot: slot({ visibleSectionRefs: ["section-1"] }),
        quaternarySlot: slot({ visibleTopicRefs: ["topic-9"] }),
      }),
    );

    expect(filters.primarySlot.sectionRefs).toEqual(["section-1"]);
    expect(filters.quaternarySlot.topicRefs).toEqual(["topic-9"]);
    expect(filters.secondarySlot.sectionRefs).toEqual([]);
  });

  it("strips stega markers from taxonomy tag values so they can match", () => {
    const encoded = asDraftModeTagValue("immigration");
    expect(encoded).not.toEqual("immigration");

    const filters = highDensityFiltersBySlot(
      emptyPackage({ primarySlot: slot({ taxonomyTagValues: [encoded] }) }),
    );

    expect(filters.primarySlot.taxonomyTagValues).toEqual(["immigration"]);
  });

  it("drops null and blank taxonomy tag values", () => {
    const filters = highDensityFiltersBySlot(
      emptyPackage({
        primarySlot: slot({ taxonomyTagValues: ["economy", null, "  "] }),
      }),
    );

    expect(filters.primarySlot.taxonomyTagValues).toEqual(["economy"]);
  });

  it("asks once for a ref repeated across a slot's filters", () => {
    const filters = highDensityFiltersBySlot(
      emptyPackage({
        primarySlot: slot({
          visibleSectionRefs: ["section-1", "section-1"],
        }),
      }),
    );

    expect(filters.primarySlot.sectionRefs).toEqual(["section-1"]);
  });

  it("ignores the filters on a video slot, which never backfills", () => {
    const filters = highDensityFiltersBySlot(
      emptyPackage({
        secondarySlot: slot({
          slotType: "videoCard",
          visibleSectionRefs: ["section-1"],
          taxonomyTagValues: ["economy"],
        }),
      }),
    );

    expect(filters.secondarySlot).toEqual({
      sectionRefs: [],
      topicRefs: [],
      taxonomyTagValues: [],
    });
  });

  it("ignores the filters on a slot with no slot type set", () => {
    const filters = highDensityFiltersBySlot(
      emptyPackage({
        tertiarySlot: slot({
          slotType: null,
          visibleSectionRefs: ["section-1"],
        }),
      }),
    );

    expect(filters.tertiarySlot.sectionRefs).toEqual([]);
  });
});

describe("fetchHighDensityDynamicArticles", () => {
  beforeEach(() => {
    mockSanityFetch.mockReset();
    mockSanityFetch.mockResolvedValue({ data: [] });
  });

  it("asks for nothing when no slot has filters", async () => {
    const result = await fetchHighDensityDynamicArticles(
      highDensityFiltersBySlot(emptyPackage({ primarySlot: slot({}) })),
    );

    expect(mockSanityFetch).not.toHaveBeenCalled();
    expect(result).toEqual({
      primarySlot: [],
      secondarySlot: [],
      tertiarySlot: [],
      quaternarySlot: [],
    });
  });

  it("binds a slot's refs as params rather than correlating in the query", async () => {
    await fetchHighDensityDynamicArticles(
      highDensityFiltersBySlot(
        emptyPackage({
          primarySlot: slot({
            visibleSectionRefs: ["section-1"],
            visibleTopicRefs: ["topic-2"],
          }),
        }),
      ),
    );

    expect(paramsAsked()).toEqual([
      { sectionRefs: ["section-1"], topicRefs: ["topic-2"] },
    ]);
  });

  it("skips the ref query when a slot only filters by tag", async () => {
    await fetchHighDensityDynamicArticles(
      highDensityFiltersBySlot(
        emptyPackage({
          primarySlot: slot({ taxonomyTagValues: ["economy"] }),
        }),
      ),
    );

    expect(paramsAsked()).toEqual([{ taxonomyTagValues: ["economy"] }]);
  });

  it("keys each slot's articles to that slot", async () => {
    mockSanityFetch.mockResolvedValueOnce({ data: [article("a")] });
    mockSanityFetch.mockResolvedValueOnce({ data: [article("b")] });

    const result = await fetchHighDensityDynamicArticles(
      highDensityFiltersBySlot(
        emptyPackage({
          primarySlot: slot({ visibleSectionRefs: ["section-1"] }),
          quaternarySlot: slot({ visibleSectionRefs: ["section-2"] }),
        }),
      ),
    );

    expect(result.primarySlot.map((item) => item._id)).toEqual(["a"]);
    expect(result.quaternarySlot.map((item) => item._id)).toEqual(["b"]);
    expect(result.secondarySlot).toEqual([]);
  });

  it("keeps one copy of an article matched by both refs and tags", async () => {
    mockSanityFetch.mockResolvedValueOnce({
      data: [article("shared"), article("a")],
    });
    mockSanityFetch.mockResolvedValueOnce({
      data: [article("shared"), article("b")],
    });

    const result = await fetchHighDensityDynamicArticles(
      highDensityFiltersBySlot(
        emptyPackage({
          primarySlot: slot({
            visibleSectionRefs: ["section-1"],
            taxonomyTagValues: ["economy"],
          }),
        }),
      ),
    );

    expect(result.primarySlot.map((item) => item._id)).toEqual([
      "shared",
      "a",
      "b",
    ]);
  });
});
