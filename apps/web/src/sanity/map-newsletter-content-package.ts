import { stegaClean } from "next-sanity";

import { newsletterCardMediaDimensions } from "@/components/NewsletterCard/newsletter-card-media-variants";
import type { NewsletterPromoItem } from "@/components/NewsletterPromo/NewsletterPromo";
import type { sanityImageToProps } from "@/sanity/image";
import type { ACTIVE_HOME_PAGE_QUERY_RESULT } from "@nr/sanity/types";

type ContentPackage = NonNullable<
  NonNullable<ACTIVE_HOME_PAGE_QUERY_RESULT>["contentPackages"]
>[number];

type NewsletterPackageData = Extract<
  ContentPackage,
  { _type: "newsletterContentPackage" }
>;

type NewsletterData = NonNullable<NewsletterPackageData["newsletters"]>[number];

type BuildImage = typeof sanityImageToProps;

const newsletterImageBox = newsletterCardMediaDimensions("lg");

export type NewsletterPromoContentPackageProps = Readonly<{
  label: string;
  newsletters: NewsletterPromoItem[];
  viewAllHref?: string;
}>;

function mapNewsletter(
  newsletter: NewsletterData,
  buildImage: BuildImage,
): NewsletterPromoItem | null {
  const id = stegaClean(newsletter.newsletterId ?? "").trim();
  const title = stegaClean(newsletter.title ?? "").trim();
  const frequency = stegaClean(newsletter.badge ?? "").trim();
  if (!id || !title || !frequency) {
    return null;
  }

  const description = stegaClean(newsletter.description ?? "").trim();
  const image = buildImage(newsletter.image, newsletterImageBox);

  return {
    id,
    title,
    frequency,
    ...(description ? { description } : {}),
    ...(image ? { image } : {}),
  };
}

export function mapNewsletterContentPackage(
  contentPackage: NewsletterPackageData,
  buildImage: BuildImage,
): NewsletterPromoContentPackageProps | null {
  const label = stegaClean(contentPackage.title ?? "").trim();
  if (!label) {
    return null;
  }

  const newsletters = (contentPackage.newsletters ?? []).flatMap(
    (newsletter) => {
      const mapped = mapNewsletter(newsletter, buildImage);
      return mapped ? [mapped] : [];
    },
  );
  if (newsletters.length === 0) {
    return null;
  }

  const viewAllHref = stegaClean(contentPackage.link ?? "").trim();

  return {
    label,
    newsletters,
    ...(viewAllHref ? { viewAllHref } : {}),
  };
}
