import type { ReactNode } from "react";
import { useId } from "react";

import { Card } from "@/components/Card/Card";
import { highDensityColumnKey } from "@/components/HighDensityContentPackage/high-density-column-key";
import { MediaCard } from "@/components/MediaCard/MediaCard";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { Separator } from "@/components/ui/separator/separator";
import { Spacer } from "@/components/ui/spacer/spacer";
import { cn } from "@/lib/cn";
import type { VideoArticleCard } from "@/sanity/map-video-article-card";
import type { ImageProps } from "@/components/Image/Image";
import type { LinkProps } from "next/link";

export type HighDensityCardItem = Readonly<{
  authors: BylineAuthor[];
  id: string;
  image?: ImageProps;
  link?: LinkProps;
  title: string;
}>;

export type HighDensityVideoCard = VideoArticleCard;

export type HighDensityFeaturedColumn = Readonly<{
  featured: HighDensityCardItem;
  items: HighDensityCardItem[];
}>;

export type HighDensityCardListColumn = Readonly<{
  type: "cardList";
  items: HighDensityCardItem[];
}>;

export type HighDensityFeaturedColumnContent = Readonly<{
  type: "featured";
  column: HighDensityFeaturedColumn;
}>;

export type HighDensityMediaColumn = Readonly<{
  type: "media";
  video: HighDensityVideoCard;
}>;

export type HighDensityMediaFallbackColumn = Readonly<{
  type: "mediaFallback";
  item: HighDensityCardItem;
}>;

export type HighDensityColumn =
  | HighDensityCardListColumn
  | HighDensityFeaturedColumnContent
  | HighDensityMediaColumn
  | HighDensityMediaFallbackColumn;

export type HighDensityContentPackageProps = Readonly<{
  className?: string;
  columns: readonly HighDensityColumn[];
  "data-testid"?: string;
  headingAs?: SectionHeaderHeadingTag;
  id?: string;
  label: string;
  topSpacing?: boolean;
}>;

type HighDensityCardListSize = "md" | "sm" | "xs";
type HighDensityColumnGap = "3" | "4" | "6";

const highDensityColumnGapClassName = (
  columnGap: HighDensityColumnGap,
): string => {
  if (columnGap === "3") {
    return "gap-3";
  }

  if (columnGap === "4") {
    return "gap-4";
  }

  return "gap-6";
};

const highDensityGridColumnClassName = cn(
  "col-span-3 min-w-0 w-full max-w-full",
);

const toCardImage = (image: ImageProps) => ({
  ...image,
  className: cn("rounded-sm", image.className),
});

type HighDensityPackageCardProps = Readonly<{
  className?: string;
  image?: ImageProps;
  item: HighDensityCardItem;
  size: HighDensityCardListSize;
}>;

const HighDensityPackageCard = ({
  className,
  image,
  item,
  size,
}: HighDensityPackageCardProps) => (
  <Card
    authors={item.authors}
    className={className}
    image={image ? toCardImage(image) : undefined}
    link={item.link}
    size={size}
    title={item.title}
  />
);

type HighDensityCardListProps = Readonly<{
  columnGap?: HighDensityColumnGap;
  items: HighDensityCardItem[];
  size: HighDensityCardListSize;
}>;

const highDensityPackageCardGapClassName = (
  size: HighDensityCardListSize,
): string => {
  if (size === "xs") {
    return "gap-3";
  }

  if (size === "sm") {
    return "gap-4";
  }

  return "flex-col gap-4";
};

const HighDensityCardList = ({
  columnGap = "6",
  items,
  size,
}: HighDensityCardListProps) => (
  <ul
    className={cn(
      "m-0 flex min-w-0 list-none flex-col p-0",
      highDensityColumnGapClassName(columnGap),
    )}
    role="list"
  >
    {items.map((item, index) => (
      <li
        className={cn(
          index > 0 &&
            cn("flex flex-col", highDensityColumnGapClassName(columnGap)),
        )}
        key={item.id}
      >
        {index > 0 ? <Separator /> : null}
        <HighDensityPackageCard
          className={highDensityPackageCardGapClassName(size)}
          image={item.image}
          item={item}
          size={size}
        />
      </li>
    ))}
  </ul>
);

type HighDensityFeaturedColumnListProps = Readonly<{
  column: HighDensityFeaturedColumn;
}>;

const HighDensityFeaturedColumnList = ({
  column,
}: HighDensityFeaturedColumnListProps) => (
  <ul
    className={cn("m-0 flex min-w-0 list-none flex-col gap-3 p-0")}
    role="list"
  >
    <li>
      <HighDensityPackageCard
        className="flex-col gap-4"
        image={column.featured.image}
        item={column.featured}
        size="md"
      />
    </li>
    {column.items.map((item) => (
      <li className="flex flex-col gap-3" key={item.id}>
        <Separator />
        <HighDensityPackageCard className="gap-3" item={item} size="xs" />
      </li>
    ))}
  </ul>
);

type HighDensityGridColumnProps = Readonly<{
  children: ReactNode;
  className?: string;
}>;

