import { FollowButton } from "@/components/FollowButton/FollowButton";
import { ListingHeaderNav } from "@/components/ListingHeader/ListingHeaderNav";
import { ListingHeaderTitle } from "@/components/ListingHeader/ListingHeaderTitle";
import type {
  ListingHeaderNavItem,
  ListingHeaderTopic,
} from "@/components/ListingHeader/listing-header-types";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type TopicListingHeaderDisplayProps = Readonly<{
  /** The L1 topic this listing belongs to; always the first sub-navigation entry. */
  topic: ListingHeaderTopic;
  /** Its L2 topics, in editorial order. */
  subTopics: ListingHeaderTopic[];
  /** Id of the entry being shown — the L1 topic, or one of its L2s. */
  selectedId: string;
  navLabel: string;
  className?: string;
}>;

/**
 * Everything the header renders comes from this one topic, so the heading,
 * description, follow target and the marked navigation entry cannot drift apart
 * and leave the page showing one topic while offering to follow another.
 */
const resolveSubject = (
  topic: ListingHeaderTopic,
  subTopics: ListingHeaderTopic[],
  selectedId: string,
): ListingHeaderTopic =>
  subTopics.find((subTopic) => subTopic.id === selectedId) ?? topic;

const buildNavItems = (
  topic: ListingHeaderTopic,
  subTopics: ListingHeaderTopic[],
  subjectId: string,
): ListingHeaderNavItem[] =>
  [topic, ...subTopics].map((entry) => ({
    label: entry.title,
    href: entry.href,
    isCurrent: entry.id === subjectId,
  }));

export const TopicListingHeaderDisplay = ({
  topic,
  subTopics,
  selectedId,
  navLabel,
  className,
}: TopicListingHeaderDisplayProps) => {
  const subject = resolveSubject(topic, subTopics, selectedId);

  return (
    <header className={cn("grid-standard gap-y-6 pt-10", className)}>
      <div className="col-span-4 flex flex-col items-start gap-4 md:col-span-12 lg:col-span-8 lg:flex-row lg:items-center lg:gap-6">
        <ListingHeaderTitle logo={subject.logo} title={subject.title} />
        <FollowButton
          name={subject.title}
          size="sm"
          targetId={subject.id}
          targetType="topic"
        />
      </div>
      {subject.description ? (
        <p className="body-lg-regular text-text-base-secondary col-span-4 m-0 md:col-span-12 lg:col-span-4 lg:self-center">
          {subject.description}
        </p>
      ) : null}
      <Separator className="col-span-full" />
      {subTopics.length > 0 ? (
        <ListingHeaderNav
          className="col-span-full"
          items={buildNavItems(topic, subTopics, subject.id)}
          label={navLabel}
        />
      ) : null}
    </header>
  );
};

TopicListingHeaderDisplay.displayName = "TopicListingHeaderDisplay";
