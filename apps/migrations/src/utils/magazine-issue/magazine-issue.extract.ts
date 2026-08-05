import {
  buildExtractSpec,
  type ExtractProjection,
  type ExtractQuery,
  type ExtractSpec,
  type MigrationExtractOptions,
} from "@nr/wordpress-to-sanity/extract";

const magazineIssueQuery = {
  filter: {
    postTypes: ["issue"] as const,
  },
  select: {
    post: {
      columns: [
        "ID",
        "post_type",
        "post_title",
        "post_name",
        "post_date",
      ] as const,
    },
    meta: {
      keys: [
        "publish_year",
        "_meta_title",
        "_meta_description",
        "_meta_keywords",
        "publish_date",
        "volume",
      ] as const,
    },
    taxonomy: {
      fields: ["name", "slug", "taxonomy"] as const,
    },
  },
} satisfies ExtractQuery;

const magazineIssueProjection = {
  metaResolvers: [
    {
      fromMetaKey: "cover",
      fields: [{ field: "credit" }],
      references: [
        {
          field: "image-large",
          as: "image",
          select: {
            meta: { keys: ["_wp_attached_file"] as const },
          },
        },
        {
          field: "story",
          as: "story",
          select: { post: { columns: ["post_title", "post_name"] as const } },
        },
      ],
    },
    {
      fromMetaKey: "featured-articles",
      references: [
        {
          select: { post: { columns: ["post_title", "post_name"] as const } },
        },
      ],
    },
    {
      fromMetaKey: "sections",
      references: [
        {
          field: "section",
          term: { fields: ["name", "slug", "taxonomy"] as const },
        },
      ],
    },
    {
      fromMetaKey: "articles",
      multiple: true,
      references: [
        {
          select: { post: { columns: ["post_title", "post_name"] as const } },
        },
      ],
    },
  ],
} satisfies ExtractProjection;

const magazineIssueSpec = {
  query: magazineIssueQuery,
  projection: magazineIssueProjection,
} satisfies ExtractSpec;

export function extract(): MigrationExtractOptions {
  return buildExtractSpec(magazineIssueSpec);
}
