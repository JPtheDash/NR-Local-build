import type { FEED_PAGE_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";
import { stegaClean } from "next-sanity";

export type FeedPageConfig = Readonly<{
  title: string;
  subtitle?: string;
  storiesHeading: string;
  recommendedTopicsHeading: string;
  recommendedAuthorsHeading: string;
  recommendedTagsHeading: string;
}>;

type FeedPageDocument =
  NonNullable<FEED_PAGE_SETTINGS_QUERY_RESULT>["feedPage"];

// Mirrors the feedPage schema initialValues so the page still renders before
// an editor publishes a document.
const DEFAULT_CONFIG: FeedPageConfig = {
  title: "{{greeting}}, {{firstName}}",
  storiesHeading: "Stories",
  recommendedTopicsHeading: "Recommended Topics",
  recommendedAuthorsHeading: "Recommended Authors",
  recommendedTagsHeading: "Recommended Tags",
};

const cleanOr = (
  value: string | null | undefined,
  fallback: string,
): string => {
  const cleaned = stegaClean(value ?? "").trim();
  return cleaned === "" ? fallback : cleaned;
};

export function mapFeedPageConfig(document: FeedPageDocument): FeedPageConfig {
  const subtitle = stegaClean(document?.subtitle ?? "").trim();
  return {
    title: cleanOr(document?.title, DEFAULT_CONFIG.title),
    ...(subtitle ? { subtitle } : {}),
    storiesHeading: cleanOr(
      document?.storiesHeading,
      DEFAULT_CONFIG.storiesHeading,
    ),
    recommendedTopicsHeading: cleanOr(
      document?.recommendedTopicsHeading,
      DEFAULT_CONFIG.recommendedTopicsHeading,
    ),
    recommendedAuthorsHeading: cleanOr(
      document?.recommendedAuthorsHeading,
      DEFAULT_CONFIG.recommendedAuthorsHeading,
    ),
    recommendedTagsHeading: cleanOr(
      document?.recommendedTagsHeading,
      DEFAULT_CONFIG.recommendedTagsHeading,
    ),
  };
}
