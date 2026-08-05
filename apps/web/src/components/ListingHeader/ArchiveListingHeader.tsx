import { ListingHeaderTitle } from "@/components/ListingHeader/ListingHeaderTitle";
import { Separator } from "@/components/ui/separator/separator";
import { cn } from "@/lib/cn";

export type ArchiveListingHeaderProps = Readonly<{
  title: string;
  description?: string;
  className?: string;
}>;

/**
 * Listing header for an archive. Title and description only — an archive is not
 * a follow target and has no sub-navigation of its own.
 */
export const ArchiveListingHeader = ({
  title,
  description,
  className,
}: ArchiveListingHeaderProps) => (
  <header className={cn("grid-standard gap-y-6 pt-10", className)}>
    <ListingHeaderTitle
      className="col-span-4 md:col-span-12 lg:col-span-8"
      title={title}
    />
    {description ? (
      <p className="body-lg-regular text-text-base-secondary col-span-4 m-0 md:col-span-12 lg:col-span-4 lg:self-center">
        {description}
      </p>
    ) : null}
    <Separator className="col-span-full" />
  </header>
);

ArchiveListingHeader.displayName = "ArchiveListingHeader";
