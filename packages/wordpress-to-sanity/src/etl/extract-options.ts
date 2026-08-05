import type { ExtractWpPostTypeBundleOptions } from "#/db/wp-extract-posts";
import type { ExtractWpTermTaxonomyOptions } from "#/db/wp-extract-terms";

export type MigrationExtractOptions =
  ExtractWpPostTypeBundleOptions | ExtractWpTermTaxonomyOptions;

export function isTermExtractOptions(
  options: MigrationExtractOptions,
): options is ExtractWpTermTaxonomyOptions {
  return "termFields" in options;
}

export function isPostExtractOptions(
  options: MigrationExtractOptions,
): options is ExtractWpPostTypeBundleOptions {
  return !isTermExtractOptions(options);
}

// A target declares exactly one of `postType`/`postTypes`; overriding with a
// CLI-provided list must clear the singular field or the fetch layer throws.
export function withPostTypesFilter(
  options: ExtractWpPostTypeBundleOptions,
  postTypes: readonly string[] | undefined,
): ExtractWpPostTypeBundleOptions {
  if (postTypes === undefined || postTypes.length === 0) {
    return options;
  }
  return { ...options, postType: undefined, postTypes };
}
