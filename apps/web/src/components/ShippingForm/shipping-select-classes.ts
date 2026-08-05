import { cn } from "@/lib/cn";

export const shippingSelectControlClassName = cn(
  "flex h-10 w-full overflow-hidden rounded-sm",
  "border-[length:var(--border-width-thin)] border-solid",
  "border-border-input-default bg-bg-input-default",
  "hover:border-border-input-hover hover:bg-bg-input-hover",
);

export const shippingSelectErrorBorderClassName = cn(
  "border-border-base-destructive hover:border-border-base-destructive",
);
