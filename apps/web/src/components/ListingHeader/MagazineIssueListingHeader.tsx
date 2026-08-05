import { getT } from "next-i18next/server";

import { MagazineIssueListingHeaderDisplay } from "@/components/ListingHeader/MagazineIssueListingHeaderDisplay";
import type { MagazineIssueListingHeaderDisplayProps } from "@/components/ListingHeader/MagazineIssueListingHeaderDisplay";

export type MagazineIssueListingHeaderProps = Readonly<
  Omit<MagazineIssueListingHeaderDisplayProps, "browseArchiveLabel">
>;

/** Listing header for a single magazine issue. */
export const MagazineIssueListingHeader = async (
  props: MagazineIssueListingHeaderProps,
) => {
  const { t } = await getT("listing-header", { lng: "en" });

  return (
    // Passthrough wrapper: resolves copy, then exposes the display interface.
    <MagazineIssueListingHeaderDisplay
      {...props}
      browseArchiveLabel={t("browseArchive")}
    />
  );
};

MagazineIssueListingHeader.displayName = "MagazineIssueListingHeader";
