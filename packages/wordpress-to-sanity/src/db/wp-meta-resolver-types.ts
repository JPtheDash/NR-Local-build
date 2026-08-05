import type {
  WpPostsColumnSelection,
  WpTaxonomyFieldSelection,
} from "#/db/wp-extract-column-allowlist";
import type {
  WpPostsExtractColumn,
  WpTaxonomyExtractField,
} from "#/db/wp-extract-columns";

/**
 * A decoded value that is a post ID — or an array of post IDs — resolved to a
 * nested `{ post, meta, taxonomy }` item (or an array of them).
 */
export type WpResolverReference = {
  /**
   * Decoded key whose value holds the post ID(s). Omit when the decoded value
   * is the ID itself (e.g. a list of bare post IDs, or one ID per repeated row).
   */
  field?: string;
  /** Output property for the resolved item; defaults to `field`. Required when the resolver has other fields/references. */
  as?: string;
  /** Resolve the ID(s) as a **post** (wp_posts). Omitted → no post columns / no meta / no taxonomy. Mutually exclusive with `term`. */
  select?: {
    post?: { columns?: WpPostsColumnSelection };
    meta?: { keys?: readonly string[] };
    taxonomy?: {
      fields?: WpTaxonomyFieldSelection;
      /** Omitted → all taxonomies. Restricts to terms in these taxonomy types (e.g. `category`, `post_tag`). */
      types?: readonly string[];
    };
  };
  /** Resolve the ID(s) as a **taxonomy term** (wp_terms by `term_id`) instead of a post. Mutually exclusive with `select`. */
  term?: {
    /** Omitted → all allowlisted term fields. */
    fields?: WpTaxonomyFieldSelection;
  };
};

/**
 * Decode a serialized postmeta value and project it onto the item. The decoded
 * shape decides the output — a list (sequential array) yields an array of
 * entries, a single object yields one flat object. `fields` picks scalar keys
 * (renamed via `as`; falsy values skipped) and `references` resolve keys whose
 * values are post ID(s). At least one of `fields` / `references` is required.
 *
 * A reference's value may be a single ID or an array of IDs (→ array of nested
 * items), and a reference with no `field` resolves the decoded value itself.
 */
export type WpMetaResolverConfig = {
  /** Parent postmeta key to read the serialized value from. */
  fromMetaKey: string;
  /** Property written onto the item; defaults to `fromMetaKey`. */
  as?: string;
  /**
   * Read EVERY postmeta row with `fromMetaKey` (WordPress stores repeated meta
   * as multiple rows), not just the first. Each row's value is one entry and
   * the output is always an array.
   */
  multiple?: boolean;
  /** Scalar keys picked from each decoded object; `as` defaults to `field`. */
  fields?: readonly {
    field: string;
    as?: string;
  }[];
  /** One or more decoded keys whose values are post ID(s), each resolved to a nested item. */
  references?: readonly WpResolverReference[];
};

export type ParsedResolverReference = {
  field?: string;
  as?: string;
  /** When true, IDs resolve to taxonomy terms (wp_terms) rather than posts. */
  isTerm: boolean;
  termFields: readonly WpTaxonomyExtractField[] | undefined;
  postColumns: readonly WpPostsExtractColumn[];
  includeReferenceMeta: boolean;
  metaKeys: readonly string[] | undefined;
  includeReferenceTaxonomy: boolean;
  taxonomyFields: readonly WpTaxonomyExtractField[] | undefined;
  taxonomyNames: readonly string[] | undefined;
};

export type ParsedWpMetaResolver = {
  sourceMetaKey: string;
  outputKey: string;
  multiple: boolean;
  fields: readonly { field: string; as: string }[];
  references: readonly ParsedResolverReference[];
};
