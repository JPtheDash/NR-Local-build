import type { ComponentPropsWithRef } from "react";
import type { VariantProps } from "class-variance-authority";

import { cva } from "class-variance-authority";

import { cn } from "@/lib/cn";

const labelVariants = cva("", {
  variants: {
    size: {
      sm: "label-sm-regular",
      md: "label-md-regular",
      lg: "label-lg-regular",
    },
  },
  defaultVariants: {
    size: "sm",
  },
});

export type LabelSize = "sm" | "md" | "lg";

export type LabelProps = Readonly<
  Omit<ComponentPropsWithRef<"label">, "htmlFor"> &
    VariantProps<typeof labelVariants> & {
      htmlFor: string;
    }
>;

export const Label = ({ htmlFor, size, className, ...props }: LabelProps) => (
  <label
    className={cn(labelVariants({ size }), className)}
    htmlFor={htmlFor}
    {...props}
  />
);

Label.displayName = "Label";
