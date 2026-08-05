import type { ComponentProps } from "react";
import { useId } from "react";

import { LowDensityContentPackageCarousel } from "@/components/LowDensityContentPackage/LowDensityContentPackageCarousel";
import { LowDensityContentPackageCard } from "@/components/LowDensityContentPackage/LowDensityContentPackageCard";
import type { LowDensityContentPackageItem } from "@/components/LowDensityContentPackage/low-density-content-package-types";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import { Spacer } from "@/components/ui/spacer/spacer";
import { resolveChildHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";
import { cn } from "@/lib/cn";

type LowDensityContentPackageProps = Readonly<
  Omit<ComponentProps<"section">, "children"> & {
    "data-testid"?: string;
    bottomSpacing?: boolean;
    headingAs?: SectionHeaderHeadingTag;
    items: LowDensityContentPackageItem[];
    label: string;
    topSpacing?: boolean;
  }
>;

// Three shared rows (byline / cover / title) that cards subgrid into, so the
// byline row grows to the row's tallest byline and covers stay aligned. The
// row gap matches the cards' internal section gap.
const staticListClassName = cn(
  "m-0 grid list-none auto-cols-max grid-flow-col p-0",
  "grid-rows-[auto_auto_auto] gap-x-4 gap-y-8 overflow-x-auto",
  "snap-x snap-mandatory [-ms-overflow-style:none] scrollbar-none",
  "[&::-webkit-scrollbar]:hidden",
  "max-md:-me-(--grid-margin) max-md:pe-(--grid-margin)",
  "lg:grid-flow-row lg:grid-cols-4 lg:gap-x-9 lg:overflow-visible lg:snap-none",
);

type LowDensityStaticListProps = Readonly<{
  headingTag: ReturnType<typeof resolveChildHeadingTag>;
  items: LowDensityContentPackageItem[];
}>;

const CAROUSEL_THRESHOLD = 5;

const LowDensityStaticList = ({
  headingTag,
  items,
}: LowDensityStaticListProps) => (
  <ul className={staticListClassName} role="list">
    {items.map((item) => (
      <li
        className="row-span-3 grid min-w-0 snap-start grid-rows-subgrid lg:snap-none"
        key={item.id}
      >
        <LowDensityContentPackageCard
          headingTag={headingTag}
          item={item}
          subgridRows
        />
      </li>
    ))}
  </ul>
);

const LowDensitySpacerRow = () => (
  <>
    <Spacer className="col-span-4 md:col-span-12 lg:hidden" size="lg" />
    <Spacer className="col-span-4 hidden md:col-span-12 lg:block" size="xl" />
  </>
);

export const LowDensityContentPackage = ({
  bottomSpacing = true,
  className,
  "data-testid": dataTestId,
  headingAs = "h2",
  id,
  items,
  label,
  topSpacing = true,
}: LowDensityContentPackageProps) => {
  const headingId = useId();
  const cardHeadingTag = resolveChildHeadingTag(headingAs);
  const showCarousel = items.length >= CAROUSEL_THRESHOLD;

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn("grid-standard bg-bg-base-primary", className)}
      data-testid={dataTestId}
      id={id}
    >
      {topSpacing && <LowDensitySpacerRow />}
      <div className="col-span-4 flex w-full min-w-0 flex-col gap-6 md:col-span-12">
        <SectionHeader
          headingAs={headingAs}
          headingId={headingId}
          label={label}
          size="md"
        />
        {showCarousel ? (
          <LowDensityContentPackageCarousel
            headingTag={cardHeadingTag}
            items={items}
            label={label}
          />
        ) : (
          <LowDensityStaticList headingTag={cardHeadingTag} items={items} />
        )}
      </div>
      {bottomSpacing && <LowDensitySpacerRow />}
    </section>
  );
};

LowDensityContentPackage.displayName = "LowDensityContentPackage";
