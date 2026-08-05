import type { SVGProps } from "react";

import { cn } from "@/lib/cn";

export const LiveDotIcon = ({
  className,
  ...props
}: Readonly<SVGProps<SVGSVGElement>>) => (
  <svg
    aria-hidden="true"
    className={cn("size-2 shrink-0", className)}
    fill="none"
    height={8}
    viewBox="0 0 8 8"
    width={8}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <circle cx="4" cy="4" fill="currentColor" r="4" />
  </svg>
);
