import type { SanityImageSource } from "@sanity/image-url";
import type { GLOBAL_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";

import type { ButtonSize } from "@/components/Button/button-variants";

type SanityFooter = NonNullable<
  NonNullable<GLOBAL_SETTINGS_QUERY_RESULT>["footer"]
>;

export type FooterLegalBody = NonNullable<
  NonNullable<SanityFooter["legalLanguage"]>["body"]
>;

export type FooterSocialPlatform = NonNullable<
  NonNullable<NonNullable<SanityFooter["socialLinks"]>[number]>["platform"]
>;

export type FooterLink = Readonly<{
  key: string;
  label: string;
  href: string;
  openInNewTab?: boolean;
  image?: SanityImageSource;
}>;

export type FooterCta = Readonly<{
  label: string;
  href: string;
  size: ButtonSize;
  openInNewTab?: boolean;
}>;

export type FooterColumnContent = Readonly<{
  key: string;
  heading: string;
  alwaysExpanded: boolean;
  links: FooterLink[];
  cta?: FooterCta;
}>;

export type FooterSocialLink = Readonly<{
  key: string;
  platform: FooterSocialPlatform;
  href: string;
}>;

export type FooterContent = Readonly<{
  columns: FooterColumnContent[];
  newsletterHeading?: string;
  newsletterCta?: FooterCta;
  socialHeading?: string;
  socialLinks: FooterSocialLink[];
  supportHeading?: string;
  supportCta?: FooterCta;
  legalLinks: FooterLink[];
  legalLanguage?: FooterLegalBody;
  nriLegalLanguage?: FooterLegalBody;
}>;
