import { describe, expect, it } from "vitest";

import {
  buildDeprecatedCategoryFallbackTopicTitleByOldCategoryName,
  buildDeprecatedCategoryOldNames,
  buildDeprecatedSectionOldNames,
  buildOverrideTopicRows,
  buildSectionFallbackTopicTitleByOldCategoryName,
  buildSectionRowByOldSectionName,
  buildSectionsWithoutSectionTaxonomySource,
  buildTopicRowByOldCategoryName,
  buildTopicRowByOldSectionName,
  buildTopicRowsByFreeformTag,
  buildTopicsWithoutLegacySource,
  normalizeTermName,
  type SectionMappingRow,
  slugify,
  type TopicMappingRow,
} from "@/utils/taxonomy-mapping/taxonomy-mapping";

const topicRow = (
  overrides: Partial<TopicMappingRow> = {},
): TopicMappingRow => ({
  oldName: null,
  oldSource: null,
  newTitle: "Congress",
  level: "L2",
  parentTitle: "Politics & Government",
  freeformTags: [],
  ...overrides,
});

const sectionRow = (
  overrides: Partial<SectionMappingRow> = {},
): SectionMappingRow => ({
  oldName: "News",
  oldSource: "Section",
  newTitle: "News",
  deprecated: false,
  fallbackTopicTitle: null,
  ...overrides,
});

describe("normalizeTermName", () => {
  it("strips a trailing (Category) annotation", () => {
    expect(normalizeTermName("Politics & Policy (Category)")).toBe(
      "politics & policy",
    );
  });

  it("strips a trailing (Section) annotation case-insensitively", () => {
    expect(normalizeTermName("News (section)")).toBe("news");
  });

  it("collapses internal whitespace and lowercases", () => {
    expect(normalizeTermName("  Law   & the  Courts  ")).toBe(
      "law & the courts",
    );
  });

  it("is a no-op for a name with no annotation", () => {
    expect(normalizeTermName("Cartoons")).toBe("cartoons");
  });
});

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("Capital Matters")).toBe("capital-matters");
  });

  it("collapses repeated separators and trims leading/trailing hyphens", () => {
    expect(slugify(" Law & the Courts! ")).toBe("law-the-courts");
  });
});

describe("buildTopicRowByOldCategoryName", () => {
  it("keys by normalized old name", () => {
    const row = topicRow({
      oldName: "White House (Category)",
      oldSource: "Category",
    });
    const map = buildTopicRowByOldCategoryName([row]);
    expect(map.get("white house")).toBe(row);
  });

  it("omits rows with no legacy old name", () => {
    const row = topicRow({ oldName: null, oldSource: null });
    const map = buildTopicRowByOldCategoryName([row]);
    expect(map.size).toBe(0);
  });

  it("omits rows sourced from a section rather than a category", () => {
    const row = topicRow({ oldName: "Video (Section)", oldSource: "Section" });
    const map = buildTopicRowByOldCategoryName([row]);
    expect(map.size).toBe(0);
  });
});

describe("buildTopicRowByOldSectionName", () => {
  it("keys by normalized old name for a section-sourced row", () => {
    const row = topicRow({ oldName: "Video (Section)", oldSource: "Section" });
    const map = buildTopicRowByOldSectionName([row]);
    expect(map.get("video")).toBe(row);
  });

  it("omits rows sourced from a category rather than a section", () => {
    const row = topicRow({
      oldName: "White House (Category)",
      oldSource: "Category",
    });
    const map = buildTopicRowByOldSectionName([row]);
    expect(map.size).toBe(0);
  });
});

describe("buildTopicRowsByFreeformTag", () => {
  it("keys by each normalized tag, supporting multiple rows per tag", () => {
    const congress = topicRow({
      newTitle: "Congress",
      freeformTags: ["Impeachment", "Congress"],
    });
    const investigations = topicRow({
      newTitle: "Investigations & Oversight",
      freeformTags: ["Impeachment", "Scandal"],
    });
    const map = buildTopicRowsByFreeformTag([congress, investigations]);
    expect(map.get("impeachment")).toEqual([congress, investigations]);
    expect(map.get("congress")).toEqual([congress]);
  });
});

