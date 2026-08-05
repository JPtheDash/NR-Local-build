import type { SectionTemplateSeed } from "@nr/sanity/config";
import { PUBLISHED_SECTIONS_QUERY } from "@nr/sanity/queries";

import { sanityFetch } from "@/sanity/live";

/** Cached published sections that seed the Studio's per-section create options. */
export async function getPublishedSections(): Promise<SectionTemplateSeed[]> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: PUBLISHED_SECTIONS_QUERY,
    perspective: "published",
    stega: false,
  });

  return data.flatMap((section) =>
    section.title ? [{ id: section._id, title: section.title }] : [],
  );
}
