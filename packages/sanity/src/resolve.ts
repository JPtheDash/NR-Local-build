import { defineLocations } from "sanity/presentation";
import type { PresentationPluginOptions } from "sanity/presentation";

import { buildArticlePath } from "./lib/urls/build-article-path";
import type { ArticlePathInput } from "./lib/urls/build-article-path";
import { buildAuthorPath } from "./lib/urls/build-author-path";
import { buildMagazineIssuePath } from "./lib/urls/build-magazine-issue-path";
import { buildSectionPath } from "./lib/urls/build-section-path";
import { buildTopicPath } from "./lib/urls/build-topic-path";

const HOME_LOCATION = { title: "Home", href: "/" };

type ArticleLocationDoc = Readonly<{
  title?: string | null;
  slug?: string | null;
  articleType: ArticlePathInput["articleType"];
  sectionSlug?: string | null;
  podcastSeriesSlug?: string | null;
}>;

type SlugLocationDoc = Readonly<{
  title?: string | null;
  slug?: string | null;
}>;

type MagazineIssueLocationDoc = Readonly<{
  title?: string | null;
  slug?: string | null;
}>;

export const resolve: PresentationPluginOptions["resolve"] = {
  locations: {
    article: defineLocations({
      select: {
        title: "title",
        slug: "slug.current",
        articleType: "articleType",
        sectionSlug: "section.slug.current",
        podcastSeriesSlug: "podcastSeries.slug.current",
      },
      resolve: (doc: ArticleLocationDoc | null) => {
        const href = buildArticlePath({
          articleType: doc?.articleType,
          slug: doc?.slug ?? "",
          sectionSlug: doc?.sectionSlug,
          podcastSeriesSlug: doc?.podcastSeriesSlug,
        });
        return {
          locations: [
            ...(href ? [{ title: doc?.title ?? "Article", href }] : []),
            HOME_LOCATION,
          ],
        };
      },
    }),
    section: defineLocations({
      select: { title: "title", slug: "slug.current" },
      resolve: (doc: SlugLocationDoc | null) => {
        const href = buildSectionPath(doc?.slug);
        return {
          locations: [
            ...(href ? [{ title: doc?.title ?? "Section", href }] : []),
            HOME_LOCATION,
          ],
        };
      },
    }),
    person: defineLocations({
      select: { title: "displayNameByline", slug: "slug.current" },
      resolve: (doc: SlugLocationDoc | null) => {
        const href = buildAuthorPath(doc?.slug);
        return {
          locations: [
            ...(href ? [{ title: doc?.title ?? "Author", href }] : []),
            HOME_LOCATION,
          ],
        };
      },
    }),
    topic: defineLocations({
      select: { title: "title", slug: "slug.current" },
      resolve: (doc: SlugLocationDoc | null) => {
        const href = buildTopicPath(doc?.slug);
        return {
          locations: [
            ...(href ? [{ title: doc?.title ?? "Topic", href }] : []),
            HOME_LOCATION,
          ],
        };
      },
    }),
    magazineIssue: defineLocations({
      select: { title: "title", slug: "slug.current" },
      resolve: (doc: MagazineIssueLocationDoc | null) => {
        const href = buildMagazineIssuePath(doc?.slug);
        return {
          locations: [
            ...(href ? [{ title: doc?.title ?? "Magazine Issue", href }] : []),
            HOME_LOCATION,
          ],
        };
      },
    }),
  },
};