describe("buildOverrideTopicRows", () => {
  it("builds a row per override title, reusing the matching row's shape with only freeformTags replaced", () => {
    const congress = topicRow({
      newTitle: "Congress",
      oldName: "Congress (Category)",
      oldSource: "Category",
      freeformTags: ["Senate"],
    });
    const rows = buildOverrideTopicRows(
      { Congress: ["Chuck Schumer", "John McCain"] },
      [congress],
    );
    expect(rows).toEqual([
      { ...congress, freeformTags: ["Chuck Schumer", "John McCain"] },
    ]);
  });

  it("throws when an override references a title with no matching row", () => {
    expect(() =>
      buildOverrideTopicRows({ "Not A Real Topic": ["Some Tag"] }, []),
    ).toThrow(/Not A Real Topic/);
  });
});

describe("buildTopicsWithoutLegacySource", () => {
  it("excludes a title when any row sharing it has a Category-sourced old name", () => {
    const rows = [
      topicRow({
        newTitle: "Capital Matters",
        oldName: "Economy & Business",
        oldSource: "Category",
      }),
      topicRow({ newTitle: "Capital Matters", oldName: null }),
    ];
    expect(buildTopicsWithoutLegacySource(rows)).toEqual([]);
  });

  it("includes a title, deduplicated, when no row sharing it has a legacy old name", () => {
    const rows = [
      topicRow({ newTitle: "Society", level: "L1", oldName: null }),
      topicRow({ newTitle: "Society", level: "L1", oldName: null }),
    ];
    const result = buildTopicsWithoutLegacySource(rows);
    expect(result).toHaveLength(1);
    expect(result[0]?.newTitle).toBe("Society");
  });

  it("includes a title reachable only via a Section-sourced old name", () => {
    const rows = [
      topicRow({
        newTitle: "Videos",
        oldName: "Video (Section)",
        oldSource: "Section",
      }),
    ];
    const result = buildTopicsWithoutLegacySource(rows);
    expect(result).toHaveLength(1);
    expect(result[0]?.newTitle).toBe("Videos");
  });
});

describe("buildSectionRowByOldSectionName", () => {
  it("keys non-deprecated Section-sourced rows by normalized old name", () => {
    const row = sectionRow({ oldName: "News", oldSource: "Section" });
    const map = buildSectionRowByOldSectionName([row]);
    expect(map.get("news")).toBe(row);
  });

  it("excludes Category-sourced rows", () => {
    const row = sectionRow({
      oldName: "Cartoons",
      oldSource: "Category",
      newTitle: "Cartoons",
    });
    const map = buildSectionRowByOldSectionName([row]);
    expect(map.size).toBe(0);
  });

  it("excludes deprecated rows even if Section-sourced", () => {
    const row = sectionRow({
      oldName: "CIA",
      oldSource: "Section",
      newTitle: null,
      deprecated: true,
    });
    const map = buildSectionRowByOldSectionName([row]);
    expect(map.size).toBe(0);
  });
});

describe("buildSectionsWithoutSectionTaxonomySource", () => {
  it("excludes a new title reachable via a Section-sourced row", () => {
    const rows = [
      sectionRow({ oldName: "News", oldSource: "Section", newTitle: "News" }),
      sectionRow({
        oldName: "News & Events",
        oldSource: "Category",
        newTitle: "News",
      }),
    ];
    expect(buildSectionsWithoutSectionTaxonomySource(rows)).toEqual([]);
  });

  it("includes a category-only new title, deduplicated", () => {
    const rows = [
      sectionRow({
        oldName: "Cartoons",
        oldSource: "Category",
        newTitle: "Cartoons",
      }),
    ];
    const result = buildSectionsWithoutSectionTaxonomySource(rows);
    expect(result).toHaveLength(1);
    expect(result[0]?.newTitle).toBe("Cartoons");
  });

  it("excludes deprecated rows", () => {
    const rows = [
      sectionRow({
        oldName: "International",
        oldSource: "Category",
        newTitle: null,
        deprecated: true,
      }),
    ];
    expect(buildSectionsWithoutSectionTaxonomySource(rows)).toEqual([]);
  });
});

