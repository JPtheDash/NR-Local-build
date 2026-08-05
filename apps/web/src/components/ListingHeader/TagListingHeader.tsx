import { FollowButton } from "@/components/FollowButton/FollowButton";
import { ListingHeaderTitle } from "@/components/ListingHeader/ListingHeaderTitle";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type TagListingHeaderProps = Readonly<{
  /** The tag's display label, and the heading. */
  label: string;
  /** The tag's slug — what a follow is recorded against. */
  slug: string;
  className?: string;
}>;

/**
 * Listing header for a tag. Title and follow only — a tag carries no editorial
 * description or sub-navigation, because it is an inline value on articles
 * rather than a document of its own.
 */
export const TagListingHeader = ({
  label,
  slug,
  className,
}: TagListingHeaderProps) => (
  <header className={cn("grid-standard gap-y-6 pt-10", className)}>
    <div className="col-span-4 flex flex-col items-start gap-4 md:col-span-12 lg:flex-row lg:items-center lg:gap-6">
      <ListingHeaderTitle title={label} />
      <FollowButton name={label} size="sm" targetId={slug} targetType="tag" />
    </div>
    <Separator className="col-span-full" />
  </header>
);

TagListingHeader.displayName = "TagListingHeader";
