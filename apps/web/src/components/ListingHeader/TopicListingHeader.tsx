import { getT } from "next-i18next/server";

import { TopicListingHeaderDisplay } from "@/components/ListingHeader/TopicListingHeaderDisplay";
import type { TopicListingHeaderDisplayProps } from "@/components/ListingHeader/TopicListingHeaderDisplay";

export type TopicListingHeaderProps = Readonly<
  Omit<TopicListingHeaderDisplayProps, "navLabel">
>;

/** Listing header for an L1 topic and its L2s. */
export const TopicListingHeader = async (props: TopicListingHeaderProps) => {
  const { t } = await getT("listing-header", { lng: "en" });

  return (
    // Passthrough wrapper: resolves copy, then exposes the display interface.
    <TopicListingHeaderDisplay
      {...props}
      navLabel={t("topicNavLabel", { name: props.topic.title })}
    />
  );
};

TopicListingHeader.displayName = "TopicListingHeader";
