import {
  buildExtractSpec,
  type ExtractQuery,
  type ExtractSpec,
  type MigrationExtractOptions,
} from "@nr/wordpress-to-sanity/extract";

const AUTHOR_POST_TYPE = "guest-author";

const authorQuery = {
  filter: { postType: AUTHOR_POST_TYPE },
  uniqueByPostField: "post_name",
  select: {
    post: { columns: ["ID", "post_name"] as const },
    meta: {
      keys: [
        "cap-first_name",
        "cap-last_name",
        "cap-display_name",
        "cap-blurb",
        "cap-description",
        "cap-user_email",
        "cap-twitter",
        "cap-website",
        "display-author-archive",
      ] as const,
    },
    metaReferences: [
      {
        fromMetaKey: "author-hedcut",
        as: "headshot",
        select: {
          meta: { keys: ["_wp_attached_file"] as const },
        },
      },
      {
        fromMetaKey: "_thumbnail_id",
        as: "thumbnail",
        select: {
          meta: { keys: ["_wp_attached_file"] as const },
        },
      },
    ] as const,
  },
} satisfies ExtractQuery;

const authorSpec = {
  query: authorQuery,
} satisfies ExtractSpec;

export function extract(): MigrationExtractOptions {
  return buildExtractSpec(authorSpec);
}
