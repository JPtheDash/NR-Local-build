import type { CheckoutRegion } from "@nr/sanity/lib/checkout/address-rules";
import { getAddressRules } from "@nr/sanity/lib/checkout/address-rules";
import type { ShippingFormData } from "@/lib/checkout/shipping-form-schema";
import {
  postalFieldCopy,
  subdivisionFieldCopy,
} from "@/lib/checkout/address-field-copy";
import type { ShippingFormErrors } from "@/components/ShippingForm/ShippingForm.types";
import {
  FieldError,
  ShippingFieldLabel,
} from "@/components/ShippingForm/ShippingForm.shared";
import {
  shippingSelectControlClassName,
  shippingSelectErrorBorderClassName,
} from "@/components/ShippingForm/shipping-select-classes";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { cn } from "@/lib/cn";
import { Input } from "@/components/ui/input/input";

type CityStatePostalCodeField = "city" | "state" | "postalCode";

type CityStatePostalCodeRowProps = Readonly<{
  country: string;
  values: Pick<ShippingFormData, CityStatePostalCodeField>;
  errors: Pick<ShippingFormErrors, CityStatePostalCodeField>;
  ids: Record<string, string>;
  errorIds: Record<string, string>;
  clearLabel: string;
  t: (key: string) => string;
  onUpdate: (field: CityStatePostalCodeField, value: string) => void;
  onBlur: (field: CityStatePostalCodeField) => void;
  onClear: (field: CityStatePostalCodeField) => void;
}>;

function SubdivisionField({
  country,
  regions,
  values,
  errors,
  ids,
  errorIds,
  clearLabel,
  t,
  onUpdate,
  onBlur,
  onClear,
  stateLabel,
}: Readonly<{
  country: string;
  regions: readonly CheckoutRegion[] | null;
  values: Pick<ShippingFormData, "state">;
  errors: Pick<ShippingFormErrors, "state">;
  ids: Record<string, string>;
  errorIds: Record<string, string>;
  clearLabel: string;
  t: (key: string) => string;
  onUpdate: (field: "state", value: string) => void;
  onBlur: (field: "state") => void;
  onClear: (field: "state") => void;
  stateLabel: string;
}>) {
  if (regions == null) {
    return (
      <div className="flex w-30 shrink-0 flex-col gap-2">
        <ShippingFieldLabel htmlFor={ids.state}>
          {stateLabel}
        </ShippingFieldLabel>
        <Input
          id={ids.state}
          type="text"
          autoComplete="address-level1"
          placeholder={t("statePlaceholder")}
          value={values.state}
          onChange={(e) => {
            onUpdate("state", e.target.value);
          }}
          onBlur={() => {
            onBlur("state");
          }}
          status={errors.state == null ? "default" : "error"}
          description={errors.state}
          appendIcon={null}
          clearLabel={clearLabel}
          onClear={() => {
            onClear("state");
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex w-20 shrink-0 flex-col gap-2">
      <ShippingFieldLabel htmlFor={ids.state}>{stateLabel}</ShippingFieldLabel>
      <div className="relative">
        <select
          id={ids.state}
          autoComplete="address-level1"
          value={values.state}
          onChange={(e) => {
            onUpdate("state", e.target.value);
          }}
          onBlur={() => {
            onBlur("state");
          }}
          aria-invalid={errors.state !== undefined}
          aria-describedby={errors.state == null ? undefined : errorIds.state}
          className={cn(
            shippingSelectControlClassName,
            "body-sm-regular appearance-none px-3 py-2 pr-8",
            "text-text-input-base-default",
            "focus:border-border-input-focused focus:outline-none",
            "focus:hover:border-border-input-focused focus:hover:bg-bg-input-default",
            errors.state == null ? null : shippingSelectErrorBorderClassName,
          )}
        >
          <option value="">{t("statePlaceholder")}</option>
          {regions.map(({ value, title }) => (
            <option key={`${country}-${value}`} value={value}>
              {title}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          <ChevronDownIcon className="text-text-input-base-default size-4" />
        </div>
      </div>
      <FieldError id={errorIds.state} message={errors.state} />
    </div>
  );
}

export function CityStatePostalCodeRow({
  country,
  values,
  errors,
  ids,
  errorIds,
  clearLabel,
  t,
  onUpdate,
  onBlur,
  onClear,
}: CityStatePostalCodeRowProps) {
  const rules = getAddressRules(country);
  const postal = postalFieldCopy[rules.postalKind];
  const regions =
    rules.subdivisions.tag === "Allowlist" ? rules.subdivisions.regions : null;

  return (
    <div className="flex gap-4">
      <div className="flex min-w-0 flex-1 gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <ShippingFieldLabel htmlFor={ids.city}>
            {t("city")}
          </ShippingFieldLabel>
          <Input
            id={ids.city}
            type="text"
            autoComplete="address-level2"
            placeholder={t("cityPlaceholder")}
            value={values.city}
            onChange={(e) => {
              onUpdate("city", e.target.value);
            }}
            onBlur={() => {
              onBlur("city");
            }}
            status={errors.city == null ? "default" : "error"}
            description={errors.city}
            appendIcon={null}
            clearLabel={clearLabel}
            onClear={() => {
              onClear("city");
            }}
          />
        </div>

        <SubdivisionField
          country={country}
          regions={regions}
          values={values}
          errors={errors}
          ids={ids}
          errorIds={errorIds}
          clearLabel={clearLabel}
          t={t}
          onUpdate={onUpdate}
          onBlur={onBlur}
          onClear={onClear}
          stateLabel={t(subdivisionFieldCopy[rules.subdivisionKind].label)}
        />
      </div>

      <div className="flex w-30 shrink-0 flex-col gap-2">
        <ShippingFieldLabel htmlFor={ids.postalCode}>
          {t(postal.shippingLabel)}
        </ShippingFieldLabel>
        <Input
          id={ids.postalCode}
          type="text"
          inputMode={postal.inputMode}
          autoComplete="postal-code"
          placeholder={t(postal.shippingPlaceholder)}
          value={values.postalCode}
          onChange={(e) => {
            onUpdate("postalCode", e.target.value);
          }}
          onBlur={() => {
            onBlur("postalCode");
          }}
          status={errors.postalCode == null ? "default" : "error"}
          description={errors.postalCode}
          appendIcon={null}
          clearLabel={clearLabel}
          onClear={() => {
            onClear("postalCode");
          }}
        />
      </div>
    </div>
  );
}
