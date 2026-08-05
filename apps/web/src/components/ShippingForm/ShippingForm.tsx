"use client";

import { useId, useState } from "react";
import { useT } from "next-i18next/client";

import type { ResolvedCheckoutCountrySettings } from "@nr/sanity/lib/checkout/address-rules";
import { getCountryTitle } from "@nr/sanity/lib/checkout/address-rules";
import { Button } from "@/components/Button/Button";
import { PinIcon } from "@/components/icons/pin";
import { ChevronDownIcon } from "@/components/icons/chevron-down";
import { shippingFormSchema } from "@/lib/checkout/shipping-form-schema";
import type { ShippingFormData } from "@/lib/checkout/shipping-form-schema";
import type { ShippingFormErrors } from "@/components/ShippingForm/ShippingForm.types";
import { CityStatePostalCodeRow } from "@/components/ShippingForm/CityStatePostalCodeRow";
import { FirstLastNameRow } from "@/components/ShippingForm/FirstLastNameRow";
import {
  FieldError,
  ShippingFieldLabel,
} from "@/components/ShippingForm/ShippingForm.shared";
import {
  shippingSelectControlClassName,
  shippingSelectErrorBorderClassName,
} from "@/components/ShippingForm/shipping-select-classes";
import { Input } from "@/components/ui/input/input";
import { cn } from "@/lib/cn";

export type ShippingFormProps = Readonly<{
  countrySettings: ResolvedCheckoutCountrySettings;
  onSubmit: (data: ShippingFormData) => void;
}>;

type ParseIssue = Readonly<{
  path: PropertyKey[];
  message: string;
}>;

function createInitialFormData(defaultCountry: string): ShippingFormData {
  return {
    firstName: "",
    lastName: "",
    company: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    country: defaultCountry,
    state: "",
    postalCode: "",
  };
}

function pickFieldError(
  issues: ParseIssue[],
  path: string,
  t: (key: string) => string,
): string | undefined {
  const issue = issues.find((i) => i.path[0] === path);
  return issue == null ? undefined : t(issue.message);
}

const ERROR_FIELDS = [
  "firstName",
  "lastName",
  "addressLine1",
  "country",
  "city",
  "state",
  "postalCode",
] as const satisfies readonly (keyof ShippingFormData)[];

function buildErrors(
  values: ShippingFormData,
  touched: Set<keyof ShippingFormData>,
  t: (key: string) => string,
  validateAll: boolean,
): ShippingFormErrors {
  const result = shippingFormSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  const { issues } = result.error;
  const errors: ShippingFormErrors = {};
  for (const field of ERROR_FIELDS) {
    if (validateAll || touched.has(field)) {
      const message = pickFieldError(issues, field, t);
      if (message != null) {
        errors[field] = message;
      }
    }
  }
  return errors;
}

