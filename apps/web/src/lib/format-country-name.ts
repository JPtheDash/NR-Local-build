const countryDisplayNames = new Intl.DisplayNames(["en"], { type: "region" });

/** Resolve an ISO 3166-1 alpha-2 country code to an English display name. */
export function formatCountryName(countryCode: string): string {
  try {
    return countryDisplayNames.of(countryCode) ?? countryCode;
  } catch {
    return countryCode;
  }
}
