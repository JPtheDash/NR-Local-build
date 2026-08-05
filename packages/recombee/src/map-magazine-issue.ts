import type { MAGAZINE_ISSUE_SYNC_QUERY_RESULT } from "@nr/sanity/types";

import { emptyItemValues } from "./item-values";
import type { ItemValues } from "./item-values";
import { compact } from "./map-helpers";

export type MagazineIssueSync = NonNullable<MAGAZINE_ISSUE_SYNC_QUERY_RESULT>;

export const mapMagazineIssueToItemValues = (
  issue: MagazineIssueSync,
): ItemValues => ({
  ...emptyItemValues(),
  cmsContentType: "magazineIssue",
  title: issue.title,
  // A magazine issue has no slug and no standalone public route yet, so it
  // carries no url until one exists.
  url: null,
  image: issue.imageUrl,
  summaryDek: issue.summaryDek,
  // Cover date is the issue's recency signal; falls back to creation time.
  published: issue.coverDate ?? issue._createdAt,
  volume: issue.volume,
  issueNumber: issue.issueNumber,
  featuredArticleIds: compact(issue.featuredArticleIds),
  active: true,
  updatedAt: issue._updatedAt,
});