export const ShippingForm = ({
  countrySettings,
  onSubmit,
}: ShippingFormProps) => {
  const { t } = useT("shipping");
  const baseId = useId();
  const [values, setValues] = useState<ShippingFormData>(() =>
    createInitialFormData(countrySettings.defaultCountry),
  );
  const [showCompany, setShowCompany] = useState(false);
  const [showAddressLine2, setShowAddressLine2] = useState(false);
  const [errors, setErrors] = useState<ShippingFormErrors>({});
  const [touched, setTouched] = useState<Set<keyof ShippingFormData>>(
    () => new Set(),
  );
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const ids = {
    firstName: `${baseId}-first-name`,
    lastName: `${baseId}-last-name`,
    company: `${baseId}-company`,
    addressLine1: `${baseId}-address-line-1`,
    addressLine2: `${baseId}-address-line-2`,
    country: `${baseId}-country`,
    city: `${baseId}-city`,
    state: `${baseId}-state`,
    postalCode: `${baseId}-postal-code`,
  };

  const errorIds = {
    firstName: `${ids.firstName}-error`,
    lastName: `${ids.lastName}-error`,
    addressLine1: `${ids.addressLine1}-error`,
    country: `${ids.country}-error`,
    city: `${ids.city}-error`,
    state: `${ids.state}-error`,
    postalCode: `${ids.postalCode}-error`,
  };

  const update = (field: keyof ShippingFormData, value: string) => {
    const updated =
      field === "country"
        ? { ...values, country: value, state: "", postalCode: "" }
        : { ...values, [field]: value };
    setValues(updated);
    if (field === "country" || hasSubmitted || touched.has(field)) {
      const nextTouched =
        field === "country"
          ? (() => {
              const next = new Set(touched);
              next.delete("state");
              next.delete("postalCode");
              return next;
            })()
          : touched;
      if (field === "country") {
        setTouched(nextTouched);
      }
      setErrors(buildErrors(updated, nextTouched, t, hasSubmitted));
    }
  };

  const blur = (field: keyof ShippingFormData) => {
    const next = new Set(touched);
    next.add(field);
    setTouched(next);
    setErrors(buildErrors(values, next, t, hasSubmitted));
  };

  const clear = (field: keyof ShippingFormData) => update(field, "");

  const handleSubmit = () => {
    setHasSubmitted(true);
    const newErrors = buildErrors(values, touched, t, true);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }
    onSubmit(values);
  };

  const clearLabel = t("clearField");
  const showCountrySelect = countrySettings.availableCountries.length > 1;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <p className="heading-md-regular themelight text-text-base-primary">
          {t("heading")}
        </p>
        <p className="body-xs-regular text-text-base-secondary">
          {t("requiredFields")}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <FirstLastNameRow
          values={values}
          errors={errors}
          ids={ids}
          clearLabel={clearLabel}
          t={t}
          onUpdate={update}
          onBlur={blur}
          onClear={clear}
        />

        {showCompany ? (
          <div className="flex flex-col gap-2">
            <ShippingFieldLabel htmlFor={ids.company}>
              {t("company")}
            </ShippingFieldLabel>
            <Input
              id={ids.company}
              type="text"
              autoComplete="organization"
              placeholder={t("companyPlaceholder")}
              value={values.company}
              onChange={(e) => {
                update("company", e.target.value);
              }}
              onBlur={() => {
                blur("company");
              }}
              appendIcon={null}
              clearLabel={clearLabel}
              onClear={() => {
                clear("company");
              }}
            />
          </div>
        ) : (
          <Button
            variant="tertiary"
            size="sm"
            onClick={() => {
              setShowCompany(true);
            }}
          >
            {t("addCompany")}
          </Button>
        )}

        <div className="flex flex-col gap-2">
          <ShippingFieldLabel htmlFor={ids.addressLine1}>
            {t("addressLine1")}
          </ShippingFieldLabel>
          <Input
            id={ids.addressLine1}
            type="text"
            autoComplete="address-line1"
            placeholder={t("addressLine1Placeholder")}
            value={values.addressLine1}
            onChange={(e) => {
              update("addressLine1", e.target.value);
            }}
            onBlur={() => {
              blur("addressLine1");
            }}
            status={errors.addressLine1 == null ? "default" : "error"}
            description={errors.addressLine1}
            appendIcon={<PinIcon />}
            showAppendIcon={values.addressLine1.length === 0}
            clearLabel={clearLabel}
            onClear={() => {
              clear("addressLine1");
            }}
          />
        </div>

        {showAddressLine2 ? (
          <div className="flex flex-col gap-2">
            <ShippingFieldLabel htmlFor={ids.addressLine2}>
              {t("addressLine2")}
            </ShippingFieldLabel>
            <Input
              id={ids.addressLine2}
              type="text"
              autoComplete="address-line2"
              placeholder={t("addressLine2Placeholder")}
              value={values.addressLine2}
              onChange={(e) => {
                update("addressLine2", e.target.value);
              }}
              onBlur={() => {
                blur("addressLine2");
              }}
              appendIcon={<PinIcon />}
              showAppendIcon={values.addressLine2.length === 0}
              clearLabel={clearLabel}
              onClear={() => {
                clear("addressLine2");
              }}
            />
          </div>
        ) : (
          <Button
            variant="tertiary"
            size="sm"
            onClick={() => {
              setShowAddressLine2(true);
            }}
          >
            {t("addAddressLine2")}
          </Button>
        )}

        {showCountrySelect ? (
          <div className="flex flex-col gap-2">
            <ShippingFieldLabel htmlFor={ids.country}>
              {t("country")}
            </ShippingFieldLabel>
            <div className="relative">
              <select
                id={ids.country}
                autoComplete="country"
                value={values.country}
                onChange={(e) => {
                  update("country", e.target.value);
                }}
                onBlur={() => {
                  blur("country");
                }}
                aria-invalid={errors.country !== undefined}
                aria-describedby={
                  errors.country == null ? undefined : errorIds.country
                }
                className={cn(
                  shippingSelectControlClassName,
                  "body-sm-regular appearance-none px-3 py-2 pr-8",
                  "text-text-input-base-default",
                  "focus:border-border-input-focused focus:outline-none",
                  "focus:hover:border-border-input-focused focus:hover:bg-bg-input-default",
                  errors.country == null
                    ? null
                    : shippingSelectErrorBorderClassName,
                )}
              >
                {countrySettings.availableCountries.map((code) => (
                  <option key={code} value={code}>
                    {getCountryTitle(code) ?? code}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                <ChevronDownIcon className="text-text-input-base-default size-4" />
              </div>
            </div>
            <FieldError id={errorIds.country} message={errors.country} />
          </div>
        ) : null}

        <CityStatePostalCodeRow
          country={values.country}
          values={values}
          errors={errors}
          ids={ids}
          errorIds={errorIds}
          clearLabel={clearLabel}
          t={t}
          onUpdate={update}
          onBlur={blur}
          onClear={clear}
        />

        <Button variant="primary" size="lg" fullWidth onClick={handleSubmit}>
          {t("continue")}
        </Button>
      </div>
    </div>
  );
};

ShippingForm.displayName = "ShippingForm";
