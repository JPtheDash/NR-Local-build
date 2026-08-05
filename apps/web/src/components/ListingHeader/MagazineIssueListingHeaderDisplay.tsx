import type { ReactNode } from "react";

import { Button } from "@/components/Button/Button";
import { Image } from "@/components/Image/Image";
import { ListingHeaderTitle } from "@/components/ListingHeader/ListingHeaderTitle";
import type { ListingHeaderImage } from "@/components/ListingHeader/listing-header-types";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type MagazineIssueListingHeaderDisplayProps = Readonly<{
  title: string;
  cover: ListingHeaderImage;
  description?: string;
  /** Destination for Browse Archive; the archive route is the caller's to decide. */
  archiveHref: string;
  browseArchiveLabel: string;
  /**
   * The buy-this-issue call to action. Absent by default — purchasing needs
   * pricing and entitlement state a presentational header must not own, so the
   * consumer supplies the control if and when that exists.
   */
  purchaseSlot?: ReactNode;
  className?: string;
}>;

export const MagazineIssueListingHeaderDisplay = ({
  title,
  cover,
  description,
  archiveHref,
  browseArchiveLabel,
  purchaseSlot,
  className,
}: MagazineIssueListingHeaderDisplayProps) => (
  <header
    className={cn(
      "grid-standard gap-y-6 pt-10 lg:gap-y-14 lg:pt-14",
      className,
    )}
  >
    <Image
      alt={cover.alt}
      className="col-span-4 h-auto w-full md:col-span-12 lg:col-span-3"
      height={cover.height}
      // The cover is the largest element above the fold on a magazine listing.
      preload
      sizes={cover.sizes}
      src={cover.src}
      width={cover.width}
    />
    <Separator
      className="hidden lg:col-span-1 lg:col-start-4 lg:block lg:h-full lg:justify-self-center"
      orientation="vertical"
    />
    <Separator className="col-span-4 md:col-span-12 lg:hidden" />
    <div className="col-span-4 flex flex-col items-start gap-6 md:col-span-12 lg:col-span-8 lg:col-start-5 lg:gap-10">
      <div className="flex flex-col items-start gap-6">
        <ListingHeaderTitle title={title} />
        {description ? (
          <p className="body-lg-regular text-text-base-secondary m-0">
            {description}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col items-start gap-4 lg:flex-row lg:items-center lg:gap-3">
        {purchaseSlot}
        <Button asChild size="lg" variant="secondary">
          <a href={archiveHref}>{browseArchiveLabel}</a>
        </Button>
      </div>
    </div>
    <Separator className="col-span-full" />
  </header>
);

MagazineIssueListingHeaderDisplay.displayName =
  "MagazineIssueListingHeaderDisplay";
