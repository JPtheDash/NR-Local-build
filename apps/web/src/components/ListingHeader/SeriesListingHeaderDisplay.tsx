import type { NewsletterId } from "@nr/shared/newsletter-ids";

import { FollowButton } from "@/components/FollowButton/FollowButton";
import { ListingHeaderTitle } from "@/components/ListingHeader/ListingHeaderTitle";
import type { ListingHeaderImage } from "@/components/ListingHeader/listing-header-types";
import { NewsletterSubscribeForm } from "@/components/NewsletterSubscribeForm/NewsletterSubscribeForm";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";
import type { FollowTargetType } from "@/lib/follows/follow-target-types";

/**
 * Sections and L1 topics both render this layout, so narrowing here keeps the
 * other follow targets unrepresentable.
 */
export type SeriesFollowTargetType = Extract<
  FollowTargetType,
  "section" | "topic"
>;

export type SeriesListingHeaderDisplayProps = Readonly<{
  targetType: SeriesFollowTargetType;
  targetId: string;
  title: string;
  /** Wordmark shown instead of the title; the title is the fallback. */
  logo?: ListingHeaderImage;
  description?: string;
  /** Absent means this series has no newsletter, so no sign-up is offered. */
  newsletterId?: NewsletterId;
  newsletterLabel?: string;
  className?: string;
}>;

export const SeriesListingHeaderDisplay = ({
  targetType,
  targetId,
  title,
  logo,
  description,
  newsletterId,
  newsletterLabel,
  className,
}: SeriesListingHeaderDisplayProps) => (
  <header
    className={cn(
      "grid-standard gap-y-6 pt-10 lg:gap-y-14 lg:pt-14",
      className,
    )}
  >
    <div className="col-span-4 flex flex-col items-start gap-6 md:col-span-12 lg:col-span-7 lg:gap-10">
      <div className="flex flex-col items-start gap-4 lg:flex-row lg:items-center lg:gap-6">
        <ListingHeaderTitle logo={logo} title={title} />
        <FollowButton
          name={title}
          size="sm"
          targetId={targetId}
          targetType={targetType}
        />
      </div>
      {description ? (
        <p className="body-lg-regular text-text-base-secondary m-0">
          {description}
        </p>
      ) : null}
    </div>
    {newsletterId ? (
      <>
        <Separator
          className="hidden lg:col-span-1 lg:col-start-8 lg:block lg:h-full lg:justify-self-center"
          orientation="vertical"
        />
        <Separator className="col-span-4 md:col-span-12 lg:hidden" />
        <NewsletterSubscribeForm
          className="col-span-4 md:col-span-12 lg:col-span-4 lg:col-start-9 lg:self-end"
          emailLabel={newsletterLabel}
          newsletterId={newsletterId}
          size="inline"
        />
      </>
    ) : null}
    <Separator className="col-span-full" />
  </header>
);

SeriesListingHeaderDisplay.displayName = "SeriesListingHeaderDisplay";
