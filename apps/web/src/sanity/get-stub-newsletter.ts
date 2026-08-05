import { STUB_NEWSLETTER_QUERY } from "@nr/sanity/queries";

import type { TopicNewsletterData } from "@/components/TopicContentPackage/TopicContentPackage.types";
import { sanityImageToProps } from "@/sanity/image";
import { sanityFetch } from "@/sanity/live";
import { mapNewsletter } from "@/sanity/map-topic-content-package";
import { resolveNewsletterId } from "@/sanity/resolve-newsletter-id";

/**
 * Stands in for the tag hub's newsletter slot until newsletters are fed into
 * Recombee and selected by scenario. Deliberately deterministic rather than
 * random: a card that changed on every request would thrash the cache and
 * disorient repeat visitors. Swapping in the scenario means replacing this
 * one call.
 */
export async function getStubNewsletter(): Promise<TopicNewsletterData | null> {
  "use cache: remote";

  const { data } = await sanityFetch({
    query: STUB_NEWSLETTER_QUERY,
    // Required even though the query takes none: omitting `params` makes the
    // fetch read as uncached and blocks the route outside <Suspense>.
    params: {},
    perspective: "published",
    stega: false,
  });

  if (data == null) {
    return null;
  }

  const newsletter = mapNewsletter(data, sanityImageToProps);
  if (newsletter == null) {
    return null;
  }

  // Fail closed: an id outside the known set would post a value no
  // subscription can match, so drop it and render the card without a form.
  const { newsletterId: rawNewsletterId, ...rest } = newsletter;
  const newsletterId = resolveNewsletterId(rawNewsletterId);
  return newsletterId === undefined ? rest : { ...rest, newsletterId };
}
