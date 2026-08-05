import type { ComponentPropsWithRef } from "react";
import type { VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

import { spacerVariants } from "./spacer-variants";

type DivProps = Omit<
  ComponentPropsWithRef<"div">,
  "children" | "aria-hidden" | "role" | "tabIndex"
>;

export type SpacerProps = Readonly<
  DivProps & VariantProps<typeof spacerVariants>
>;

export const Spacer = ({ className, ref, size, ...rest }: SpacerProps) => {
  return (
    <div
      {...rest}
      ref={ref}
      aria-hidden="true"
      className={cn(spacerVariants({ size }), className)}
    />
  );
};

Spacer.displayName = "Spacer";
