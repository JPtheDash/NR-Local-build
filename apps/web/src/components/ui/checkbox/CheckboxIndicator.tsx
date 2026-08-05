import * as CheckboxPrimitive from "@radix-ui/react-checkbox";

import { CheckIcon } from "@/components/icons/check";
import { MinusIcon } from "@/components/icons/minus";
import { PlusIcon } from "@/components/icons/plus";
import type { CheckboxVariant } from "@/components/ui/checkbox/checkbox-variants";
import { cn } from "@/lib/cn";

type CheckboxIndicatorProps = Readonly<{
  variant: CheckboxVariant;
}>;

const indicatorClassName = cn("flex size-4 items-center justify-center");
const iconClassName = cn("size-4");
const plusUncheckedClassName = cn(
  iconClassName,
  "shrink-0 text-text-icon-quaternary",
  "group-data-[state=checked]:hidden",
);
const checkClassName = cn(iconClassName);
const checkIndeterminateClassName = cn(
  iconClassName,
  "group-data-[state=indeterminate]:hidden",
);
const minusIndeterminateClassName = cn(
  "hidden",
  iconClassName,
  "group-data-[state=indeterminate]:block",
);

export const CheckboxIndicator = ({ variant }: CheckboxIndicatorProps) => {
  if (variant === "circular-add") {
    return (
      <>
        <PlusIcon className={plusUncheckedClassName} />
        <CheckboxPrimitive.Indicator className={indicatorClassName}>
          <CheckIcon className={checkClassName} />
        </CheckboxPrimitive.Indicator>
      </>
    );
  }

  if (variant === "circular-select") {
    return (
      <>
        <PlusIcon className={plusUncheckedClassName} />
        <CheckboxPrimitive.Indicator className={indicatorClassName}>
          <CheckIcon className={checkClassName} />
        </CheckboxPrimitive.Indicator>
      </>
    );
  }

  if (variant === "circular") {
    return (
      <CheckboxPrimitive.Indicator className={indicatorClassName}>
        <CheckIcon className={checkClassName} />
      </CheckboxPrimitive.Indicator>
    );
  }

  return (
    <CheckboxPrimitive.Indicator className={indicatorClassName}>
      <CheckIcon className={checkIndeterminateClassName} />
      <MinusIcon className={minusIndeterminateClassName} />
    </CheckboxPrimitive.Indicator>
  );
};
