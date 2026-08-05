import {
  parsePostmetaKeySelection,
  parsePostsColumnSelection,
  parseTaxonomyFieldSelection,
  parseTaxonomyNameSelection,
} from "#/db/wp-extract-column-allowlist";
import type {
  ParsedResolverReference,
  ParsedWpMetaResolver,
  WpMetaResolverConfig,
  WpResolverReference,
} from "#/db/wp-meta-resolver-types";
import {
  WP_POSTMETA_META_KEY_COLUMN,
  WP_POSTMETA_META_VALUE_COLUMN,
  WP_POST_EXTRACT_OUTPUT_ID_KEY,
  WP_PROJECTION_OUTPUT_KEY,
  WP_TAXONOMY_NAME_FIELD,
  type WpPostsExtractColumn,
  type WpTaxonomyExtractField,
} from "#/db/wp-extract-columns";
import type { WpExtractItem, WpPostExtractItem } from "#/db/wp-extract-output";
import {
  buildWpNestedExtractItem,
  buildWpTermRecord,
  isPostExtractItem,
} from "#/db/wp-extract-output";
import {
  normalizePhpParsedList,
  parsePhpSerializedMetaValue,
} from "#/db/wp-php-unserialize";
import { parseMetaValueToPostId } from "#/db/wp-extract-post-ref";

type WpExtractRow = Readonly<Record<string, unknown>>;

function assertNonEmptyResolverString(name: string, value: string): void {
  if (value.length === 0) {
    throw new Error(`metaResolvers.${name} must be a non-empty string`);
  }
}

function metaValueFromRows(
  postmetaRows: readonly WpExtractRow[],
  sourceMetaKey: string,
): unknown {
  for (const row of postmetaRows) {
    if (row[WP_POSTMETA_META_KEY_COLUMN] === sourceMetaKey) {
      return row[WP_POSTMETA_META_VALUE_COLUMN];
    }
  }
  return undefined;
}

