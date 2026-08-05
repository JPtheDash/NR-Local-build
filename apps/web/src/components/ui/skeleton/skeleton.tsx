import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/cn";

export type SkeletonProps = Readonly<ComponentPropsWithRef<"div">>;

export const Skeleton = ({ className, ...props }: SkeletonProps) => (
  <div
    aria-hidden="true"
    className={cn("bg-bg-base-tertiary animate-pulse rounded-md", className)}
    {...props}
  />
);

Skeleton.displayName = "Skeleton";
