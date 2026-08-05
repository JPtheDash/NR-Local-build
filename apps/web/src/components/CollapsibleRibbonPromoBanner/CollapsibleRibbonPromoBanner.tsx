"use client";

import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";
import Link from "next/link";

import { Button } from "@/components/Button/Button";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { ChevronUpIcon } from "@/components/icons/chevron-up";
import { Image } from "@/components/Image/Image";
import type { ImageProps } from "@/components/Image/Image";
import { cn } from "@/lib/cn";

export type CollapsibleRibbonPromoBannerCta = Readonly<{
  label: string;
  href: string;
}>;

export type CollapsibleRibbonPromoBannerImageProps = Omit<ImageProps, "alt">;

export type CollapsibleRibbonPromoBannerProps = Readonly<{
  image?: CollapsibleRibbonPromoBannerImageProps;
  headline: string;
  subCopy?: string;
  primaryCta: CollapsibleRibbonPromoBannerCta;
  secondaryCta?: CollapsibleRibbonPromoBannerCta;
  disclaimerHeadline?: string;
  defaultExpanded?: boolean;
  className?: string;
}>;

type CollapsibleRibbonPromoBannerActionsProps = Readonly<{
  primaryCta: CollapsibleRibbonPromoBannerCta;
  secondaryCta?: CollapsibleRibbonPromoBannerCta;
}>;

function CollapsibleRibbonPromoBannerActions({
  primaryCta,
  secondaryCta,
}: CollapsibleRibbonPromoBannerActionsProps) {
  return (
    <div className="flex flex-wrap gap-3 lg:gap-4">
      <Button asChild size="md" variant="primary">
        <Link href={primaryCta.href}>{primaryCta.label}</Link>
      </Button>
      {secondaryCta != null && (
        <Button asChild size="md" variant="secondary">
          <Link href={secondaryCta.href}>{secondaryCta.label}</Link>
        </Button>
      )}
    </div>
  );
}

export const CollapsibleRibbonPromoBanner = ({
  image,
  headline,
  subCopy,
  primaryCta,
  secondaryCta,
  disclaimerHeadline,
  defaultExpanded = true,
  className,
}: CollapsibleRibbonPromoBannerProps) => {
  const collapsedHeadline = disclaimerHeadline ?? headline;

  return (
    <CollapsiblePrimitive.Root
      className="group"
      defaultOpen={defaultExpanded}
      data-testid="collapsible-ribbon-promo-banner"
    >
      <section
        className={cn(
          "bg-bg-promo-offer-default w-full min-w-0 py-6 lg:py-8",
          "rounded-base lg:rounded-none",
          className,
        )}
      >
        <div className="grid-standard">
          <div className="col-span-12 hidden group-data-[state=closed]:contents">
            <div className="col-span-12 flex justify-end lg:col-span-1 lg:col-start-12 lg:row-start-1 lg:justify-start lg:self-start">
              <CollapsiblePrimitive.Trigger asChild>
                <Button
                  className="shrink-0"
                  data-testid="collapsible-ribbon-promo-banner-expand"
                  rightIcon={<ChevronUpIcon />}
                  size="md"
                  variant="tertiary"
                >
                  Expand
                </Button>
              </CollapsiblePrimitive.Trigger>
            </div>
            <p className="heading-sm-regular col-span-12 min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-1">
              {collapsedHeadline}
            </p>
          </div>

          <CollapsiblePrimitive.Content className="col-span-12 contents">
            <div className="col-span-12 flex justify-end lg:col-span-1 lg:col-start-12 lg:row-start-1 lg:justify-start lg:self-start">
              <CollapsiblePrimitive.Trigger asChild>
                <Button
                  className="shrink-0"
                  data-testid="collapsible-ribbon-promo-banner-collapse"
                  rightIcon={<ChevronDownIcon />}
                  size="md"
                  variant="tertiary"
                >
                  Collapse
                </Button>
              </CollapsiblePrimitive.Trigger>
            </div>

            <div className="col-span-12 flex min-w-0 flex-col items-center gap-4 lg:col-span-7 lg:col-start-1 lg:row-start-1 lg:flex-row lg:items-center lg:gap-9">
              {image?.src != null && (
                <div className="flex shrink-0 items-center justify-center">
                  <Image
                    {...image}
                    alt=""
                    className={cn(
                      "h-33.75 w-30.5 object-contain lg:h-40.25 lg:w-36.25",
                      image.className,
                    )}
                  />
                </div>
              )}

              <p className="heading-sm-regular lg:heading-lg-regular min-w-0 flex-1 wrap-break-word">
                {headline}
              </p>
            </div>

            <div className="col-span-12 flex min-w-0 flex-col gap-4 lg:col-span-4 lg:col-start-8 lg:row-start-1 lg:justify-center">
              {subCopy != null && (
                <p className="body-md-regular text-text-base-secondary w-full">
                  {subCopy}
                </p>
              )}
              <CollapsibleRibbonPromoBannerActions
                primaryCta={primaryCta}
                secondaryCta={secondaryCta}
              />
            </div>
          </CollapsiblePrimitive.Content>
        </div>
      </section>
    </CollapsiblePrimitive.Root>
  );
};

CollapsibleRibbonPromoBanner.displayName = "CollapsibleRibbonPromoBanner";
