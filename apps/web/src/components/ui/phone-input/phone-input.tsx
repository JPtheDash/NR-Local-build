"use client";

import { useId, useState } from "react";
import type { ChangeEvent, ComponentPropsWithRef } from "react";

import { Input } from "@/components/ui/input/input";
import { InputDescription } from "@/components/ui/input/input-components";
import type { InputStatus } from "@/components/ui/input/input";
import { inputLabelVariants } from "@/components/ui/input/input-variants";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
} from "@/components/ui/select/select";
import {
  COUNTRIES,
  groupCountries,
} from "@/components/ui/phone-input/countries";
import type { Country } from "@/components/ui/phone-input/countries";
import { cn } from "@/lib/cn";

const resolveDialCode = (countries: readonly Country[], value: string) =>
  countries.find((country) => country.value === value)?.dialCode ?? "";

type HelperTextIds = Readonly<{
  describedBy?: string;
  errorMessage?: string;
}>;

const resolveHelperTextIds = (
  hasHelper: boolean,
  status: InputStatus,
  descriptionId: string,
): HelperTextIds => ({
  describedBy: hasHelper && status !== "error" ? descriptionId : undefined,
  errorMessage: hasHelper && status === "error" ? descriptionId : undefined,
});

type CountryCodeSelectProps = Readonly<{
  countries: readonly Country[];
  status: InputStatus;
  disabled?: boolean;
  countryCode?: string;
  defaultCountryCode?: string;
  onCountryCodeChange?: (value: string) => void;
  defaultOpen?: boolean;
  triggerLabel: string;
}>;

const CountryCodeSelect = ({
  countries,
  status,
  disabled,
  countryCode,
  defaultCountryCode,
  onCountryCodeChange,
  defaultOpen,
  triggerLabel,
}: CountryCodeSelectProps) => {
  const [internalCountryCode, setInternalCountryCode] = useState(
    () => defaultCountryCode ?? countries[0]?.value ?? "",
  );
  const selectedCountryCode = countryCode ?? internalCountryCode;

  const handleCountryChange = (nextValue: string) => {
    if (countryCode === undefined) {
      setInternalCountryCode(nextValue);
    }
    onCountryCodeChange?.(nextValue);
  };

  return (
    <Select
      defaultOpen={defaultOpen}
      disabled={disabled}
      onValueChange={handleCountryChange}
      value={selectedCountryCode}
    >
      <SelectTrigger
        aria-label={triggerLabel}
        className="w-22 shrink-0"
        status={status}
      >
        <span className="truncate">
          {resolveDialCode(countries, selectedCountryCode)}
        </span>
      </SelectTrigger>
      <SelectContent scrollAreaClassName="max-h-60">
        {groupCountries(countries).map((countryGroup) => (
          <SelectGroup key={countryGroup.label}>
            <SelectLabel>{countryGroup.label}</SelectLabel>
            {countryGroup.countries.map((country) => (
              <SelectItem key={country.value} value={country.value}>
                {country.label}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
};

CountryCodeSelect.displayName = "CountryCodeSelect";

type PhoneInputElementProps = Omit<
  ComponentPropsWithRef<"input">,
  "onChange" | "value" | "defaultValue" | "id" | "prefix"
>;

export type PhoneInputProps = Readonly<
  PhoneInputElementProps & {
    id?: string;
    label?: string;
    status?: InputStatus;
    description?: string;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    onClear?: () => void;
    countries?: readonly Country[];
    countryCode?: string;
    defaultCountryCode?: string;
    onCountryCodeChange?: (value: string) => void;
    defaultCountryMenuOpen?: boolean;
    countryCodeLabel?: string;
    placeholder?: string;
    clearLabel?: string;
    className?: string;
  }
>;

export const PhoneInput = ({
  id,
  label = "Your cell phone",
  status = "default",
  description,
  value,
  defaultValue,
  onChange,
  onClear,
  countries = COUNTRIES,
  countryCode,
  defaultCountryCode = "US",
  onCountryCodeChange,
  defaultCountryMenuOpen,
  countryCodeLabel = "Country code",
  placeholder = "(123) 123-1234",
  clearLabel = "Clear",
  disabled,
  className,
  ...inputProps
}: PhoneInputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = useId();

  const hasHelper =
    description != null && (status === "success" || status === "error");
  const { describedBy: helperDescribedBy, errorMessage: helperErrorMessage } =
    resolveHelperTextIds(hasHelper, status, descriptionId);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event.target.value);
  };

  return (
    <div className={cn("flex w-full flex-col items-start gap-2", className)}>
      <label
        className={inputLabelVariants({
          status,
          disabled: disabled === true,
        })}
        htmlFor={inputId}
      >
        {label}
      </label>
      <div className="flex w-full items-start gap-2">
        <CountryCodeSelect
          countries={countries}
          countryCode={countryCode}
          defaultCountryCode={defaultCountryCode}
          defaultOpen={defaultCountryMenuOpen}
          disabled={disabled}
          onCountryCodeChange={onCountryCodeChange}
          status={status}
          triggerLabel={countryCodeLabel}
        />
        <Input
          appendIcon={null}
          aria-describedby={helperDescribedBy}
          aria-errormessage={helperErrorMessage}
          className="min-w-0 flex-1"
          clearLabel={clearLabel}
          defaultValue={defaultValue}
          disabled={disabled}
          id={inputId}
          inputMode="tel"
          onChange={handleInputChange}
          onClear={onClear}
          placeholder={placeholder}
          showAppendIcon={false}
          status={status}
          type="tel"
          value={value}
          {...inputProps}
        />
      </div>
      {hasHelper ? (
        <InputDescription
          disabled={disabled === true}
          id={descriptionId}
          status={status}
        >
          {description}
        </InputDescription>
      ) : null}
    </div>
  );
};

PhoneInput.displayName = "PhoneInput";
