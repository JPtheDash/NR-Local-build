import { getT, initServerI18next } from "next-i18next/server";
import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthorBioPageContentPackages } from "@/components/AuthorBioPage/AuthorBioPageContentPackages";
import {
  buildAuthorSubNavSections,
  mapAuthorHeader,
} from "@/components/AuthorBioPage/map-author-header";
import { AuthorHeader } from "@/components/AuthorHeader/AuthorHeader";
import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import i18nConfig from "@/lib/i18n/config";
import { getAuthorBioPage } from "@/sanity/get-author-bio-page";
import type { RequestFetchOptions } from "@/sanity/live";
import { getRequestFetchOptions } from "@/sanity/live";

import type { Metadata } from "next";

initServerI18next(i18nConfig);

type Props = Readonly<{
  params: Promise<{ slug: string }>;
}>;

const AUTHOR_SLUG_SENTINEL = "__dummy_author__";

export function generateStaticParams() {
  return [{ slug: AUTHOR_SLUG_SENTINEL }]; // Required to allow static generation without <Suspense>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getAuthorBioPage(slug, {
    perspective: "published",
    stega: false,
  });
  if (!page) {
    return {};
  }
  return {
    title: page.displayNameByline,
    ...(page.shortBioText ? { description: page.shortBioText } : {}),
  };
}

export default async function AuthorPage({ params }: Props) {
  const { isEnabled: isDraftMode } = await draftMode();
  return (
    <>
      <GlobalNavigation variant="immersive" />
      <main>
        {isDraftMode ? (
          <Suspense fallback={null}>
            <DraftAuthorPage params={params} />
          </Suspense>
        ) : (
          <PublishedAuthorPage params={params} />
        )}
      </main>
    </>
  );
}

async function PublishedAuthorPage({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  return <CachedAuthorPage slug={slug} perspective="published" stega={false} />;
}

async function DraftAuthorPage({ params }: Pick<Props, "params">) {
  const [{ slug }, { perspective, stega }] = await Promise.all([
    params,
    getRequestFetchOptions(),
  ]);
  return (
    <CachedAuthorPage slug={slug} perspective={perspective} stega={stega} />
  );
}

async function CachedAuthorPage({
  slug,
  perspective,
  stega,
}: RequestFetchOptions & Readonly<{ slug: string }>) {
  if (slug === AUTHOR_SLUG_SENTINEL) {
    redirect("/");
  }

  const page = await getAuthorBioPage(slug, { perspective, stega });
  if (!page) {
    notFound();
  }

  const { t } = await getT(["author-header", "author-bio-page"], {
    lng: "en",
  });
  const sections = buildAuthorSubNavSections(page, t, {
    audio: t("author-bio-page:podcastFallbackEyebrow"),
    video: t("author-bio-page:videoFallbackEyebrow"),
  });
  const headerProps = mapAuthorHeader(page, sections);

  return (
    <>
      <AuthorHeader {...headerProps} />
      <AuthorBioPageContentPackages page={page} />
    </>
  );
}
