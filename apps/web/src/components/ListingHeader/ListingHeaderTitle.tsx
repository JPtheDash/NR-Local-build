import { Image } from "@/components/Image/Image";
import type { ListingHeaderImage } from "@/components/ListingHeader/listing-header-types";
import { cn } from "@/lib/cn";

export type ListingHeaderTitleProps = Readonly<{
  title: string;
  /** Wordmark rendered instead of the title text; its alt names the heading. */
  logo?: ListingHeaderImage;
  className?: string;
}>;

export const ListingHeaderTitle = ({
  title,
  logo,
  className,
}: ListingHeaderTitleProps) => (
  <h1 className={cn("heading-xl-regular lg:display-sm-regular m-0", className)}>
    {logo ? (
      <Image
        alt={logo.alt}
        className="h-8 w-auto lg:h-10"
        height={logo.height}
        sizes={logo.sizes}
        src={logo.src}
        width={logo.width}
      />
    ) : (
      title
    )}
  </h1>
);

ListingHeaderTitle.displayName = "ListingHeaderTitle";
