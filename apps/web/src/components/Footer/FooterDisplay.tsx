import Link from "next/link";

import type { FooterContent } from "@/components/Footer/Footer.types";
import { FooterBands } from "@/components/Footer/FooterBands";
import { FooterColumn } from "@/components/Footer/FooterColumn";
import { FooterLegal } from "@/components/Footer/FooterLegal";
import { NationalReviewLogo } from "@/components/icons/national-review-logo";
import { Separator } from "@/components/ui/separator/separator";
import { getExternalLinkProps } from "@/lib/link/external-link";

export type FooterDisplayProps = Readonly<{
  content: FooterContent;
  copyright: string;
  legalLinksLabel: string;
}>;

export const FooterDisplay = ({
  content,
  copyright,
  legalLinksLabel,
}: FooterDisplayProps) => (
  <footer className="themedark bg-bg-base-quaternary text-text-base-primary w-full">
    <div className="grid-standard gap-y-8 py-10 md:py-16">
      <div className="col-span-full">
        <NationalReviewLogo className="h-auto w-full md:w-115.5" />
      </div>
      <Separator className="col-span-full" />
      {content.columns.length > 0 && (
        <>
          <div className="col-span-full grid grid-cols-1 md:grid-cols-5 md:gap-10">
            {content.columns.map((column) => (
              <div
                className="border-border-separator-default not-first:border-t md:not-first:border-t-0"
                key={column.key}
              >
                <FooterColumn column={column} />
              </div>
            ))}
          </div>
          <Separator className="col-span-full" />
        </>
      )}
      <FooterBands content={content} />
      {content.legalLinks.length > 0 && (
        <>
          <Separator className="col-span-full" />
          <nav aria-label={legalLinksLabel} className="col-span-full">
            <ul
              className="flex list-none flex-col gap-3 md:flex-row md:flex-wrap md:justify-between md:gap-6"
              role="list"
            >
              {content.legalLinks.map((link) => (
                <li key={link.key}>
                  <Link
                    className="body-sm-regular focus-ring hover:underline"
                    href={link.href}
                    {...getExternalLinkProps(link.href, link.openInNewTab)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
      <Separator className="col-span-full" />
      <div className="col-span-full flex flex-col gap-2">
        <FooterLegal
          legalLanguage={content.legalLanguage}
          nriLegalLanguage={content.nriLegalLanguage}
        />
        <p className="body-xs-regular">{copyright}</p>
      </div>
    </div>
  </footer>
);
