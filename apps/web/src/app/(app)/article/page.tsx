import { notFound } from "next/navigation";
import { Suspense } from "react";

import { GlobalNavigation } from "@/components/GlobalNavigation/GlobalNavigation";
import { getSectionHub } from "@/sanity/get-section-hub";
import { getRequestFetchOptions } from "@/sanity/live";

// Next.js gives this literal folder priority over [section]/page.tsx, so a
// real section slugged "article" needs its own hub route here too.
export default function ArticleSectionHubPage() {
  return (
    <>
      <GlobalNavigation />
      <main className="pt-global-nav">
        <Suspense fallback={null}>
          <ArticleSectionHubPageInner />
        </Suspense>
      </main>
    </>
  );
}

async function ArticleSectionHubPageInner() {
  const fetchOptions = await getRequestFetchOptions();
  const data = await getSectionHub("article", fetchOptions);

  if (!data?.section) {
    notFound();
  }

  return <h1 className="heading-xl-regular">{data.section.title}</h1>;
}
