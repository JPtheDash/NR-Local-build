"use client";

import { useT } from "next-i18next/client";
import type { ReactNode } from "react";
import { useId } from "react";

import { Label } from "@/components/Label/Label";
import { RadioGroupItem } from "@/components/ui/radio-group/radio-group-components";
import {
  radioGroupOptionControlClassName,
  radioGroupOptionRowClassName,
  radioGroupPaymentMethodClassName,
} from "@/components/ui/radio-group/radio-group-variants";
import { cn } from "@/lib/cn";

export type {
  RadioGroupItemProps,
  RadioGroupProps,
} from "@/components/ui/radio-group/radio-group-components";
export {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group/radio-group-components";
export { RadioGroupBadge } from "@/components/ui/radio-group/RadioGroupBadge";
export type { RadioGroupBadgeProps } from "@/components/ui/radio-group/RadioGroupBadge";

export type RadioGroupOptionProps = Readonly<{
  badge?: ReactNode;
  className?: string;
  disabled?: boolean;
  label: string;
  paymentMethod?: ReactNode;
  value: string;
}>;

export const RadioGroupOption = ({
  badge,
  className,
  disabled,
  label,
  paymentMethod,
  value,
}: RadioGroupOptionProps) => {
  const { t } = useT("radio-group");
  const id = useId();
  const badgeDescriptionId = useId();
  const keyboardHintId = useId();
  const hasBadge = Boolean(badge);

  return (
    <div className={cn(radioGroupOptionRowClassName, className)}>
      <div className={radioGroupOptionControlClassName}>
        <RadioGroupItem
          aria-describedby={[
            keyboardHintId,
            hasBadge ? badgeDescriptionId : undefined,
          ]
            .filter(Boolean)
            .join(" ")}
          disabled={disabled}
          id={id}
          value={value}
        />
        <Label htmlFor={id} size="lg">
          {label}
        </Label>
        {paymentMethod == null ? null : (
          <div className={radioGroupPaymentMethodClassName}>
            {paymentMethod}
          </div>
        )}
      </div>
      <span className="sr-only" id={keyboardHintId}>
        {t("keyboardHint")}
      </span>
      {hasBadge ? (
        <span id={badgeDescriptionId}>
          {/* TODO(NR-91): use Badge from @/components/Badge/Badge after PR #68 merges */}
          {badge}
        </span>
      ) : null}
    </div>
  );
};

RadioGroupOption.displayName = "RadioGroupOption";
