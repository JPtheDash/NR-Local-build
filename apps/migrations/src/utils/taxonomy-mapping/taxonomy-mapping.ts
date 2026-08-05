import { deriveDocumentId } from "@nr/wordpress-to-sanity/transform";

import sectionMappingConfig from "@/config/section-mapping.json";
import topicMappingFreeformTagOverrides from "@/config/topic-mapping.freeform-tags.overrides.json";
import topicMappingConfig from "@/config/topic-mapping.json";
import { SECTION_TARGET_CONFIG } from "@/utils/section/section.config";
import { TOPIC_TARGET_CONFIG } from "@/utils/topic/topic.config";

export type TopicMappingRow = {
  oldName: string | null;
  oldSource: "Category" | "Section" | null;
  newTitle: string;
  level: "L1" | "L2";
  parentTitle: string | null;
  freeformTags: string[];
};

export type SectionMappingRow = {
  oldName: string | null;
  oldSource: "Category" | "Section" | null;
  newTitle: string | null;
  deprecated: boolean;
  fallbackTopicTitle: string | null;
};

const TOPIC_ROWS = topicMappingConfig as TopicMappingRow[];
const SECTION_ROWS = sectionMappingConfig as SectionMappingRow[];

/** Strip the CSV's `" (Category)"`/`" (Section)"` annotation, then trim/collapse/lowercase. */
export function normalizeTermName(name: string): string {
  return name
    .replace(/\s*\((Category|Section)\)\s*$/i, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function topicDocumentId(title: string): string {
  return deriveDocumentId(
    TOPIC_TARGET_CONFIG.documentNamespace,
    slugify(title),
  );
}

export function sectionDocumentId(title: string): string {
  return deriveDocumentId(
    SECTION_TARGET_CONFIG.documentNamespace,
    slugify(title),
  );
}

// Ids for the pre-migration passthrough fallback: a legacy term with no row
// in the mapping doc at all (and not explicitly deprecated) is migrated
// as-is, keyed by its own WordPress slug rather than a mapped title.
export function legacyTopicDocumentId(wpSlug: string): string {
  return deriveDocumentId(TOPIC_TARGET_CONFIG.documentNamespace, wpSlug);
}

export function legacySectionDocumentId(wpSlug: string): string {
  return deriveDocumentId(SECTION_TARGET_CONFIG.documentNamespace, wpSlug);
}

export function buildTopicRowByOldCategoryName(
  rows: readonly TopicMappingRow[],
): ReadonlyMap<string, TopicMappingRow> {
  const byName = new Map<string, TopicMappingRow>();
  for (const row of rows) {
    if (row.oldName === null || row.oldSource !== "Category") continue;
    byName.set(normalizeTermName(row.oldName), row);
  }
  return byName;
}

// A handful of topic rows (Articles, Blogs, Videos, Podcasts) are
// intentionally listed as both a topic and a section, keyed by the legacy
// WordPress *section* term rather than a category — e.g. the "Videos" topic
// is reached via the "Video" section, not a "Video" category.
export function buildTopicRowByOldSectionName(
  rows: readonly TopicMappingRow[],
): ReadonlyMap<string, TopicMappingRow> {
  const byName = new Map<string, TopicMappingRow>();
  for (const row of rows) {
    if (row.oldName === null || row.oldSource !== "Section") continue;
    byName.set(normalizeTermName(row.oldName), row);
  }
  return byName;
}

// Freeform tags the content team approved directly (2026-07-20 coverage
// report) rather than through a CSV revision, kept in their own file so a
// re-run of `convert-taxonomy-csv` can't silently drop them. Each override
// row reuses its real topic row's shape (so `topicRowsByFreeformTag` results
// still carry a valid `newTitle`) with only `freeformTags` replaced.
export function buildOverrideTopicRows(
  overridesByTitle: Readonly<Record<string, readonly string[]>>,
  rows: readonly TopicMappingRow[],
): TopicMappingRow[] {
  const rowByTitle = new Map(rows.map((row) => [row.newTitle, row]));
  return Object.entries(overridesByTitle).map(([title, freeformTags]) => {
    const existing = rowByTitle.get(title);
    if (existing === undefined) {
      throw new Error(
        `Freeform tag override references unknown topic title: ${title}`,
      );
    }
    return { ...existing, freeformTags: [...freeformTags] };
  });
}

export function buildTopicRowsByFreeformTag(
  rows: readonly TopicMappingRow[],
): ReadonlyMap<string, TopicMappingRow[]> {
  const byTag = new Map<string, TopicMappingRow[]>();
  for (const row of rows) {
    for (const tag of row.freeformTags) {
      const key = normalizeTermName(tag);
      const existing = byTag.get(key);
      if (existing === undefined) {
        byTag.set(key, [row]);
        continue;
      }
      existing.push(row);
    }
  }
  return byTag;
}

// A title is only reachable via `topic.transform.ts`'s per-item pass when a
// row shares it with a *Category*-sourced oldName — that's the only taxonomy
// `topic.extract.ts` ever queries. A title reachable solely via a
// Section-sourced oldName (e.g. "Videos", from the "Video" section) would
// otherwise never get a document at all, so it's treated the same as a
// brand-new title with no legacy source.
export function buildTopicsWithoutLegacySource(
  rows: readonly TopicMappingRow[],
): TopicMappingRow[] {
  const hasCategorySourceByTitle = new Map<string, boolean>();
  for (const row of rows) {
    const hasSource = row.oldName !== null && row.oldSource === "Category";
    hasCategorySourceByTitle.set(
      row.newTitle,
      hasSource || (hasCategorySourceByTitle.get(row.newTitle) ?? false),
    );
  }

  const seenTitles = new Set<string>();
  const result: TopicMappingRow[] = [];
  for (const row of rows) {
    if (hasCategorySourceByTitle.get(row.newTitle)) continue;
    if (seenTitles.has(row.newTitle)) continue;
    seenTitles.add(row.newTitle);
    result.push(row);
  }
  return result;
}

export function buildSectionRowByOldSectionName(
  rows: readonly SectionMappingRow[],
): ReadonlyMap<string, SectionMappingRow> {
  const byName = new Map<string, SectionMappingRow>();
  for (const row of rows) {
    if (row.deprecated || row.oldSource !== "Section" || row.oldName === null) {
      continue;
    }
    byName.set(normalizeTermName(row.oldName), row);
  }
  return byName;
}

export function buildSectionsWithoutSectionTaxonomySource(
  rows: readonly SectionMappingRow[],
): SectionMappingRow[] {
  const nonDeprecated = rows.filter((row) => !row.deprecated);
  const reachableViaSectionTaxonomy = new Set(
    nonDeprecated
      .filter((row) => row.oldSource === "Section")
      .map((row) => row.newTitle),
  );

  const seenTitles = new Set<string>();
  const result: SectionMappingRow[] = [];
  for (const row of nonDeprecated) {
    if (row.newTitle === null) continue;
    if (reachableViaSectionTaxonomy.has(row.newTitle)) continue;
    if (seenTitles.has(row.newTitle)) continue;
    seenTitles.add(row.newTitle);
    result.push(row);
  }
  return result;
}

export function buildDeprecatedSectionOldNames(
  rows: readonly SectionMappingRow[],
): ReadonlySet<string> {
  const names = new Set<string>();
  for (const row of rows) {
    if (row.deprecated && row.oldSource === "Section" && row.oldName !== null) {
      names.add(normalizeTermName(row.oldName));
    }
  }
  return names;
}

// The "TO BE DEPRECATED" block also lists legacy *category* terms (e.g.
// "International", "Natural Law"); those are recorded in section-mapping.json
// alongside deprecated sections, since the conversion script doesn't split
// the deprecated block by source taxonomy. A deprecated category is dropped
// as a topic contribution by default, distinct from a category that's simply
// absent from the doc — unless it has a fallback topic, see
// `buildDeprecatedCategoryFallbackTopicTitleByOldCategoryName`.
export function buildDeprecatedCategoryOldNames(
  rows: readonly SectionMappingRow[],
): ReadonlySet<string> {
  const names = new Set<string>();
  for (const row of rows) {
    if (
      row.deprecated &&
      row.oldSource === "Category" &&
      row.oldName !== null
    ) {
      names.add(normalizeTermName(row.oldName));
    }
  }
  return names;
}

// A legacy category the doc already promotes to a section (e.g. "Cartoons",
// "Forgotten Fact Checks") is accounted for elsewhere — it should not also
// get a passthrough topic, or it'd end up with both a topic and a section
// document for the same legacy name. The CSV's "Fallback Topic Mapping"
// column names a real, already-mapped topic articles under that category
// should keep instead (e.g. "Forgotten Fact Checks" -> "Legacy Media");
// `null` when the CSV leaves it blank (e.g. "Cartoons" has no fallback).
export function buildSectionFallbackTopicTitleByOldCategoryName(
  rows: readonly SectionMappingRow[],
): ReadonlyMap<string, string | null> {
  const fallbackByName = new Map<string, string | null>();
  for (const row of rows) {
    if (
      !row.deprecated &&
      row.oldSource === "Category" &&
      row.oldName !== null
    ) {
      fallbackByName.set(
        normalizeTermName(row.oldName),
        row.fallbackTopicTitle,
      );
    }
  }
  return fallbackByName;
}

// A deprecated category term (e.g. "U.S.", "World") is dropped as a term, but
// the "TO BE DEPRECATED" table can still name a real, already-mapped topic
// its articles should keep instead of losing their topic entirely — reusing
// the "NEW Term" column since a deprecated row has no term of its own. `null`
// when the CSV leaves it blank, as for most deprecated categories.
export function buildDeprecatedCategoryFallbackTopicTitleByOldCategoryName(
  rows: readonly SectionMappingRow[],
): ReadonlyMap<string, string | null> {
  const fallbackByName = new Map<string, string | null>();
  for (const row of rows) {
    if (
      row.deprecated &&
      row.oldSource === "Category" &&
      row.oldName !== null
    ) {
      fallbackByName.set(
        normalizeTermName(row.oldName),
        row.fallbackTopicTitle,
      );
    }
  }
  return fallbackByName;
}

export const topicRowByOldCategoryName =
  buildTopicRowByOldCategoryName(TOPIC_ROWS);
export const topicRowByOldSectionName =
  buildTopicRowByOldSectionName(TOPIC_ROWS);
export const topicRowsByFreeformTag = buildTopicRowsByFreeformTag([
  ...TOPIC_ROWS,
  ...buildOverrideTopicRows(topicMappingFreeformTagOverrides, TOPIC_ROWS),
]);
export const topicsWithoutLegacySource: readonly TopicMappingRow[] =
  buildTopicsWithoutLegacySource(TOPIC_ROWS);

export const sectionRowByOldSectionName =
  buildSectionRowByOldSectionName(SECTION_ROWS);
export const sectionsWithoutSectionTaxonomySource: readonly SectionMappingRow[] =
  buildSectionsWithoutSectionTaxonomySource(SECTION_ROWS);
export const deprecatedSectionOldNames =
  buildDeprecatedSectionOldNames(SECTION_ROWS);
export const deprecatedCategoryOldNames =
  buildDeprecatedCategoryOldNames(SECTION_ROWS);
export const sectionFallbackTopicTitleByOldCategoryName =
  buildSectionFallbackTopicTitleByOldCategoryName(SECTION_ROWS);
export const deprecatedCategoryFallbackTopicTitleByOldCategoryName =
  buildDeprecatedCategoryFallbackTopicTitleByOldCategoryName(SECTION_ROWS);
