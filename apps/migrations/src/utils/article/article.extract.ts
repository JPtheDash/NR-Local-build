import {
  buildExtractSpec,
  type ExtractProjection,
  type ExtractQuery,
  type ExtractSpec,
  type MigrationExtractOptions,
} from "@nr/wordpress-to-sanity/extract";

const articleQuery = {
  filter: {
    postTypes: ["blog-post", "post", "podcast", "slideshow", "video"] as const,
    order: "desc",
    orderBy: "post_date",
  },
  select: {
    post: {
      columns: [
        "ID",
        "post_type",
        "post_title",
        "post_name",
        "post_content",
        "post_date",
      ] as const,
    },
    meta: {
      keys: [
        "_meta_title",
        "_meta_description",
        "_meta_keywords",
        "_meta_social_title",
        "_meta_tweet_text",
        "post-no-index",
        "premium",
        "subtitle",
        "simplecast_episode_id",
        "simplecast_mp3_url",
        "_jw_video_id",
        "primary-category",
        "primary-section",
        "toc_weight",
        "apple_news_sections",
        "apple_news_is_preview",
        "apple_news_is_hidden",
        "apple_news_is_sponsored",
        "apple_news_pullquote",
        "apple_news_pullquote_position",
        "apple_news_api_id",
        "apple_news_api_revision",
        "apple_news_api_share_url",
        "apple_news_api_created_at",
        "apple_news_api_modified_at",
        "apple_news_article_checksum",
      ] as const,
    },
    metaReferences: [
      {
        fromMetaKey: "_thumbnail_id",
        as: "thumbnail",
        select: {
          post: { columns: ["post_excerpt"] as const },
          meta: {
            keys: [
              "_wp_attached_file",
              "credit",
              "_wp_attachment_image_alt",
            ] as const,
          },
        },
      },
      {
        // Extract-only for now: self-hosted video sources are captured so a
        // future backfill can map them once a hosting decision is made.
        // `amt_legacy_url` holds the real file URL for pre-2017 stub attachments.
        fromMetaKey: "_legacy_video_file_id",
        as: "legacyVideo",
        select: {
          meta: {
            keys: ["_wp_attached_file", "amt_legacy_url"] as const,
          },
        },
      },
      {
        fromMetaKey: "social-image",
        as: "socialImage",
        select: {
          meta: {
            keys: ["_wp_attached_file"] as const,
          },
        },
      },
      {
        fromMetaKey: "issue",
        as: "magazineIssue",
        select: {
          post: { columns: ["post_name"] as const },
        },
      },
    ] as const,
    taxonomy: { fields: ["term_id", "name", "slug", "taxonomy"] as const },
  },
} satisfies ExtractQuery;

const articleProjection = {
  metaResolvers: [
    {
      fromMetaKey: "slides",
      fields: [{ field: "caption" }],
      references: [
        {
          field: "image",
          as: "image",
          select: {
            post: { columns: ["post_excerpt"] as const },
            meta: { keys: ["_wp_attached_file", "credit"] as const },
          },
        },
      ],
    },
    {
      fromMetaKey: "video-settings",
      as: "video",
      fields: [{ field: "aniview-video-url", as: "aniviewVideoUrl" }],
    },
    {
      fromMetaKey: "social",
      as: "social",
      fields: [{ field: "tweet", as: "tweet" }],
    },
    {
      fromMetaKey: "related-posts",
      as: "relatedPosts",
      references: [
        {
          field: "related-posts",
          as: "posts",
          select: {
            post: { columns: ["post_name"] as const },
          },
        },
      ],
    },
    {
      fromMetaKey: "corner-response-to",
      as: "responseTo",
      references: [
        {
          field: "responding-to",
          select: {
            post: { columns: ["post_title", "post_name"] as const },
            taxonomy: {
              fields: ["name", "slug", "taxonomy"] as const,
              types: ["author"] as const,
            },
          },
        },
      ],
    },
  ],
} satisfies ExtractProjection;

const articleSpec = {
  query: articleQuery,
  projection: articleProjection,
} satisfies ExtractSpec;

export function extract(): MigrationExtractOptions {
  return buildExtractSpec(articleSpec);
}
