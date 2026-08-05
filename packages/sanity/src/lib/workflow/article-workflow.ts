// Single source of truth for the article workflow path. The board and the
// edit-screen status input both resolve a document's stages through this module,
// so branching rules live in exactly one place.

export const ARTICLE_STAGE_SLUGS = {
  draft: "draft",
  review: "review",
  proof: "proof",
  scheduled: "scheduled",
  finalProduction: "final-production",
  published: "published",
} as const;

export type ArticleStageSlug =
  (typeof ARTICLE_STAGE_SLUGS)[keyof typeof ARTICLE_STAGE_SLUGS];

export type ArticleWorkflowInput = {
  sectionRequiresProof: boolean | null | undefined;
  isForFastTrack: boolean | null | undefined;
};

// Stages vary by urgency and the article's section only:
//   - a scheduled article adds the Scheduled stage (dropped when FastTrack)
//   - a section flagged `requiresProof` adds the Proof copy-edit pass, which
//     follows Scheduled so producers proof against the locked-in publish slot
// Order matches the workflow.definition catalog.
export const resolveArticleStageSlugs = ({
  sectionRequiresProof,
  isForFastTrack,
}: ArticleWorkflowInput): ArticleStageSlug[] => {
  const path: ArticleStageSlug[] = [
    ARTICLE_STAGE_SLUGS.draft,
    ARTICLE_STAGE_SLUGS.review,
  ];
  if (!isForFastTrack) {
    path.push(ARTICLE_STAGE_SLUGS.scheduled);
  }
  if (sectionRequiresProof) {
    path.push(ARTICLE_STAGE_SLUGS.proof);
  }
  path.push(ARTICLE_STAGE_SLUGS.finalProduction, ARTICLE_STAGE_SLUGS.published);
  return path;
};

export const isArticleStageOnPath = (
  slug: string,
  input: ArticleWorkflowInput,
): boolean => (resolveArticleStageSlugs(input) as string[]).includes(slug);

// The stage immediately after `currentSlug` on the document's path, or null at
// the end of the path. Used by the edit-screen "Advance" control.
export const nextArticleStageSlug = (
  currentSlug: string | null | undefined,
  input: ArticleWorkflowInput,
): ArticleStageSlug | null => {
  const path = resolveArticleStageSlugs(input);
  const index = currentSlug ? (path as string[]).indexOf(currentSlug) : -1;
  if (index === -1) {
    // Not yet on the path (e.g. a brand-new article): start at the first stage.
    return path[0] ?? null;
  }
  return path[index + 1] ?? null;
};

// The stage immediately before `currentSlug` on the document's path, or null at
// the start. Used by the edit-screen "Send back" control.
export const previousArticleStageSlug = (
  currentSlug: string | null | undefined,
  input: ArticleWorkflowInput,
): ArticleStageSlug | null => {
  const path = resolveArticleStageSlugs(input);
  const index = currentSlug ? (path as string[]).indexOf(currentSlug) : -1;
  if (index <= 0) {
    return null;
  }
  return path[index - 1] ?? null;
};
