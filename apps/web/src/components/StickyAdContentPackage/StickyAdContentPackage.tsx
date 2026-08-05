import type { ComponentProps } from "react";
import { useId } from "react";

import { Card } from "@/components/Card/Card";
import { StickyAdSlots } from "@/components/StickyAdContentPackage/StickyAdSlots";
import type { ImageProps } from "@/components/Image/Image";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { BylineAuthor } from "@/components/ui/byline/byline";
import { Spacer } from "@/components/ui/spacer/spacer";
import { cn } from "@/lib/cn";

export type StickyAdContentPackageItem = Readonly<{
  id: string;
  title: string;
  href: string;
  image: ImageProps;
  authors: BylineAuthor[];
}>;

export type StickyAdContentPackageProps = Readonly<
  Omit<ComponentProps<"section">, "children"> & {
    "data-testid"?: string;
    bottomSpacing?: boolean;
    headingAs?: SectionHeaderHeadingTag;
    items: StickyAdContentPackageItem[];
    label: string;
    topSpacing?: boolean;
  }
>;

const DESKTOP_COLUMNS = 3;

/** Figma `.CardHeader` uses spacing/3 between title and byline — scoped to this block only. */
const stickyAdCardCopyGapClassName = cn("[&>div:last-child>div]:gap-3");

const SpacerRow = () => (
  <>
    <Spacer className="col-span-4 md:col-span-12 xl:hidden" size="lg" />
    <Spacer className="col-span-4 hidden md:col-span-12 xl:block" size="xl" />
  </>
);

type StickyAdArticleCardProps = Readonly<{
  item: StickyAdContentPackageItem;
  variant: "compact" | "stacked";
}>;

const StickyAdArticleCard = ({ item, variant }: StickyAdArticleCardProps) => {
  if (variant === "stacked") {
    return (
      <Card
        authors={item.authors}
        className={stickyAdCardCopyGapClassName}
        image={item.image}
        imageAspectRatio="video"
        imageLayout="stacked"
        link={{ href: item.href }}
        size="md"
        title={item.title}
      />
    );
  }

  return (
    <Card
      authors={item.authors}
      className={stickyAdCardCopyGapClassName}
      image={item.image}
      link={{ href: item.href }}
      size="sm"
      title={item.title}
    />
  );
};

export const StickyAdContentPackage = ({
  bottomSpacing = true,
  className,
  "data-testid": dataTestId,
  headingAs = "h2",
  id,
  items,
  label,
  topSpacing = true,
}: StickyAdContentPackageProps) => {
  const headingId = useId();
  const usesMultiRowDesktopAd = items.length > DESKTOP_COLUMNS;

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn("grid-standard", className)}
      data-testid={dataTestId}
      id={id}
    >
      {topSpacing && <SpacerRow />}

      <div className="col-span-4 flex min-w-0 flex-col gap-6 md:col-span-12 xl:col-span-9">
        <SectionHeader
          headingAs={headingAs}
          headingId={headingId}
          label={label}
          size="md"
        />

        <ul className="flex flex-col gap-6 xl:hidden" role="list">
          {items.map((item, index) => (
            <li key={item.id}>
              <StickyAdArticleCard
                item={item}
                variant={index === 0 ? "stacked" : "compact"}
              />
            </li>
          ))}
        </ul>

        <ul className="hidden xl:grid xl:grid-cols-3 xl:gap-10" role="list">
          {items.map((item) => (
            <li key={item.id}>
              <StickyAdArticleCard item={item} variant="stacked" />
            </li>
          ))}
        </ul>
      </div>

      <StickyAdSlots usesMultiRowDesktopAd={usesMultiRowDesktopAd} />

      {bottomSpacing && <SpacerRow />}
    </section>
  );
};

StickyAdContentPackage.displayName = "StickyAdContentPackage";
