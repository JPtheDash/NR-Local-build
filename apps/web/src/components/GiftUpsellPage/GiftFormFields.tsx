"use client";

import { useId } from "react";
import { useT } from "next-i18next/client";

import { CheckboxField } from "@/components/ui/checkbox/checkbox";
import { Input } from "@/components/ui/input/input";
import {
  RadioGroupBadge,
  RadioGroupOption,
} from "@/components/ui/radio-group/radio-group";
import { RadioGroup } from "@/components/ui/radio-group/radio-group-components";
import { cn } from "@/lib/cn";

export type GiftPlanOption = Readonly<{
  value: string;
  label: string;
  badge: string;
}>;

export type GiftFormFieldsProps = Readonly<{
  plans: GiftPlanOption[];
  planValue: string;
  onPlanValueChange: (value: string) => void;
  recipientEmail: string;
  onRecipientEmailChange: (value: string) => void;
  message: string;
  onMessageChange: (value: string) => void;
  anonymous: boolean;
  onAnonymousChange: (value: boolean) => void;
}>;

export const GiftFormFields = ({
  plans,
  planValue,
  onPlanValueChange,
  recipientEmail,
  onRecipientEmailChange,
  message,
  onMessageChange,
  anonymous,
  onAnonymousChange,
}: GiftFormFieldsProps) => {
  const { t } = useT("gift-upsell");
  const messageId = useId();

  return (
    <div className="flex flex-col gap-4">
      <RadioGroup
        value={planValue}
        onValueChange={onPlanValueChange}
        className="flex flex-col gap-2"
      >
        {plans.map((plan) => (
          <RadioGroupOption
            key={plan.value}
            value={plan.value}
            label={plan.label}
            badge={<RadioGroupBadge>{plan.badge}</RadioGroupBadge>}
          />
        ))}
      </RadioGroup>

      <Input
        label={t("card.recipientEmail")}
        type="email"
        value={recipientEmail}
        placeholder={t("card.recipientEmailPlaceholder")}
        showClearButton={false}
        showAppendIcon={false}
        onChange={(e) => onRecipientEmailChange(e.target.value)}
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor={messageId} className="label-md-regular">
          {t("card.message")}
        </label>
        <textarea
          id={messageId}
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          placeholder={t("card.messagePlaceholder")}
          maxLength={400}
          rows={3}
          className={cn(
            "body-md-regular border-border-input-default bg-bg-input-default text-text-input-base-selected placeholder:text-text-input-base-default w-full resize-none rounded-sm border px-3 py-2 focus:outline-none",
            "focus-visible:shadow-[inset_0_0_0_2px_var(--colors-border-focus-inner)] focus-visible:outline-2 focus-visible:outline-offset-[4.5px] focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
          )}
        />
        <p className="body-xs-regular text-text-base-secondary text-right">
          {t("card.messageCount", { count: message.length })}
        </p>
      </div>

      <CheckboxField
        checked={anonymous}
        onCheckedChange={(checked) => onAnonymousChange(checked === true)}
        label={t("card.sendAnonymously")}
      />
    </div>
  );
};

GiftFormFields.displayName = "GiftFormFields";