const HighDensityGridColumn = ({
  children,
  className,
}: HighDensityGridColumnProps) => (
  <div className={cn(highDensityGridColumnClassName, className)}>
    {children}
  </div>
);

const highDensityMediaCardFrameClassName = cn(
  // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Temporary disable
  "h-[622.222px] w-full max-w-full lg:h-[533.333px]",
);

type HighDensityPackageVideoProps = Readonly<{
  video: HighDensityVideoCard;
}>;

// A vertical video article played through the platform-agnostic MediaCard, so
// any supported player (YouTube, Vimeo, Aniview, native file) works in 9:16.
const HighDensityPackageVideo = ({ video }: HighDensityPackageVideoProps) => (
  <MediaCard
    articleId={video.articleId}
    durationLabel={video.durationLabel}
    frameClassName="aspect-9/16"
    hideControls
    idleOverlay="duration-badge"
    mediaType="video"
    orientation={video.orientation}
    thumbnail={video.thumbnail}
    titlePlacement="overlay"
    videoSrc={video.videoSrc}
    videoTitle={video.videoTitle}
  />
);

type HighDensityPackageMediaFallbackProps = Readonly<{
  item: HighDensityCardItem;
}>;

const HighDensityPackageMediaFallback = ({
  item,
}: HighDensityPackageMediaFallbackProps) => (
  <HighDensityPackageCard
    className={cn("flex-col gap-4", highDensityMediaCardFrameClassName)}
    image={item.image}
    item={item}
    size="md"
  />
);

type HighDensityColumnContentProps = Readonly<{
  column: HighDensityColumn;
  mobile: boolean;
}>;

const HighDensityColumnContent = ({
  column,
  mobile,
}: HighDensityColumnContentProps) => {
  if (column.type === "cardList") {
    return (
      <HighDensityCardList
        columnGap={mobile ? "4" : "6"}
        items={column.items}
        size={mobile ? "sm" : "xs"}
      />
    );
  }

  if (column.type === "featured") {
    return <HighDensityFeaturedColumnList column={column.column} />;
  }

  if (column.type === "media") {
    return <HighDensityPackageVideo video={column.video} />;
  }

  return <HighDensityPackageMediaFallback item={column.item} />;
};

type HighDensityMobileRegionProps = Readonly<{
  children: ReactNode;
}>;

const HighDensityMobileRegion = ({
  children,
}: HighDensityMobileRegionProps) => (
  <div
    className="col-span-12 flex w-full flex-col gap-8 lg:hidden"
    data-testid="high-density-package-mobile"
  >
    {children}
  </div>
);

type HighDensityDesktopRegionProps = Readonly<{
  children: ReactNode;
}>;

const HighDensityDesktopRegion = ({
  children,
}: HighDensityDesktopRegionProps) => (
  <div
    className="hidden lg:contents"
    data-testid="high-density-package-desktop"
  >
    {children}
  </div>
);

type HighDensityColumnsStackProps = Readonly<{
  columns: HighDensityContentPackageProps["columns"];
  mobile: boolean;
}>;

const HighDensityColumnsStack = ({
  columns,
  mobile,
}: HighDensityColumnsStackProps) =>
  columns.map((column) => (
    <HighDensityGridColumn key={highDensityColumnKey(column)}>
      <HighDensityColumnContent column={column} mobile={mobile} />
    </HighDensityGridColumn>
  ));

const HighDensitySectionSpacer = ({ topSpacing }: { topSpacing: boolean }) => {
  if (!topSpacing) {
    return null;
  }

  return (
    <>
      <Spacer className="col-span-12 lg:hidden" size="lg" />
      <Spacer className="col-span-12 hidden lg:block" size="xl" />
    </>
  );
};

const HighDensityBottomSpacer = () => (
  <>
    <Spacer className="col-span-12 lg:hidden" size="lg" />
    <Spacer className="col-span-12 hidden lg:block" size="xl" />
  </>
);

export const HighDensityContentPackage = ({
  className,
  columns,
  headingAs = "h2",
  id,
  label,
  topSpacing = true,
  "data-testid": dataTestId,
}: HighDensityContentPackageProps) => {
  const headingId = useId();
  const hasLabel = label.trim().length > 0;

  return (
    <section
      aria-labelledby={hasLabel ? headingId : undefined}
      className={cn("grid-standard bg-bg-base-primary", className)}
      data-testid={dataTestId}
      id={id}
    >
      <HighDensitySectionSpacer topSpacing={topSpacing} />
      {hasLabel ? (
        <SectionHeader
          className="col-span-12 mb-8 lg:mb-6"
          headingAs={headingAs}
          headingId={headingId}
          label={label}
          size="md"
        />
      ) : null}
      <HighDensityMobileRegion>
        <HighDensityColumnsStack columns={columns} mobile />
      </HighDensityMobileRegion>
      <HighDensityDesktopRegion>
        <HighDensityColumnsStack columns={columns} mobile={false} />
      </HighDensityDesktopRegion>
      <HighDensityBottomSpacer />
    </section>
  );
};

HighDensityContentPackage.displayName = "HighDensityContentPackage";
