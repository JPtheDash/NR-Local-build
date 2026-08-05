import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { parse } from "csv-parse/sync";

// One-off conversion of the content team's spreadsheet export into clean, checked-in
// JSON config. Re-run this (`pnpm --filter @nr/migrations convert-taxonomy-csv`)
// whenever the content team revises the CSV; the migration runtime never parses the
// CSV directly, only the generated JSON.

type TopicMappingRow = {
  oldName: string | null;
  oldSource: "Category" | "Section" | null;
  newTitle: string;
  level: "L1" | "L2";
  parentTitle: string | null;
  freeformTags: string[];
};

type SectionMappingRow = {
  oldName: string | null;
  oldSource: "Category" | "Section" | null;
  newTitle: string | null;
  deprecated: boolean;
  fallbackTopicTitle: string | null;
};

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const CSV_PATH = path.join(
  SCRIPT_DIR,
  "../data/NR - FINAL Article Categories, Sections and Tags Mapping - NEW Controlled Topic & Section Mapping.csv",
);
const TOPIC_JSON_PATH = path.join(
  SCRIPT_DIR,
  "../src/config/topic-mapping.json",
);
const SECTION_JSON_PATH = path.join(
  SCRIPT_DIR,
  "../src/config/section-mapping.json",
);

const DASH_VALUES = new Set(["", "—", "-", "--"]);
const GROUP_DIVIDER_PREFIX = "▸";
const OLD_NAME_SUFFIX_PATTERN = /^(.*?)\s*\((Category|Section)\)$/i;

function cleanCell(value: string | undefined): string {
  return (value ?? "").trim();
}

function isBlankRow(row: string[]): boolean {
  return row.every((cell) => cleanCell(cell).length === 0);
}

function isGroupDividerRow(oldNameRaw: string, newTitleRaw: string): boolean {
  return (
    cleanCell(newTitleRaw).length === 0 &&
    cleanCell(oldNameRaw).startsWith(GROUP_DIVIDER_PREFIX)
  );
}

function dashToNull(value: string): string | null {
  const cleaned = cleanCell(value);
  return DASH_VALUES.has(cleaned) ? null : cleaned;
}

function splitOldNameSuffix(raw: string): {
  name: string | null;
  source: "Category" | "Section" | null;
} {
  const cleaned = dashToNull(raw);
  if (cleaned === null) {
    return { name: null, source: null };
  }
  const match = OLD_NAME_SUFFIX_PATTERN.exec(cleaned);
  if (match === null) {
    return { name: cleaned, source: null };
  }
  return { name: match[1].trim(), source: match[2] as "Category" | "Section" };
}

function splitFreeformTags(raw: string): string[] {
  return raw
    .split(",")
    .map((tag) => cleanCell(tag))
    .filter((tag) => tag.length > 0 && !DASH_VALUES.has(tag));
}

type TableState =
  | "preamble"
  | "topics-header-pending"
  | "topics"
  | "sections-header-pending"
  | "sections"
  | "deprecated-header-pending"
  | "deprecated";

function assertConsistentTopicShape(
  seenByTitle: Map<string, Pick<TopicMappingRow, "level" | "parentTitle">>,
  row: TopicMappingRow,
): void {
  const seen = seenByTitle.get(row.newTitle);
  if (seen === undefined) {
    seenByTitle.set(row.newTitle, {
      level: row.level,
      parentTitle: row.parentTitle,
    });
    return;
  }
  if (seen.level !== row.level || seen.parentTitle !== row.parentTitle) {
    console.warn(
      `[convert-taxonomy-csv] inconsistent level/parent for topic "${row.newTitle}": ${JSON.stringify(seen)} vs ${JSON.stringify({ level: row.level, parentTitle: row.parentTitle })}`,
    );
  }
}

