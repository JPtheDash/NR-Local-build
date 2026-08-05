import Link from "next/link";
import type { ReactNode } from "react";
import { Fragment } from "react";

import { Button } from "@/components/Button/Button";
import type {
  FooterContent,
  FooterCta,
} from "@/components/Footer/Footer.types";
import { FooterSocialLinks } from "@/components/Footer/FooterSocialLinks";
import { SectionHeaderDotIcon } from "@/components/icons/section-header-dot";
import { Separator } from "@/components/ui/separator/separator";
import { getExternalLinkProps } from "@/lib/link/external-link";

type Band = Readonly<{
  key: string;
  heading?: string;
  content: ReactNode;
}>;

const FooterBandCta = ({ cta }: Readonly<{ cta: FooterCta }>) => (
  <Button asChild className="self-start" size={cta.size}>
    <Link href={cta.href} {...getExternalLinkProps(cta.href, cta.openInNewTab)}>
      {cta.label}
    </Link>
  </Button>
);

const buildBands = (content: FooterContent): Band[] => {
  const bands: Band[] = [];

  if (content.newsletterCta != null || content.newsletterHeading != null) {
    bands.push({
      key: "newsletter",
      heading: content.newsletterHeading,
      content:
        content.newsletterCta == null ? null : (
          <FooterBandCta cta={content.newsletterCta} />
        ),
    });
  }

  if (content.socialLinks.length > 0 || content.socialHeading != null) {
    bands.push({
      key: "social",
      heading: content.socialHeading,
      content: <FooterSocialLinks links={content.socialLinks} />,
    });
  }

  if (content.supportCta != null || content.supportHeading != null) {
    bands.push({
      key: "support",
      heading: content.supportHeading,
      content:
        content.supportCta == null ? null : (
          <FooterBandCta cta={content.supportCta} />
        ),
    });
  }

  return bands;
};

export type FooterBandsProps = Readonly<{
  content: FooterContent;
}>;

export const FooterBands = ({ content }: FooterBandsProps) => {
  const bands = buildBands(content);

  if (bands.length === 0) {
    return null;
  }

  return (
    <div className="col-span-full flex flex-col gap-8 md:flex-row">
      {bands.map((band, index) => (
        <Fragment key={band.key}>
          {index > 0 && (
            <Separator className="shrink-0 md:h-auto md:w-px md:self-stretch" />
          )}
          <div className="flex flex-col gap-6 md:flex-1 md:gap-8">
            {band.heading != null && (
              <p className="label-md-all-caps-regular flex items-center gap-2 uppercase">
                <SectionHeaderDotIcon fillOpacity={1} size="lg" />
                {band.heading}
              </p>
            )}
            {band.content}
          </div>
        </Fragment>
      ))}
    </div>
  );
};
