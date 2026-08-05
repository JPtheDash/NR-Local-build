import { notFound } from "next/navigation";
import { Suspense } from "react";

import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { getMagazineIssueHub } from "@/sanity/get-magazine-issue-hub";
import { HUB_SLUG_SENTINEL } from "@/sanity/hub-slug-sentinel";
import { getRequestFetchOptions } from "@/sanity/live";

type Props = Readonly<{
  params: Promise<{ slug: string }>;
}>;

export function generateStaticParams() {
  return [{ slug: HUB_SLUG_SENTINEL }];
}

export default function MagazineIssueHubPage({ params }: Props) {
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        <Suspense fallback={null}>
          <MagazineIssueHubPageInner params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function MagazineIssueHubPageInner({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const fetchOptions = await getRequestFetchOptions();
  const data = await getMagazineIssueHub(slug, fetchOptions);

  if (!data?.issue) {
    notFound();
  }

  return <h1 className="heading-xl-regular">{data.issue.title}</h1>;
}