describe("buildDeprecatedSectionOldNames", () => {
  it("includes only deprecated, Section-sourced old names", () => {
    const rows = [
      sectionRow({
        oldName: "CIA",
        oldSource: "Section",
        newTitle: null,
        deprecated: true,
      }),
      sectionRow({
        oldName: "Natural Law",
        oldSource: "Category",
        newTitle: null,
        deprecated: true,
      }),
      sectionRow({ oldName: "News", oldSource: "Section", newTitle: "News" }),
    ];
    const names = buildDeprecatedSectionOldNames(rows);
    expect(names.has("cia")).toBe(true);
    expect(names.has("natural law")).toBe(false);
    expect(names.has("news")).toBe(false);
  });
});

describe("buildDeprecatedCategoryOldNames", () => {
  it("includes only deprecated, Category-sourced old names", () => {
    const rows = [
      sectionRow({
        oldName: "CIA",
        oldSource: "Section",
        newTitle: null,
        deprecated: true,
      }),
      sectionRow({
        oldName: "Natural Law",
        oldSource: "Category",
        newTitle: null,
        deprecated: true,
      }),
      sectionRow({ oldName: "News", oldSource: "Section", newTitle: "News" }),
    ];
    const names = buildDeprecatedCategoryOldNames(rows);
    expect(names.has("natural law")).toBe(true);
    expect(names.has("cia")).toBe(false);
    expect(names.has("news")).toBe(false);
  });
});

describe("buildSectionFallbackTopicTitleByOldCategoryName", () => {
  it("maps a non-deprecated Category-sourced old name to its fallback topic title", () => {
    const rows = [
      sectionRow({
        oldName: "Forgotten Fact Checks",
        oldSource: "Category",
        newTitle: "Forgotten Fact Checks",
        fallbackTopicTitle: "Legacy Media",
      }),
    ];
    const map = buildSectionFallbackTopicTitleByOldCategoryName(rows);
    expect(map.get("forgotten fact checks")).toBe("Legacy Media");
  });

  it("maps to null when the CSV leaves the fallback blank", () => {
    const rows = [
      sectionRow({
        oldName: "Cartoons",
        oldSource: "Category",
        newTitle: "Cartoons",
        fallbackTopicTitle: null,
      }),
    ];
    const map = buildSectionFallbackTopicTitleByOldCategoryName(rows);
    expect(map.has("cartoons")).toBe(true);
    expect(map.get("cartoons")).toBeNull();
  });

  it("excludes Section-sourced and deprecated rows", () => {
    const rows = [
      sectionRow({ oldName: "News", oldSource: "Section", newTitle: "News" }),
      sectionRow({
        oldName: "International",
        oldSource: "Category",
        newTitle: null,
        deprecated: true,
      }),
    ];
    const map = buildSectionFallbackTopicTitleByOldCategoryName(rows);
    expect(map.size).toBe(0);
  });
});

describe("buildDeprecatedCategoryFallbackTopicTitleByOldCategoryName", () => {
  it("maps a deprecated Category-sourced old name to its fallback topic title", () => {
    const rows = [
      sectionRow({
        oldName: "World",
        oldSource: "Category",
        newTitle: null,
        deprecated: true,
        fallbackTopicTitle: "Foreign Affairs & National Security",
      }),
    ];
    const map =
      buildDeprecatedCategoryFallbackTopicTitleByOldCategoryName(rows);
    expect(map.get("world")).toBe("Foreign Affairs & National Security");
  });

  it("maps to null when the CSV leaves the fallback blank", () => {
    const rows = [
      sectionRow({
        oldName: "International",
        oldSource: "Category",
        newTitle: null,
        deprecated: true,
        fallbackTopicTitle: null,
      }),
    ];
    const map =
      buildDeprecatedCategoryFallbackTopicTitleByOldCategoryName(rows);
    expect(map.has("international")).toBe(true);
    expect(map.get("international")).toBeNull();
  });

  it("excludes Section-sourced and non-deprecated rows", () => {
    const rows = [
      sectionRow({
        oldName: "CIA",
        oldSource: "Section",
        newTitle: null,
        deprecated: true,
      }),
      sectionRow({
        oldName: "Cartoons",
        oldSource: "Category",
        newTitle: "Cartoons",
        deprecated: false,
        fallbackTopicTitle: "Politics & Government",
      }),
    ];
    const map =
      buildDeprecatedCategoryFallbackTopicTitleByOldCategoryName(rows);
    expect(map.size).toBe(0);
  });
});
