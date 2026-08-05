import { cn } from "@/lib/cn";

export const radioGroupRootClassName = cn("flex flex-col gap-2");

export const radioGroupItemClassName = [
  "relative flex size-4 shrink-0 items-center justify-center rounded-full",
  "border-[length:var(--border-width-thin)] border-solid",
  "border-border-checkbox-default-default bg-bg-checkbox-default-default",
  "hover:border-border-checkbox-default-hover hover:bg-bg-checkbox-default-hover",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-checkbox-default-hover",
  "disabled:cursor-not-allowed disabled:border-border-checkbox-default-disabled disabled:bg-bg-checkbox-default-disabled",
  "data-[state=checked]:border-border-checkbox-checked-selected data-[state=checked]:bg-bg-checkbox-checked-default",
  "data-[state=checked]:hover:border-border-checkbox-checked-hover data-[state=checked]:hover:bg-bg-checkbox-checked-hover",
  "data-[state=checked]:disabled:border-border-checkbox-checked-disabled data-[state=checked]:disabled:bg-bg-checkbox-checked-disabled",
].join(" ");

export const radioGroupIndicatorClassName = cn(
  "flex items-center justify-center",
);

export const radioGroupIndicatorDotClassName = cn(
  "size-2.5 shrink-0 rounded-full bg-text-checkbox-icon-checked-default group-hover/radio-item:bg-text-checkbox-icon-checked-hover",
);

export const radioGroupPaymentMethodClassName = cn("flex items-center gap-1");

export const radioGroupOptionRowClassName = cn("flex items-center gap-3");

export const radioGroupOptionControlClassName = cn("flex items-center gap-2");
