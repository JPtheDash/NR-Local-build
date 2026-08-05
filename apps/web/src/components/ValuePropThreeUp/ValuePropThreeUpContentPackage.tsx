import { useId } from "react";

import { Image } from "@/components/Image/Image";
import { SectionHeader } from "@/components/SectionHeader/SectionHeader";
import type { ValuePropThreeUpContentPackageProps } from "@/components/ValuePropThreeUp/value-prop-three-up-types";
import { Separator } from "@/components/ui/separator/separator";
import { Spacer } from "@/components/ui/spacer/spacer";
import { cn } from "@/lib/cn";

type ValuePropThreeUpItemProps = Readonly<{
  image: ValuePropThreeUpContentPackageProps["items"][number]["image"];
  text: string;
}>;

const ValuePropThreeUpItem = ({ image, text }: ValuePropThreeUpItemProps) => (
  <li className="flex min-w-0 flex-1 items-center gap-4">
    <div className="relative size-20 shrink-0 overflow-hidden rounded-sm">
      <Image
        {...image}
        className={cn("size-full object-cover", image.className)}
      />
    </div>
    <p className="heading-xs-regular min-w-0">{text}</p>
  </li>
);

export const ValuePropThreeUpContentPackage = ({
  className,
  items,
  label,
  topSpacing = true,
  ...rest
}: ValuePropThreeUpContentPackageProps) => {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className={cn("grid-standard bg-bg-base-primary", className)}
      data-testid="value-prop-three-up"
      {...rest}
    >
      {topSpacing ? (
        <Spacer className="col-span-12 hidden lg:block" size="xl" />
      ) : null}
      <div className="col-span-12 flex flex-col gap-6">
        <SectionHeader headingId={headingId} label={label} size="md" />
        <Separator color="light" decorative />
        <ul
          role="list"
          className="m-0 flex list-none flex-col gap-6 p-0 lg:flex-row lg:gap-(--grid-gutter)"
        >
          {items.map((item) => (
            <ValuePropThreeUpItem
              key={item.id}
              image={item.image}
              text={item.text}
            />
          ))}
        </ul>
        <Separator color="light" decorative />
      </div>
      <Spacer className="col-span-12 lg:hidden" size="lg" />
    </section>
  );
};

ValuePropThreeUpContentPackage.displayName = "ValuePropThreeUpContentPackage";