function parseRows(rows: string[][]): {
  topicRows: TopicMappingRow[];
  sectionRows: SectionMappingRow[];
} {
  const topicRows: TopicMappingRow[] = [];
  const sectionRows: SectionMappingRow[] = [];
  const seenTopicShapeByTitle = new Map<
    string,
    Pick<TopicMappingRow, "level" | "parentTitle">
  >();

  let state: TableState = "preamble";

  for (const row of rows) {
    const marker = cleanCell(row[0]);

    if (marker.includes("(NEW) TOPICS")) {
      state = "topics-header-pending";
      continue;
    }
    if (marker.includes("(NEW) SECTIONS")) {
      state = "sections-header-pending";
      continue;
    }
    if (marker.includes("TO BE DEPRECATED")) {
      state = "deprecated-header-pending";
      continue;
    }

    if (state === "topics-header-pending") {
      state = "topics";
      continue;
    }
    if (state === "sections-header-pending") {
      state = "sections";
      continue;
    }
    if (state === "deprecated-header-pending") {
      state = "deprecated";
      continue;
    }

    if (state === "topics") {
      if (isBlankRow(row)) continue;
      const [
        oldNameRaw,
        newTitleRaw,
        levelRaw,
        parentRaw,
        ,
        ,
        freeformTagsRaw,
      ] = row;
      if (isGroupDividerRow(oldNameRaw, newTitleRaw)) continue;
      const level = cleanCell(levelRaw);
      if (level !== "L1" && level !== "L2") {
        throw new Error(
          `Unexpected topic level "${level}" for row: ${JSON.stringify(row)}`,
        );
      }
      const { name: oldName, source: oldSource } =
        splitOldNameSuffix(oldNameRaw);
      const topicRow: TopicMappingRow = {
        oldName,
        oldSource,
        newTitle: cleanCell(newTitleRaw),
        level,
        parentTitle: dashToNull(parentRaw),
        freeformTags: splitFreeformTags(freeformTagsRaw),
      };
      assertConsistentTopicShape(seenTopicShapeByTitle, topicRow);
      topicRows.push(topicRow);
      continue;
    }

    if (state === "sections") {
      if (isBlankRow(row)) continue;
      const [oldNameRaw, newTitleRaw, , , , , fallbackTopicTitleRaw] = row;
      if (isGroupDividerRow(oldNameRaw, newTitleRaw)) continue;
      const { name: oldName, source: oldSource } =
        splitOldNameSuffix(oldNameRaw);
      sectionRows.push({
        oldName,
        oldSource,
        newTitle: dashToNull(newTitleRaw),
        deprecated: false,
        fallbackTopicTitle: dashToNull(fallbackTopicTitleRaw ?? ""),
      });
      continue;
    }

    // The deprecated table has no dedicated fallback column of its own — a
    // deprecated term never gets a "new" section, so its own "NEW Term"
    // column is repurposed to name a fallback topic instead (e.g. "U.S." ->
    // "Politics & Government"), same idea as the sections table's fallback
    // column but reusing the term column since there's nowhere else for it.
    if (state === "deprecated") {
      if (isBlankRow(row)) continue;
      const [oldNameRaw, fallbackTopicTitleRaw] = row;
      if (isGroupDividerRow(oldNameRaw, fallbackTopicTitleRaw)) continue;
      const { name: oldName, source: oldSource } =
        splitOldNameSuffix(oldNameRaw);
      sectionRows.push({
        oldName,
        oldSource,
        newTitle: null,
        deprecated: true,
        fallbackTopicTitle: dashToNull(fallbackTopicTitleRaw ?? ""),
      });
      continue;
    }
  }

  return { topicRows, sectionRows };
}

function normalizeForParentLookup(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

// The source spreadsheet isn't fully self-consistent: a handful of L2 rows'
// "NEW Topic Parent" column references the *old* legacy category name (e.g.
// "Economy & Business") or a differently-cased variant (e.g. "Law & The Courts")
// instead of the canonical new L1 title ("Capital Matters" / "Law & the Courts").
// Resolve every L2 parentTitle to its L1's canonical newTitle so downstream
// `topicDocumentId(parentTitle)` derivation always points at the L1 doc that
// actually gets created.
function resolveParentTitles(topicRows: TopicMappingRow[]): TopicMappingRow[] {
  const l1TitleByNormalizedName = new Map<string, string>();
  for (const row of topicRows) {
    if (row.level !== "L1") continue;
    l1TitleByNormalizedName.set(
      normalizeForParentLookup(row.newTitle),
      row.newTitle,
    );
    if (row.oldName !== null) {
      l1TitleByNormalizedName.set(
        normalizeForParentLookup(row.oldName),
        row.newTitle,
      );
    }
  }

  return topicRows.map((row) => {
    if (row.level !== "L2" || row.parentTitle === null) return row;
    const canonical = l1TitleByNormalizedName.get(
      normalizeForParentLookup(row.parentTitle),
    );
    if (canonical === undefined) {
      console.warn(
        `[convert-taxonomy-csv] unresolved topic parent "${row.parentTitle}" for "${row.newTitle}"`,
      );
      return row;
    }
    return { ...row, parentTitle: canonical };
  });
}

// The sections/deprecated tables' fallback topic values are free text typed
// by the content team, not validated against the Topics table — catch a
// fallback that doesn't match any real topic title (e.g. a section name typed
// in by mistake) rather than silently shipping a reference to a document that
// will never exist.
function dropInvalidFallbackTopics(
  sectionRows: SectionMappingRow[],
  topicRows: readonly TopicMappingRow[],
): SectionMappingRow[] {
  const topicTitles = new Set(topicRows.map((row) => row.newTitle));
  return sectionRows.map((row) => {
    if (
      row.fallbackTopicTitle === null ||
      topicTitles.has(row.fallbackTopicTitle)
    ) {
      return row;
    }
    console.warn(
      `[convert-taxonomy-csv] fallback topic "${row.fallbackTopicTitle}" for "${row.oldName}" does not match any topic title; dropping`,
    );
    return { ...row, fallbackTopicTitle: null };
  });
}

function main(): void {
  const csvContent = readFileSync(CSV_PATH, "utf-8");
  const rows = parse(csvContent, {
    relax_column_count: true,
  }) as string[][];
  const { topicRows: rawTopicRows, sectionRows: rawSectionRows } =
    parseRows(rows);
  const topicRows = resolveParentTitles(rawTopicRows);
  const sectionRows = dropInvalidFallbackTopics(rawSectionRows, topicRows);

  writeFileSync(TOPIC_JSON_PATH, `${JSON.stringify(topicRows, null, 2)}\n`);
  writeFileSync(SECTION_JSON_PATH, `${JSON.stringify(sectionRows, null, 2)}\n`);

  console.log(`Wrote ${topicRows.length} topic rows to ${TOPIC_JSON_PATH}`);
  console.log(
    `Wrote ${sectionRows.length} section rows to ${SECTION_JSON_PATH}`,
  );
}

main();
