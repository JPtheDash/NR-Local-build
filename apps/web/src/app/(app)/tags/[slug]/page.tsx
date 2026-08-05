import { getT, initServerI18next } from "next-i18next/server";
import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { TagListingHeader } from "@/components/ListingHeader/TagListingHeader";
import { TagStoriesPackage } from "@/components/TagStoriesPackage/TagStoriesPackage";
import i18nConfig from "@/lib/i18n/config";
import { getStubNewsletter } from "@/sanity/get-stub-newsletter";
import { getTagHub } from "@/sanity/get-tag-hub";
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
  const data = await getTagHub(slug, {
    perspective: "published",
    stega: false,
  });
  return data?.tagLabel ? { title: data.tagLabel } : {};
}

export default async function TagHubPage({ params }: Props) {
  const { isEnabled: isDraftMode } = await draftMode();
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        {isDraftMode ? (
          <Suspense fallback={null}>
            <DraftTagHubPage params={params} />
          </Suspense>
        ) : (
          <PublishedTagHubPage params={params} />
        )}
      </main>
    </>
  );
}

async function PublishedTagHubPage({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  return <CachedTagHubPage slug={slug} perspective="published" stega={false} />;
}

async function DraftTagHubPage({ params }: Pick<Props, "params">) {
  const [{ slug }, { perspective, stega }] = await Promise.all([
    params,
    getRequestFetchOptions(),
  ]);
  return (
    <CachedTagHubPage slug={slug} perspective={perspective} stega={stega} />
  );
}

async function CachedTagHubPage({
  slug,
  perspective,
  stega,
}: RequestFetchOptions & Readonly<{ slug: string }>) {
  if (slug === HUB_SLUG_SENTINEL) {
    redirect("/");
  }

  const [data, newsletter] = await Promise.all([
    getTagHub(slug, { perspective, stega }),
    getStubNewsletter(),
  ]);

  if (!data?.tagLabel) {
    notFound();
  }

  const { t } = await getT("content-listing", { lng: "en" });

  return (
    <>
      <TagListingHeader label={data.tagLabel} slug={slug} />
      <TagStoriesPackage
        heading={t("storiesHeading")}
        newsletter={newsletter ?? undefined}
        slug={slug}
      />
    </>
  );
}
