import type { ComponentPropsWithRef, ReactNode } from "react";

import { cn } from "@/lib/cn";

const radioGroupBadgeClassName = cn(
  "rounded-sm border-thin border-solid border-border-badge-primary-default",
  "bg-bg-badge-primary-default px-1.5 py-1 body-xs-medium text-text-badge-primary-base-default",
);

export type RadioGroupBadgeProps = Readonly<
  Omit<ComponentPropsWithRef<"span">, "children"> & {
    children: ReactNode;
  }
>;

export const RadioGroupBadge = ({
  children,
  className,
  ref,
  ...props
}: RadioGroupBadgeProps) => (
  <span
    ref={ref}
    className={cn(radioGroupBadgeClassName, className)}
    {...props}
  >
    {children}
  </span>
);

RadioGroupBadge.displayName = "RadioGroupBadge";
