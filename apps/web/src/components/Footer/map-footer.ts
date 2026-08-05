import type { GLOBAL_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";
import { flatMapDefined } from "@nr/shared/flat-map-defined";
import { trimToOptional } from "@nr/shared/trim-to-optional";

import type { ButtonSize } from "@/components/Button/button-variants";
import type {
  FooterColumnContent,
  FooterContent,
  FooterCta,
  FooterLegalBody,
  FooterLink,
  FooterSocialLink,
} from "@/components/Footer/Footer.types";

type SanityFooter = NonNullable<
  NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["footer"]
>;

type SanityFooterColumn = NonNullable<SanityFooter["columns"]>[number];

type SanityFooterColumnLink = NonNullable<
  NonNullable<SanityFooterColumn["links"]>[number]
>;

type SanityLegalLink = NonNullable<
  NonNullable<SanityFooter["legalLinks"]>[number]
>;

type SanityFooterCta = NonNullable<SanityFooter["newsletterCta"]>;

type SanitySocialLink = NonNullable<
  NonNullable<SanityFooter["socialLinks"]>[number]
>;

type SanityLegalLanguage = SanityFooter["legalLanguage"];

const defaultCtaSize: ButtonSize = "lg";

const mapCta = (
  cta: SanityFooterCta | null | undefined,
): FooterCta | undefined => {
  const label = trimToOptional(cta?.label);
  const href = trimToOptional(cta?.href);

  if (label == null || href == null) {
    return undefined;
  }

  const size = cta?.buttonSize;

  return {
    label,
    href,
    size:
      size === "sm" || size === "md" || size === "lg" ? size : defaultCtaSize,
  };
};

const mapColumnLink = (link: SanityFooterColumnLink): FooterLink | null => {
  const label = trimToOptional(link.label);
  const href = trimToOptional(link.href);

  if (label == null || href == null) {
    return null;
  }

  return {
    key: link._key,
    label,
    href,
    openInNewTab: link.openInNewTab ?? undefined,
    image:
      link._type === "navImageLink" ? (link.image ?? undefined) : undefined,
  };
};

const mapLegalLink = (link: SanityLegalLink): FooterLink | null => {
  const label = trimToOptional(link.label);
  const href = trimToOptional(link.href);

  if (label == null || href == null) {
    return null;
  }

  return {
    key: link._key,
    label,
    href,
    openInNewTab: link.openInNewTab ?? undefined,
  };
};

const mapColumn = (column: SanityFooterColumn): FooterColumnContent | null => {
  const heading = trimToOptional(column.heading);

  if (heading == null) {
    return null;
  }

  const links = flatMapDefined(column.links, mapColumnLink);
  const cta = mapCta(column.cta);

  if (links.length === 0 && cta == null) {
    return null;
  }

  return {
    key: column._key,
    heading,
    alwaysExpanded: column.alwaysExpanded ?? false,
    links,
    cta,
  };
};

const mapSocialLink = (link: SanitySocialLink): FooterSocialLink | null => {
  const href = trimToOptional(link.href);

  if (href == null || link.platform == null) {
    return null;
  }

  return { key: link._key, platform: link.platform, href };
};

const mapLegalLanguage = (
  legalLanguage: SanityLegalLanguage,
): FooterLegalBody | undefined => {
  const body = legalLanguage?.body;

  return body != null && body.length > 0 ? body : undefined;
};

const hasRenderableContent = (content: FooterContent): boolean =>
  content.columns.length > 0 ||
  content.socialLinks.length > 0 ||
  content.legalLinks.length > 0 ||
  content.newsletterCta != null ||
  content.supportCta != null ||
  content.legalLanguage != null ||
  content.nriLegalLanguage != null;

export function mapSanityFooterToProps(
  data: GLOBAL_SETTINGS_QUERY_RESULT,
): FooterContent | null {
  const footer = data?.footer;

  if (footer == null) {
    return null;
  }

  const content: FooterContent = {
    columns: flatMapDefined(footer.columns, mapColumn),
    newsletterHeading: trimToOptional(footer.newsletterHeading),
    newsletterCta: mapCta(footer.newsletterCta),
    socialHeading: trimToOptional(footer.socialHeading),
    socialLinks: flatMapDefined(footer.socialLinks, mapSocialLink),
    supportHeading: trimToOptional(footer.supportHeading),
    supportCta: mapCta(footer.supportCta),
    legalLinks: flatMapDefined(footer.legalLinks, mapLegalLink),
    legalLanguage: mapLegalLanguage(footer.legalLanguage),
    nriLegalLanguage: mapLegalLanguage(footer.nriLegalLanguage),
  };

  return hasRenderableContent(content) ? content : null;
}