function allMetaValuesFromRows(
  postmetaRows: readonly WpExtractRow[],
  sourceMetaKey: string,
): unknown[] {
  const values: unknown[] = [];
  for (const row of postmetaRows) {
    if (row[WP_POSTMETA_META_KEY_COLUMN] === sourceMetaKey) {
      values.push(row[WP_POSTMETA_META_VALUE_COLUMN]);
    }
  }
  return values;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Falsy values are treated as absent (PHP-style: false, 0, "", "0", null, undefined). */
function isMeaningfulValue(value: unknown): boolean {
  if (value === undefined || value === null || value === false || value === 0) {
    return false;
  }
  if (typeof value === "string") {
    return value !== "" && value !== "0";
  }
  return true;
}

/**
 * The decoded entry sources for a resolver. With `multiple`, every matching row
 * is one source (raw scalar values are not serialized, so fall back to the raw
 * value). Otherwise the single value is decoded: a list yields its elements, a
 * single object yields itself.
 */
function entrySourcesForResolver(
  postmetaRows: readonly WpExtractRow[],
  resolver: ParsedWpMetaResolver,
): { isList: boolean; sources: readonly unknown[] } {
  if (resolver.multiple) {
    const sources = allMetaValuesFromRows(
      postmetaRows,
      resolver.sourceMetaKey,
    ).map((raw) => parsePhpSerializedMetaValue(raw) ?? raw);
    return { isList: true, sources };
  }
  const parsed = parsePhpSerializedMetaValue(
    metaValueFromRows(postmetaRows, resolver.sourceMetaKey),
  );
  const list = normalizePhpParsedList(parsed);
  if (list !== undefined) {
    return { isList: true, sources: list };
  }
  if (isPlainObject(parsed)) {
    return { isList: false, sources: [parsed] };
  }
  return { isList: false, sources: [] };
}

/** The value a reference reads from a decoded source — the named field, or the source itself. */
function referenceValue(
  source: unknown,
  reference: ParsedResolverReference,
): unknown {
  if (reference.field === undefined) {
    return source;
  }
  return isPlainObject(source) ? source[reference.field] : undefined;
}

function parseResolverReference(
  reference: WpResolverReference,
): ParsedResolverReference {
  if (reference.field !== undefined) {
    assertNonEmptyResolverString("reference.field", reference.field);
  }
  const isTerm = reference.term !== undefined;
  if (isTerm && reference.select !== undefined) {
    throw new Error(
      "metaResolvers reference cannot set both `term` and `select` (a reference resolves either a term or a post)",
    );
  }
  const includeReferenceTaxonomy = reference.select?.taxonomy !== undefined;
  return {
    ...(reference.field !== undefined ? { field: reference.field } : {}),
    ...(reference.as !== undefined ? { as: reference.as } : {}),
    isTerm,
    termFields: isTerm
      ? parseTaxonomyFieldSelection(reference.term?.fields)
      : undefined,
    postColumns: parsePostsColumnSelection(reference.select?.post?.columns),
    includeReferenceMeta: reference.select?.meta !== undefined,
    metaKeys: parsePostmetaKeySelection(reference.select?.meta?.keys),
    includeReferenceTaxonomy,
    taxonomyFields: includeReferenceTaxonomy
      ? parseTaxonomyFieldSelection(reference.select?.taxonomy?.fields)
      : undefined,
    taxonomyNames: includeReferenceTaxonomy
      ? parseTaxonomyNameSelection(reference.select?.taxonomy?.types)
      : undefined,
  };
}

export function parseMetaResolverConfigs(
  metaResolvers: readonly WpMetaResolverConfig[] | undefined,
): readonly ParsedWpMetaResolver[] {
  if (metaResolvers === undefined || metaResolvers.length === 0) {
    return [];
  }
  const outputKeys = new Set<string>();
  const sourceMetaKeys = new Set<string>();
  const parsed: ParsedWpMetaResolver[] = [];

  for (const resolver of metaResolvers) {
    assertNonEmptyResolverString("fromMetaKey", resolver.fromMetaKey);
    const sourceMetaKey = resolver.fromMetaKey;
    const outputKey = resolver.as ?? sourceMetaKey;
    assertNonEmptyResolverString("as", outputKey);
    if (outputKeys.has(outputKey)) {
      throw new Error(`Duplicate metaResolvers.as "${outputKey}"`);
    }
    if (sourceMetaKeys.has(sourceMetaKey)) {
      throw new Error(`Duplicate metaResolvers.fromMetaKey "${sourceMetaKey}"`);
    }
    outputKeys.add(outputKey);
    sourceMetaKeys.add(sourceMetaKey);

    const fields = (resolver.fields ?? []).map((field) => {
      assertNonEmptyResolverString("fields.field", field.field);
      return { field: field.field, as: field.as ?? field.field };
    });
    const references = (resolver.references ?? []).map(parseResolverReference);
    if (fields.length === 0 && references.length === 0) {
      throw new Error(
        `metaResolvers "${outputKey}" requires at least one field or reference`,
      );
    }
    // Output keys are required when an entry holds more than one projected value.
    const collapses = fields.length === 0 && references.length === 1;
    if (!collapses) {
      for (const reference of references) {
        if (reference.as === undefined) {
          throw new Error(
            `metaResolvers "${outputKey}" reference needs an "as" (or a "field" to default from)`,
          );
        }
      }
    }
    parsed.push({
      sourceMetaKey,
      outputKey,
      multiple: resolver.multiple ?? false,
      fields,
      references,
    });
  }

  return parsed;
}
export function mergeMetaResolverSourceMetaKeysForParentFetch(
  baseMetaKeys: readonly string[] | undefined,
  metaResolvers: readonly ParsedWpMetaResolver[],
): readonly string[] | undefined {
  if (metaResolvers.length === 0) {
    return baseMetaKeys;
  }
  if (baseMetaKeys === undefined) {
    return undefined;
  }
  const seen = new Set<string>(baseMetaKeys);
  const merged = [...baseMetaKeys];
  for (const resolver of metaResolvers) {
    if (!seen.has(resolver.sourceMetaKey)) {
      seen.add(resolver.sourceMetaKey);
      merged.push(resolver.sourceMetaKey);
    }
  }
  return merged;
}

function collectIdsFromSource(
  source: unknown,
  references: readonly ParsedResolverReference[],
  ids: Set<number>,
): void {
  for (const reference of references) {
    const value = referenceValue(source, reference);
    // The value may be one ID or a list of IDs; a PHP list can decode to a
    // numeric-keyed object rather than a JS array, so normalize it.
    const list = normalizePhpParsedList(value);
    const candidates = list ?? [value];
    for (const candidate of candidates) {
      const referencedId = parseMetaValueToPostId(candidate);
      if (referencedId !== undefined) {
        ids.add(referencedId);
      }
    }
  }
}
function collectIdsFromResolvers(
  postmetaByPostId: ReadonlyMap<number, readonly WpExtractRow[]>,
  parentPostIds: readonly number[],
  metaResolvers: readonly ParsedWpMetaResolver[],
  selectReferences: (
    references: readonly ParsedResolverReference[],
  ) => readonly ParsedResolverReference[],
): number[] {
  const ids = new Set<number>();
  for (const resolver of metaResolvers) {
    const references = selectReferences(resolver.references);
    if (references.length === 0) {
      continue;
    }
    for (const parentPostId of parentPostIds) {
      const rows = postmetaByPostId.get(parentPostId) ?? [];
      const { sources } = entrySourcesForResolver(rows, resolver);
      for (const source of sources) {
        collectIdsFromSource(source, references, ids);
      }
    }
  }
  return [...ids].sort((a, b) => a - b);
}
export function collectReferencedIdsFromMetaResolvers(
  postmetaByPostId: ReadonlyMap<number, readonly WpExtractRow[]>,
  parentPostIds: readonly number[],
  metaResolvers: readonly ParsedWpMetaResolver[],
): number[] {
  return collectIdsFromResolvers(
    postmetaByPostId,
    parentPostIds,
    metaResolvers,
    (references) => references.filter((reference) => !reference.isTerm),
  );
}
export function collectReferencedTermIdsFromMetaResolvers(
  postmetaByPostId: ReadonlyMap<number, readonly WpExtractRow[]>,
  parentPostIds: readonly number[],
  metaResolvers: readonly ParsedWpMetaResolver[],
): number[] {
  return collectIdsFromResolvers(
    postmetaByPostId,
    parentPostIds,
    metaResolvers,
    (references) => references.filter((reference) => reference.isTerm),
  );
}

/** Post references only — `postColumns`/meta/taxonomy options apply to wp_posts resolution. */
function allReferences(
  metaResolvers: readonly ParsedWpMetaResolver[],
): readonly ParsedResolverReference[] {
  return metaResolvers
    .flatMap((resolver) => resolver.references)
    .filter((reference) => !reference.isTerm);
}
function allTermReferences(
  metaResolvers: readonly ParsedWpMetaResolver[],
): readonly ParsedResolverReference[] {
  return metaResolvers
    .flatMap((resolver) => resolver.references)
    .filter((reference) => reference.isTerm);
}
export function metaResolversIncludeTermReference(
  metaResolvers: readonly ParsedWpMetaResolver[],
): boolean {
  return allTermReferences(metaResolvers).length > 0;
}
export function unionTermFieldsFromMetaResolvers(
  metaResolvers: readonly ParsedWpMetaResolver[],
): readonly WpTaxonomyExtractField[] | undefined {
  const fields = new Set<WpTaxonomyExtractField>();
  let anyTerm = false;
  for (const reference of allTermReferences(metaResolvers)) {
    if (reference.termFields === undefined) {
      continue;
    }
    anyTerm = true;
    for (const field of reference.termFields) {
      fields.add(field);
    }
  }
  if (!anyTerm) {
    return undefined;
  }
  return [...fields];
}
export function unionPostColumnsFromMetaResolvers(
  metaResolvers: readonly ParsedWpMetaResolver[],
): readonly WpPostsExtractColumn[] {
  const seen = new Set<WpPostsExtractColumn>();
  const union: WpPostsExtractColumn[] = [];
  for (const reference of allReferences(metaResolvers)) {
    for (const column of reference.postColumns) {
      if (!seen.has(column)) {
        seen.add(column);
        union.push(column);
      }
    }
  }
  return union;
}
export function metaResolversIncludeReferenceMeta(
  metaResolvers: readonly ParsedWpMetaResolver[],
): boolean {
  return allReferences(metaResolvers).some(
    (reference) => reference.includeReferenceMeta,
  );
}
export function metaResolversIncludeReferenceTaxonomy(
  metaResolvers: readonly ParsedWpMetaResolver[],
): boolean {
  return allReferences(metaResolvers).some(
    (reference) => reference.includeReferenceTaxonomy,
  );
}
export function unionTaxonomyFieldsFromMetaResolvers(
  metaResolvers: readonly ParsedWpMetaResolver[],
): readonly WpTaxonomyExtractField[] | undefined {
  const fields = new Set<WpTaxonomyExtractField>();
  let anyTaxonomy = false;
  for (const reference of allReferences(metaResolvers)) {
    if (reference.taxonomyFields === undefined) {
      continue;
    }
    anyTaxonomy = true;
    for (const field of reference.taxonomyFields) {
      fields.add(field);
    }
    // The taxonomy column drives per-reference name filtering at projection.
    if (reference.taxonomyNames !== undefined) {
      fields.add(WP_TAXONOMY_NAME_FIELD);
    }
  }
  if (!anyTaxonomy) {
    return undefined;
  }
  return [...fields];
}
export function unionTaxonomyNamesFromMetaResolvers(
  metaResolvers: readonly ParsedWpMetaResolver[],
): readonly string[] | undefined {
  const names = new Set<string>();
  let anyRestricted = false;
  for (const reference of allReferences(metaResolvers)) {
    if (!reference.includeReferenceTaxonomy) {
      continue;
    }
    if (reference.taxonomyNames === undefined) {
      return undefined;
    }
    anyRestricted = true;
    for (const name of reference.taxonomyNames) {
      names.add(name);
    }
  }
  if (!anyRestricted) {
    return undefined;
  }
  return [...names];
}
export function unionMetaKeysFromMetaResolvers(
  metaResolvers: readonly ParsedWpMetaResolver[],
): readonly string[] | undefined {
  const keys = new Set<string>();
  let anyRestricted = false;
  for (const reference of allReferences(metaResolvers)) {
    if (reference.metaKeys === undefined) {
      continue;
    }
    anyRestricted = true;
    for (const key of reference.metaKeys) {
      keys.add(key);
    }
  }
  if (!anyRestricted) {
    return undefined;
  }
  return [...keys].sort();
}

type ResolveContext = {
  postsById: ReadonlyMap<number, WpExtractRow>;
  postmetaByPostId: ReadonlyMap<number, readonly WpExtractRow[]>;
  taxonomyByPostId: ReadonlyMap<number, readonly WpExtractRow[]>;
  termsById: ReadonlyMap<number, WpExtractRow>;
};

/** Resolve a single ID to a nested post item, or a term record when the reference is a term reference. */
function resolveOneId(
  id: number,
  reference: ParsedResolverReference,
  ctx: ResolveContext,
): Record<string, unknown> | undefined {
  if (reference.isTerm) {
    const termRow = ctx.termsById.get(id);
    if (termRow === undefined) {
      return undefined;
    }
    return buildWpTermRecord(termRow, reference.termFields ?? []);
  }
  return buildWpNestedExtractItem({
    postId: id,
    postsById: ctx.postsById,
    postmetaByPostId: ctx.postmetaByPostId,
    includePost: reference.postColumns.length > 0,
    postColumns: reference.postColumns,
    includeMeta: reference.includeReferenceMeta,
    metaKeys: reference.metaKeys,
    includeTaxonomy: reference.includeReferenceTaxonomy,
    taxonomyFields: reference.taxonomyFields,
    taxonomyNames: reference.taxonomyNames,
    taxonomyByPostId: ctx.taxonomyByPostId,
  });
}

/** Resolve a reference's value(s): a single ID → one item; an array of IDs → array of items. */
function resolveReference(
  source: unknown,
  reference: ParsedResolverReference,
  ctx: ResolveContext,
): Record<string, unknown> | Record<string, unknown>[] | undefined {
  const value = referenceValue(source, reference);
  // A PHP list of IDs can decode to a numeric-keyed object rather than a JS
  // array; normalize so both shapes resolve to an array of items.
  const list = normalizePhpParsedList(value);
  if (list !== undefined) {
    const items: Record<string, unknown>[] = [];
    for (const candidate of list) {
      const id = parseMetaValueToPostId(candidate);
      if (id === undefined) {
        continue;
      }
      const resolved = resolveOneId(id, reference, ctx);
      if (resolved !== undefined) {
        items.push(resolved);
      }
    }
    return items.length > 0 ? items : undefined;
  }
  const id = parseMetaValueToPostId(value);
  if (id === undefined) {
    return undefined;
  }
  return resolveOneId(id, reference, ctx);
}

/**
 * Project one decoded entry source. A resolver with a single reference and no
 * fields collapses to the resolved item(s) directly; otherwise picked scalar
 * fields and each reference (under its `as`) are combined into one object.
 */
function buildResolverEntry(
  source: unknown,
  resolver: ParsedWpMetaResolver,
  ctx: ResolveContext,
): Record<string, unknown> | Record<string, unknown>[] | undefined {
  if (resolver.fields.length === 0 && resolver.references.length === 1) {
    return resolveReference(source, resolver.references[0]!, ctx);
  }
  const out: Record<string, unknown> = {};
  if (isPlainObject(source)) {
    for (const field of resolver.fields) {
      const value = source[field.field];
      if (isMeaningfulValue(value)) {
        out[field.as] = value;
      }
    }
  }
  for (const reference of resolver.references) {
    const resolved = resolveReference(source, reference, ctx);
    if (resolved !== undefined && reference.as !== undefined) {
      out[reference.as] = resolved;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function applyMetaResolver(
  item: WpPostExtractItem,
  parentPostmetaRows: readonly WpExtractRow[],
  resolver: ParsedWpMetaResolver,
  ctx: ResolveContext,
): void {
  const { isList, sources } = entrySourcesForResolver(
    parentPostmetaRows,
    resolver,
  );
  const entries = sources
    .map((source) => buildResolverEntry(source, resolver, ctx))
    .filter((entry) => entry !== undefined);
  if (entries.length === 0) {
    return;
  }
  const group = (item[WP_PROJECTION_OUTPUT_KEY] ??= {}) as Record<
    string,
    unknown
  >;
  group[resolver.outputKey] = isList ? entries : entries[0];
}
export function applyMetaResolversToOutput(
  output: { items: readonly WpExtractItem[] },
  postmetaByPostId: ReadonlyMap<number, readonly WpExtractRow[]>,
  metaResolvers: readonly ParsedWpMetaResolver[],
  postsById: ReadonlyMap<number, WpExtractRow>,
  postmetaByPostIdForAttachments: ReadonlyMap<number, readonly WpExtractRow[]>,
  taxonomyByPostIdForAttachments: ReadonlyMap<number, readonly WpExtractRow[]>,
  termsById: ReadonlyMap<number, WpExtractRow>,
): void {
  const ctx: ResolveContext = {
    postsById,
    postmetaByPostId: postmetaByPostIdForAttachments,
    taxonomyByPostId: taxonomyByPostIdForAttachments,
    termsById,
  };
  for (const item of output.items) {
    if (!isPostExtractItem(item)) {
      continue;
    }
    const rawId = item.post[WP_POST_EXTRACT_OUTPUT_ID_KEY];
    const postId =
      typeof rawId === "number"
        ? rawId
        : typeof rawId === "string"
          ? Number.parseInt(rawId, 10)
          : Number.NaN;
    if (!Number.isFinite(postId)) {
      continue;
    }
    const parentPostmetaRows = postmetaByPostId.get(postId) ?? [];
    for (const resolver of metaResolvers) {
      applyMetaResolver(item, parentPostmetaRows, resolver, ctx);
    }
  }
}
