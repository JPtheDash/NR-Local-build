export const WP_POSTS = "wp_posts" as const;

export const WP_POSTMETA = "wp_postmeta" as const;

export const WP_TERMS = "wp_terms" as const;

export const WP_TERM_RELATIONSHIPS = "wp_term_relationships" as const;

export const WP_TERM_TAXONOMY = "wp_term_taxonomy" as const;

export const WP_TAXONOMY_EXTRACT_LABEL =
  `${WP_TERMS}/${WP_TERM_TAXONOMY}` as const;
