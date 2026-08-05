import { initServerI18next } from "next-i18next/server";
import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { stegaClean } from "next-sanity";
import { Suspense } from "react";

import { ExpandableHubPageContent } from "@/components/ExpandableHubPage/ExpandableHubPageContent";
import {
  isSectionPresentedTopic,
  mapExpandableHubCardPackage,
  mapTopicSeriesHeader,
} from "@/components/ExpandableHubPage/map-expandable-hub";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { TopicHubPageSections } from "@/components/TopicHubPage/TopicHubPageSections";
import { mapTopicSideRailNewsletter } from "@/components/TopicHubPage/map-topic-newsletters";
import i18nConfig from "@/lib/i18n/config";
import { getTopicHub } from "@/sanity/get-topic-hub";
import { HUB_SLUG_SENTINEL } from "@/sanity/hub-slug-sentinel";
import type { RequestFetchOptions } from "@/sanity/live";
import { getRequestFetchOptions } from "@/sanity/live";

import type { Metadata } from "next";

initServerI18next(i18nConfig);

type Props = Readonly<{
  params: Promise<{ slug: string }>;
}>;

export function generateStaticParams() {
  return [{ slug: HUB_SLUG_SENTINEL }]; // Required to allow static generation without <Suspense>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (slug === HUB_SLUG_SENTINEL) {
    return {};
  }

  const data = await getTopicHub(slug, {
    perspective: "published",
    stega: false,
  });
  const topic = data?.topic;
  if (!topic) {
    return {};
  }

  const title = stegaClean(topic.title ?? "").trim();
  const description = stegaClean(topic.description ?? "").trim();

  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
  };
}

export default async function TopicHubPage({ params }: Props) {
  const { isEnabled: isDraftMode } = await draftMode();
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        {isDraftMode ? (
          <Suspense fallback={null}>
            <DraftTopicHubPage params={params} />
          </Suspense>
        ) : (
          // Deliberately not wrapped in Suspense: notFound() must run before
          // the stream opens, or an unknown topic soft-404s with a 200.
          <PublishedTopicHubPage params={params} />
        )}
      </main>
    </>
  );
}

async function PublishedTopicHubPage({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  return (
    <CachedTopicHubPage slug={slug} perspective="published" stega={false} />
  );
}

async function DraftTopicHubPage({ params }: Pick<Props, "params">) {
  const [{ slug }, { perspective, stega }] = await Promise.all([
    params,
    getRequestFetchOptions(),
  ]);
  return (
    <CachedTopicHubPage slug={slug} perspective={perspective} stega={stega} />
  );
}

async function CachedTopicHubPage({
  slug,
  perspective,
  stega,
}: RequestFetchOptions & Readonly<{ slug: string }>) {
  if (slug === HUB_SLUG_SENTINEL) {
    redirect("/");
  }

  const data = await getTopicHub(slug, { perspective, stega });
  if (!data?.topic) {
    notFound();
  }

  if (isSectionPresentedTopic(data.topic.presentation)) {
    return (
      <ExpandableHubPageContent
        cardPackage={mapExpandableHubCardPackage(
          data.topic.featuredStories,
          data.latestStories,
        )}
        header={mapTopicSeriesHeader(data.topic)}
        railNewsletter={mapTopicSideRailNewsletter(
          data.topic.newsletterPackage,
        )}
        scope={{ type: "topic", id: data.topic._id }}
      />
    );
  }

  return (
    <TopicHubPageSections
      latestStories={data.latestStories}
      page={data.topic}
      trendingFlag={data.trendingFlag}
    />
  );
}
