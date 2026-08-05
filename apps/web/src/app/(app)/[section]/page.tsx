import { initServerI18next } from "next-i18next/server";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ExpandableHubPageContent } from "@/components/ExpandableHubPage/ExpandableHubPageContent";
import {
  isExpandableSectionLayout,
  mapExpandableHubCardPackage,
} from "@/components/ExpandableHubPage/map-expandable-hub";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { SectionHubPageContent } from "@/components/SectionHubPage/SectionHubPageContent";
import i18nConfig from "@/lib/i18n/config";
import { fetchSectionAuthorsPage } from "@/lib/section-authors/section-authors";
import { fetchAuthorLatestArticles } from "@/sanity/author-latest-articles";
import { getSectionHub } from "@/sanity/get-section-hub";
import { HUB_SLUG_SENTINEL } from "@/sanity/hub-slug-sentinel";
import { sanityImageToProps } from "@/sanity/image";
import type { RequestFetchOptions } from "@/sanity/live";
import { getRequestFetchOptions } from "@/sanity/live";
import { featuredAuthorIds } from "@/sanity/map-author-content-package";
import {
  mapCuratedSectionAuthors,
  mergeSectionAuthors,
} from "@/sanity/map-section-authors";
import { mapSectionHeader } from "@/sanity/map-section-header";
import { mapNewsletter } from "@/sanity/map-topic-content-package";

import type { Metadata } from "next";

initServerI18next(i18nConfig);

type Props = Readonly<{
  params: Promise<{ section: string }>;
}>;

export function generateStaticParams() {
  return [{ section: HUB_SLUG_SENTINEL }]; // Required to allow static generation without <Suspense>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section: slug } = await params;
  const data = await getSectionHub(slug, {
    perspective: "published",
    stega: false,
  });
  if (!data?.section) {
    return {};
  }

  const { title, description } = data.section;
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
  };
}

export default async function SectionHubPage({ params }: Props) {
  const { isEnabled: isDraftMode } = await draftMode();
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        {isDraftMode ? (
          <Suspense fallback={null}>
            <DraftSectionHub params={params} />
          </Suspense>
        ) : (
          <PublishedSectionHub params={params} />
        )}
      </main>
    </>
  );
}

async function PublishedSectionHub({ params }: Pick<Props, "params">) {
  const { section: slug } = await params;
  return <CachedSectionHub perspective="published" slug={slug} stega={false} />;
}

async function DraftSectionHub({ params }: Pick<Props, "params">) {
  const [{ section: slug }, { perspective, stega }] = await Promise.all([
    params,
    getRequestFetchOptions(),
  ]);
  return (
    <CachedSectionHub perspective={perspective} slug={slug} stega={stega} />
  );
}

/**
 * Deliberately not wrapped in <Suspense> on the published path: streaming the
 * shell first commits a 200 before the lookup resolves, which turns an unknown
 * slug into a soft 404. Both fetches below are cached, so no boundary is needed.
 */
async function CachedSectionHub({
  slug,
  perspective,
  stega,
}: RequestFetchOptions & Readonly<{ slug: string }>) {
  const data = await getSectionHub(slug, { perspective, stega });
  if (!data?.section) {
    notFound();
  }

  const { section } = data;
  if (isExpandableSectionLayout(section.layout)) {
    return (
      <ExpandableHubPageContent
        cardPackage={mapExpandableHubCardPackage(
          section.curatedHeroArticles,
          section.latestArticles,
        )}
        header={mapSectionHeader(section)}
        railNewsletter={
          mapNewsletter(section.newsletter, sanityImageToProps) ?? undefined
        }
        scope={{ type: "section", id: section._id }}
      />
    );
  }

  const [authorsPage, curatedArticles] = await Promise.all([
    fetchSectionAuthorsPage(section._id, 0),
    fetchAuthorLatestArticles(featuredAuthorIds(section.curatedAuthors)),
  ]);
  const authors = mergeSectionAuthors(
    mapCuratedSectionAuthors(
      section.curatedAuthors,
      curatedArticles,
      sanityImageToProps,
    ),
    authorsPage.authors,
  );

  return (
    <SectionHubPageContent
      authors={authors}
      hasMoreAuthors={authorsPage.hasMore}
      section={section}
    />
  );
}
