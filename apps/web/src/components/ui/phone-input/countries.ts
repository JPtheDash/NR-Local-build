import { getCountries, getCountryCallingCode } from "libphonenumber-js/min";
import type { CountryCode } from "libphonenumber-js/min";

import { formatCountryName } from "@/lib/format-country-name";

export type Country = Readonly<{
  /** Stable option id used as the Select value. */
  value: string;
  /** Full display name shown in the dropdown list. */
  label: string;
  /** Dial code shown in the compact trigger, e.g. `+1`. */
  dialCode: string;
  /** Group heading the country belongs to. */
  group: string;
}>;

const toCountry = (code: CountryCode): Country => {
  const name = formatCountryName(code);
  const dialCode = `+${getCountryCallingCode(code)}`;

  return {
    value: code,
    label: `${name} ${dialCode}`,
    dialCode,
    group: name.charAt(0).toUpperCase(),
  };
};

/** Every dialable country/territory from libphonenumber-js, sorted alphabetically with the US pinned first. */
export const COUNTRIES: readonly Country[] = getCountries()
  .map(toCountry)
  .toSorted((a, b) => {
    if (a.value === "US") {
      return -1;
    }
    if (b.value === "US") {
      return 1;
    }
    return a.label.localeCompare(b.label);
  });

export type CountryGroup = Readonly<{
  label: string;
  countries: readonly Country[];
}>;

/** Groups countries by their `group` field, preserving first-seen order. */
export const groupCountries = (
  countries: readonly Country[],
): readonly CountryGroup[] => {
  const order: string[] = [];
  const grouped = new Map<string, Country[]>();

  for (const country of countries) {
    const existing = grouped.get(country.group);
    if (existing == null) {
      grouped.set(country.group, [country]);
      order.push(country.group);
    } else {
      existing.push(country);
    }
  }

  return order.map((label) => ({
    label,
    countries: grouped.get(label) ?? [],
  }));
};
