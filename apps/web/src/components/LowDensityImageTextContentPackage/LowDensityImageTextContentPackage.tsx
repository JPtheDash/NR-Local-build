import type { ComponentProps } from "react";
import { useId } from "react";

import { Card } from "@/components/Card/Card";
import type { LowDensityImageTextItem } from "@/components/LowDensityImageTextContentPackage/low-density-image-text-content-package-types";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { SectionHeaderHeadingTag } from "@/components/SectionHeader/SectionHeader";
import { Separator } from "@/components/ui/separator/separator";
import { Spacer } from "@/components/ui/spacer/spacer";
import { cn } from "@/lib/cn";

type LowDensityImageTextContentPackageProps = Readonly<
  Omit<ComponentProps<"section">, "children"> & {
    "data-testid"?: string;
    bottomSpacing?: boolean;
    headingAs?: SectionHeaderHeadingTag;
    items: LowDensityImageTextItem[];
    label: string;
    topSpacing?: boolean;
  }
>;

const fullRowClassName = cn("col-span-4 md:col-span-12");

// Items split the 12-column grid evenly, so two items get half each rather
// than leaving an empty third slot.
const resolveItemSpanClassName = (itemCount: number): string => {
  if (itemCount === 1) {
    return "lg:col-span-12";
  }
  if (itemCount === 2) {
    return "lg:col-span-6";
  }
  return "lg:col-span-4";
};

const LowDensityImageTextSpacerRow = () => (
  <>
    <Spacer className={cn(fullRowClassName, "lg:hidden")} size="lg" />
    <Spacer className={cn(fullRowClassName, "hidden lg:block")} size="xl" />
  </>
);

export const LowDensityImageTextContentPackage = ({
  bottomSpacing = true,
  className,
  "data-testid": dataTestId,
  headingAs = "h2",
  id,
  items,
  label,
  topSpacing = true,
}: LowDensityImageTextContentPackageProps) => {
  const headingId = useId();
  const itemSpanClassName = resolveItemSpanClassName(items.length);

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn("grid-standard gap-y-6", className)}
      data-testid={dataTestId}
      id={id}
    >
      {topSpacing && <LowDensityImageTextSpacerRow />}
      <SectionHeader
        className={fullRowClassName}
        headingAs={headingAs}
        headingId={headingId}
        label={label}
        size="md"
      />
      <Separator
        className={fullRowClassName}
        data-testid="low-density-image-text-content-package-rule"
      />
      {/* `contents` keeps each item a direct child of the page grid; the
          explicit list role survives that in browsers that drop it. */}
      <ul className="contents" role="list">
        {items.map((item) => (
          <li
            className={cn("col-span-4 md:col-span-12", itemSpanClassName)}
            key={item.id}
          >
            <Card
              className="items-center"
              image={item.image}
              size="sm"
              title={item.text}
              titleAs="p"
              titleClassName="heading-sm-regular"
              variant="image"
            />
          </li>
        ))}
      </ul>
      <Separator
        className={fullRowClassName}
        data-testid="low-density-image-text-content-package-rule"
      />
      {bottomSpacing && <LowDensityImageTextSpacerRow />}
    </section>
  );
};

LowDensityImageTextContentPackage.displayName =
  "LowDensityImageTextContentPackage";
