import { getT } from "next-i18next/server";

import { SeriesListingHeaderDisplay } from "@/components/ListingHeader/SeriesListingHeaderDisplay";
import type { SeriesListingHeaderDisplayProps } from "@/components/ListingHeader/SeriesListingHeaderDisplay";

export type SeriesListingHeaderProps = Readonly<
  Omit<SeriesListingHeaderDisplayProps, "newsletterLabel">
>;

/**
 * Listing header for anything that reads as a series — a section, or an L1
 * topic that owns a newsletter.
 */
export const SeriesListingHeader = async ({
  newsletterId,
  ...displayProps
}: SeriesListingHeaderProps) => {
  const { t } = await getT("listing-header", { lng: "en" });

  return (
    // Passthrough wrapper: resolves copy, then exposes the display interface.
    <SeriesListingHeaderDisplay
      {...displayProps}
      newsletterId={newsletterId}
      newsletterLabel={
        newsletterId
          ? t("newsletterSubscribeLabel", { name: displayProps.title })
          : undefined
      }
    />
  );
};

SeriesListingHeader.displayName = "SeriesListingHeader";
