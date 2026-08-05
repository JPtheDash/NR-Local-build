import type { NewsletterId } from "@nr/shared/newsletter-ids";

export type ListingHeaderLayout = "series" | "topic";

export type ListingHeaderSubject = Readonly<{
  entityType: "section" | "topic";
  /** Topics only: an L2 topic is never a listing destination of its own. */
  hasParentTopic?: boolean;
  /** Resolved through `resolveNewsletterId`, so an unusable id never gets here. */
  newsletterId?: NewsletterId;
}>;

/**
 * Which listing header layout an entity gets. A section always reads as a
 * series; an L1 topic does too once it owns a newsletter, and otherwise keeps
 * the topic layout with its sub-navigation.
 *
 * The layout follows the data, so callers never branch on entity type — and
 * the `hasParentTopic` guard matters because a topic that became an L2 keeps
 * whatever newsletter it held as an L1.
 */
export const selectListingHeaderLayout = ({
  entityType,
  hasParentTopic = false,
  newsletterId,
}: ListingHeaderSubject): ListingHeaderLayout =>
  entityType === "section" || (!hasParentTopic && Boolean(newsletterId))
    ? "series"
    : "topic";
