"use client";

import { Checkbox } from "@/components/ui/checkbox/checkbox";
import type { CheckboxVariant } from "@/components/ui/checkbox/checkbox-variants";
import { cn } from "@/lib/cn";

export type NewsletterCardSelectControlVariant = Extract<
  CheckboxVariant,
  "circular" | "circular-add"
>;

export type NewsletterCardSelectControlProps = Readonly<{
  title: string;
  controlVariant?: NewsletterCardSelectControlVariant;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}>;

export const NewsletterCardSelectControl = ({
  title,
  controlVariant = "circular",
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  className,
}: NewsletterCardSelectControlProps) => (
  <Checkbox
    aria-label={`Select ${title}`}
    checked={checked}
    className={cn(className)}
    data-newsletter-select=""
    defaultChecked={defaultChecked}
    disabled={disabled}
    onCheckedChange={onCheckedChange}
    variant={controlVariant}
  />
);

NewsletterCardSelectControl.displayName = "NewsletterCardSelectControl";
