import type { Address } from "recurly";

import { formatCountryName } from "@/lib/format-country-name";
import { trimToOptional } from "@nr/shared/trim-to-optional";

export type FormattedAddress = Readonly<{
  street1?: string;
  street2?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
  lines: readonly string[];
}>;

function formatCityLine(address: Address): string | null {
  const parts = [
    trimToOptional(address.city),
    trimToOptional(address.region),
    trimToOptional(address.postalCode),
  ].filter((part): part is string => part != null);
  return parts.length > 0 ? parts.join(", ") : null;
}

function buildAddressLines(address: Address, country?: string): string[] {
  const lines: string[] = [];

  const street1 = trimToOptional(address.street1);
  if (street1 != null) {
    lines.push(street1);
  }

  const street2 = trimToOptional(address.street2);
  if (street2 != null) {
    lines.push(street2);
  }

  const cityLine = formatCityLine(address);
  if (cityLine != null) {
    lines.push(cityLine);
  }
  if (country != null) {
    lines.push(country);
  }

  return lines;
}

function optionalAddressField(
  key: keyof Omit<FormattedAddress, "lines">,
  value: string | null | undefined,
): Partial<FormattedAddress> {
  const trimmed = trimToOptional(value);
  return trimmed == null ? {} : { [key]: trimmed };
}

function buildAddressFields(
  address: Address,
  country?: string,
): Omit<FormattedAddress, "lines"> {
  return {
    ...optionalAddressField("street1", address.street1),
    ...optionalAddressField("street2", address.street2),
    ...optionalAddressField("city", address.city),
    ...optionalAddressField("region", address.region),
    ...optionalAddressField("postalCode", address.postalCode),
    ...(country == null ? {} : { country }),
  };
}

/** Format a Recurly address (billing or shipping) for display. */
export function mapAddress(
  address: Address | null | undefined,
): FormattedAddress | null {
  if (address == null) {
    return null;
  }

  const countryCode = trimToOptional(address.country);
  const country =
    countryCode == null ? undefined : formatCountryName(countryCode);
  const lines = buildAddressLines(address, country);

  if (lines.length === 0) {
    return null;
  }

  return {
    ...buildAddressFields(address, country),
    lines,
  };
}
