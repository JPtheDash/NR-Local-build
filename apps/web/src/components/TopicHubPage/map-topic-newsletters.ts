import { stegaClean } from "next-sanity";

import type { NewsletterPromoItem } from "@/components/NewsletterPromo/NewsletterPromo";
import type { TopicHubPage } from "@/components/TopicHubPage/topic-hub-page-types";
import type { NewsletterPromoContentPackageProps } from "@/sanity/map-newsletter-content-package";
import type { TopicNewsletterData } from "@/components/TopicContentPackage/TopicContentPackage.types";
import { sanityImageToProps } from "@/sanity/image";
import { resolveNewsletterId } from "@/sanity/resolve-newsletter-id";

type NewsletterPackage = TopicHubPage["newsletterPackage"];
type NewsletterEntry = NonNullable<
  NonNullable<NewsletterPackage>["newsletters"]
>[number];

const NEWSLETTER_IMAGE_BOX = { width: 160, height: 160 } as const;

const mapPromoItem = (
  newsletter: NewsletterEntry,
): NewsletterPromoItem | null => {
  const title = stegaClean(newsletter.title ?? "").trim();
  const newsletterId = resolveNewsletterId(newsletter.newsletterId);
  if (!title || !newsletterId) {
    return null;
  }

  const image = sanityImageToProps(newsletter.image, NEWSLETTER_IMAGE_BOX);
  const description = stegaClean(newsletter.description ?? "").trim();
  const frequency = stegaClean(newsletter.badge ?? "").trim();

  return {
    id: newsletterId,
    title,
    frequency,
    ...(description ? { description } : {}),
    ...(image ? { image } : {}),
  };
};

/** The "Stay Informed" row. Null when no newsletter is configured. */
export function mapTopicNewsletterPromo(
  newsletterPackage: NewsletterPackage,
): NewsletterPromoContentPackageProps | null {
  const label = stegaClean(newsletterPackage?.title ?? "").trim();
  const newsletters = (newsletterPackage?.newsletters ?? []).flatMap(
    (newsletter) => mapPromoItem(newsletter) ?? [],
  );

  if (!label || newsletters.length === 0) {
    return null;
  }

  const viewAllHref = stegaClean(newsletterPackage?.link ?? "").trim();

  return {
    label,
    newsletters,
    ...(viewAllHref ? { viewAllHref } : {}),
  };
}

/** The first configured newsletter, promoted in the stories side rail. */
export function mapTopicSideRailNewsletter(
  newsletterPackage: NewsletterPackage,
): TopicNewsletterData | undefined {
  const first = (newsletterPackage?.newsletters ?? [])[0];
  const title = stegaClean(first?.title ?? "").trim();
  const image = sanityImageToProps(first?.image, NEWSLETTER_IMAGE_BOX);
  if (!first || !title || !image) {
    return undefined;
  }

  const description = stegaClean(first.description ?? "").trim();
  const newsletterId = resolveNewsletterId(first.newsletterId);

  return {
    title,
    image,
    frequencyLabel: stegaClean(first.badge ?? "").trim(),
    ...(description ? { description } : {}),
    ...(newsletterId ? { newsletterId } : {}),
  };
}
