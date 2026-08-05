export const WP_POSTS_PRIMARY_KEY_COLUMN = "ID" as const;

export const WP_POST_EXTRACT_OUTPUT_ID_KEY = "id" as const;

export const WP_PROJECTION_OUTPUT_KEY = "projection" as const;

export const WP_POSTMETA_POST_ID_COLUMN = "post_id" as const;
export const WP_POSTMETA_META_KEY_COLUMN = "meta_key" as const;
export const WP_POSTMETA_META_VALUE_COLUMN = "meta_value" as const;

export const WP_POSTS_EXTRACT_COLUMNS = [
  WP_POSTS_PRIMARY_KEY_COLUMN,
  "post_author",
  "post_date",
  "post_content",
  "post_title",
  "post_excerpt",
  "post_status",
  "post_name",
  "guid",
  "post_type",
  "post_mime_type",
] as const;

export type WpPostsExtractColumn = (typeof WP_POSTS_EXTRACT_COLUMNS)[number];

export const WP_POSTMETA_EXTRACT_COLUMNS = [
  "meta_id",
  WP_POSTMETA_POST_ID_COLUMN,
  WP_POSTMETA_META_KEY_COLUMN,
  WP_POSTMETA_META_VALUE_COLUMN,
] as const;

export type WpPostmetaExtractColumn =
  (typeof WP_POSTMETA_EXTRACT_COLUMNS)[number];

export const WP_TERMS_PRIMARY_KEY_COLUMN = "term_id" as const;

export const WP_TAXONOMY_NAME_FIELD = "taxonomy" as const;

export const WP_TAXONOMY_EXTRACT_FIELDS = [
  "term_id",
  "name",
  "slug",
  "taxonomy",
  "term_taxonomy_id",
  "parent",
  "count",
  "description",
] as const;

export type WpTaxonomyExtractField =
  (typeof WP_TAXONOMY_EXTRACT_FIELDS)[number];

export type WpTaxonomyFieldSelection =
  | readonly WpTaxonomyExtractField[]
  | Partial<Record<WpTaxonomyExtractField, boolean>>;
