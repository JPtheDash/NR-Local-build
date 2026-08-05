import type { Metadata } from "next";

import { SubscriptionLandingPageServer } from "@/components/SubscriptionLandingPage/SubscriptionLandingPageServer";
import { getSubscriptionLandingPage } from "@/sanity/get-subscription-landing-page";
import { getRequestFetchOptions } from "@/sanity/live";

type Props = PageProps<"/subscribe/[[...slug]]">;

function resolveSlug(segments: string[] | undefined): string {
  return segments?.[0] ?? "default";
}

export async function generateMetadata({
  params,
}: Readonly<Props>): Promise<Metadata> {
  const { slug: segments } = await params;
  const slug = resolveSlug(segments);
  const { perspective } = await getRequestFetchOptions();
  const page = await getSubscriptionLandingPage({
    perspective,
    stega: false,
    slug,
  });

  return {
    title: page?.seoMetadata?.title ?? undefined,
    description: page?.seoMetadata?.description ?? undefined,
    robots: page?.seoMetadata?.noIndex ? { index: false } : undefined,
  };
}

export default function SubscribePage({
  params,
  searchParams,
}: Readonly<Props>) {
  return (
    <SubscriptionLandingPageServer
      params={params}
      searchParams={searchParams}
    />
  );
}
