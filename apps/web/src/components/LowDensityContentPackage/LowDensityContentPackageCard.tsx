import { Card } from "@/components/Card/Card";
import { MagazineCard } from "@/components/MagazineCard/MagazineCard";
import { MediaCard } from "@/components/MediaCard/MediaCard";
import type {
  LowDensityAuthorItem,
  LowDensityContentPackageItem,
  LowDensityMagazineItem,
  LowDensityMediaItem,
} from "@/components/LowDensityContentPackage/low-density-content-package-types";
import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { cn } from "@/lib/cn";

type LowDensityViewport = "desktop" | "mobile";

type LowDensityContentPackageCardProps = Readonly<{
  className?: string;
  headingTag: SemanticHeadingTag;
  item: LowDensityContentPackageItem;
  subgridRows?: boolean;
  viewport: LowDensityViewport;
}>;

const cardSizeForViewport = (viewport: LowDensityViewport): "md" | "sm" =>
  viewport === "desktop" ? "md" : "sm";

const LowDensityMediaCard = ({
  className,
  headingTag,
  item,
  viewport,
}: Readonly<{
  className?: string;
  headingTag: SemanticHeadingTag;
  item: LowDensityMediaItem;
  viewport: LowDensityViewport;
}>) => (
  <MediaCard
    articleId={item.articleId}
    className={cn("w-full", className)}
    durationLabel={item.durationLabel}
    frameClassName="aspect-9/16"
    headingTag={headingTag}
    hideControls
    idleOverlay="duration-badge"
    orientation={item.orientation}
    size={cardSizeForViewport(viewport)}
    thumbnail={item.thumbnail}
    titlePlacement="overlay"
    videoSrc={item.videoSrc}
    videoTitle={item.videoTitle}
  />
);

const LowDensityMagazineCard = ({
  className,
  item,
  subgridRows = false,
  viewport,
}: Readonly<{
  className?: string;
  item: LowDensityMagazineItem;
  subgridRows?: boolean;
  viewport: LowDensityViewport;
}>) => (
  <MagazineCard
    authors={item.authors}
    background="secondary"
    className={cn(subgridRows ? "w-full" : "size-full", className)}
    image={item.image}
    link={item.link}
    reserveBylineSpace={!subgridRows}
    size={cardSizeForViewport(viewport)}
    subgridRows={subgridRows}
    title={item.title}
  />
);

const LowDensityAuthorCard = ({
  className,
  item,
}: Readonly<{
  className?: string;
  item: LowDensityAuthorItem;
}>) => (
  <Card
    authors={item.authors}
    className={cn("w-full", className)}
    image={item.image}
    link={item.link}
    size="sm"
    title={item.title}
    variant="author"
  />
);

const LowDensityContentPackageCardViewport = ({
  className,
  headingTag,
  item,
  subgridRows,
  viewport,
}: LowDensityContentPackageCardProps) => {
  if (item.kind === "media") {
    return (
      <LowDensityMediaCard
        className={className}
        headingTag={headingTag}
        item={item}
        viewport={viewport}
      />
    );
  }

  if (item.kind === "magazine") {
    return (
      <LowDensityMagazineCard
        className={className}
        item={item}
        subgridRows={subgridRows}
        viewport={viewport}
      />
    );
  }

  return <LowDensityAuthorCard className={className} item={item} />;
};

export const LowDensityContentPackageCard = ({
  headingTag,
  item,
  subgridRows = false,
}: Readonly<
  Pick<LowDensityContentPackageCardProps, "headingTag" | "item" | "subgridRows">
>) => {
  const passthroughRows = subgridRows && item.kind === "magazine";

  return (
    <>
      <div
        className={cn(
          "hidden min-w-0 lg:block",
          subgridRows && "lg:row-span-3",
          passthroughRows ? "lg:grid lg:grid-rows-subgrid" : "h-full",
        )}
      >
        <LowDensityContentPackageCardViewport
          headingTag={headingTag}
          item={item}
          subgridRows={passthroughRows}
          viewport="desktop"
        />
      </div>
      <div
        className={cn(
          "w-61.75 shrink-0 lg:hidden",
          subgridRows && "row-span-3",
          passthroughRows ? "grid grid-rows-subgrid" : "h-full",
        )}
      >
        <LowDensityContentPackageCardViewport
          headingTag={headingTag}
          item={item}
          subgridRows={passthroughRows}
          viewport="mobile"
        />
      </div>
    </>
  );
};

LowDensityContentPackageCard.displayName = "LowDensityContentPackageCard";
