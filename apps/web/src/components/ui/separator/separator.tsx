import type { VariantProps } from "class-variance-authority";
import type { AriaAttributes, AriaRole, ComponentPropsWithRef } from "react";

import { separatorVariants } from "@/components/ui/separator/separator-variants";
import type { SeparatorOrientation } from "@/components/ui/separator/separator-variants";
import { cn } from "@/lib/cn";

export type {
  SeparatorColor,
  SeparatorOrientation,
} from "@/components/ui/separator/separator-variants";

type SeparatorAccessibilityProps = AriaAttributes & {
  role?: AriaRole;
};

export type SeparatorProps = Readonly<
  Omit<ComponentPropsWithRef<"div">, "role"> &
    VariantProps<typeof separatorVariants> & {
      decorative?: boolean;
    }
>;

const getSeparatorAccessibility = (
  decorative: boolean,
  orientation: SeparatorOrientation,
): SeparatorAccessibilityProps => ({
  "aria-hidden": decorative ? true : undefined,
  "aria-orientation": decorative ? undefined : orientation,
  role: decorative ? undefined : "separator",
});

export const Separator = ({
  ref,
  className,
  orientation = "horizontal",
  color = "light",
  decorative = true,
  ...props
}: SeparatorProps) => {
  const resolvedOrientation = orientation ?? "horizontal";
  const a11yProps = getSeparatorAccessibility(decorative, resolvedOrientation);

  return (
    <div
      ref={ref}
      className={cn(separatorVariants({ orientation, color }), className)}
      {...a11yProps}
      {...props}
    />
  );
};

Separator.displayName = "Separator";
