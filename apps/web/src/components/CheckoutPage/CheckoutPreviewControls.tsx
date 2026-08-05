"use client";

import { useT } from "next-i18next/client";

import { CheckboxField } from "@/components/ui/checkbox/checkbox";
import { Input } from "@/components/ui/input/input";

export type CheckoutAddonOption = Readonly<{
  code: string;
  label: string;
}>;

type CheckoutPreviewControlsProps = Readonly<{
  showCouponInput: boolean;
  addonOptions: readonly CheckoutAddonOption[];
  couponValue: string;
  couponError: string | null;
  selectedAddonCodes: readonly string[];
  onCouponChange: (value: string) => void;
  onAddonToggle: (code: string, checked: boolean) => void;
}>;

export function CheckoutPreviewControls({
  showCouponInput,
  addonOptions,
  couponValue,
  couponError,
  selectedAddonCodes,
  onCouponChange,
  onAddonToggle,
}: CheckoutPreviewControlsProps) {
  const { t } = useT("checkout");

  if (!showCouponInput && addonOptions.length === 0) {
    return null;
  }

  return (
    <div className="flex w-full max-w-103 flex-col gap-4">
      {showCouponInput && (
        <Input
          label={t("preview.couponLabel")}
          placeholder={t("preview.couponPlaceholder")}
          value={couponValue}
          onChange={(event) => onCouponChange(event.target.value)}
          status={couponError == null ? "default" : "error"}
          description={couponError ?? undefined}
          autoComplete="off"
        />
      )}

      {addonOptions.length > 0 && (
        <fieldset className="flex flex-col gap-3">
          <legend className="label-md-regular">
            {t("preview.addonsLabel")}
          </legend>
          {addonOptions.map((addon) => (
            <CheckboxField
              key={addon.code}
              label={addon.label}
              checked={selectedAddonCodes.includes(addon.code)}
              onCheckedChange={(checked) =>
                onAddonToggle(addon.code, checked === true)
              }
            />
          ))}
        </fieldset>
      )}
    </div>
  );
}
