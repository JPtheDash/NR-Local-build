import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export type EyebrowVariant = "regular" | "darker";

export type EyebrowProps = Readonly<{
  variant?: EyebrowVariant;
  children: ReactNode;
  className?: string;
}>;

export const Eyebrow = ({
  variant = "regular",
  children,
  className,
}: EyebrowProps) => (
  <p
    className={cn(
      "eyebrow-sm-medium whitespace-nowrap",
      variant === "darker"
        ? "text-text-eyebrow-darker"
        : "text-text-eyebrow-regular",
      className,
    )}
  >
    {children}
  </p>
);

Eyebrow.displayName = "Eyebrow";
