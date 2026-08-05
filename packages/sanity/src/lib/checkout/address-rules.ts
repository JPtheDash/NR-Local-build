import type { CountryCode } from "./country";
import { COUNTRIES } from "./country";

export type CheckoutRegion = Readonly<{
  value: string;
  title: string;
}>;

export type SubdivisionRules =
  | {
      readonly tag: "Allowlist";
      readonly regions: readonly CheckoutRegion[];
    }
  | { readonly tag: "FreeText" };

export type PostalKind = "usZip" | "caPostal" | "generic";
export type SubdivisionKind = "state" | "province";

export type CountryAddressRules = Readonly<{
  subdivisions: SubdivisionRules;
  postalKind: PostalKind;
  subdivisionKind: SubdivisionKind;
}>;

export type CountryAddressIssue =
  | {
      readonly tag: "EmptySubdivision";
      readonly subdivisionKind: SubdivisionKind;
    }
  | {
      readonly tag: "InvalidSubdivision";
      readonly subdivisionKind: SubdivisionKind;
    }
  | { readonly tag: "InvalidPostal"; readonly postalKind: PostalKind };

const toRegions = (codes: readonly string[]): readonly CheckoutRegion[] =>
  codes.map((code) => ({ value: code, title: code }));

const US_STATE_CODES = [
  "AL",
  "AK",
  "AZ",
  "AR",
  "CA",
  "CO",
  "CT",
  "DC",
  "DE",
  "FL",
  "GA",
  "HI",
  "ID",
  "IL",
  "IN",
  "IA",
  "KS",
  "KY",
  "LA",
  "ME",
  "MD",
  "MA",
  "MI",
  "MN",
  "MS",
  "MO",
  "MT",
  "NE",
  "NV",
  "NH",
  "NJ",
  "NM",
  "NY",
  "NC",
  "ND",
  "OH",
  "OK",
  "OR",
  "PA",
  "RI",
  "SC",
  "SD",
  "TN",
  "TX",
  "UT",
  "VT",
  "VA",
  "WA",
  "WV",
  "WI",
  "WY",
] as const;

const CA_PROVINCE_CODES = [
  "AB",
  "BC",
  "MB",
  "NB",
  "NL",
  "NS",
  "NT",
  "NU",
  "ON",
  "PE",
  "QC",
  "SK",
  "YT",
] as const;

export const US_STATES = toRegions(US_STATE_CODES);
export const CA_PROVINCES = toRegions(CA_PROVINCE_CODES);

const US_ZIP5_PATTERN = /^\d{5}$/;
const US_ZIP9_PATTERN = /^\d{5}-\d{4}$/;
const CA_POSTAL_COMPACT_PATTERN = /^[A-Z]\d[A-Z]\d[A-Z]\d$/;

const parseUsZip = (value: string): string | null => {
  const trimmed = value.trim();
  if (US_ZIP5_PATTERN.test(trimmed) || US_ZIP9_PATTERN.test(trimmed)) {
    return trimmed;
  }
  return null;
};

const parseCaPostal = (value: string): string | null => {
  const compact = value.trim().replaceAll(/[\s-]/g, "").toUpperCase();
  if (!CA_POSTAL_COMPACT_PATTERN.test(compact)) {
    return null;
  }
  return `${compact.slice(0, 3)} ${compact.slice(3)}`;
};

const parseGenericPostal = (value: string): string | null => {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const ADDRESS_RULES: Partial<Record<CountryCode, CountryAddressRules>> = {
  US: {
    subdivisions: { tag: "Allowlist", regions: US_STATES },
    postalKind: "usZip",
    subdivisionKind: "state",
  },
  CA: {
    subdivisions: { tag: "Allowlist", regions: CA_PROVINCES },
    postalKind: "caPostal",
    subdivisionKind: "province",
  },
};

const FALLBACK_ADDRESS_RULES: CountryAddressRules = {
  subdivisions: { tag: "FreeText" },
  postalKind: "generic",
  subdivisionKind: "state",
};

const COUNTRY_CODES = new Set<string>(
  COUNTRIES.map((country) => country.value),
);

const COUNTRY_BY_CODE = new Map<string, string>(
  COUNTRIES.map((country) => [country.value, country.title]),
);

function isCountryCode(code: string): code is CountryCode {
  return COUNTRY_CODES.has(code);
}

export function getAddressRules(country: string): CountryAddressRules {
  if (!isCountryCode(country)) {
    return FALLBACK_ADDRESS_RULES;
  }
  return ADDRESS_RULES[country] ?? FALLBACK_ADDRESS_RULES;
}

export function parsePostalCode(
  country: string,
  postalCode: string,
): string | null {
  switch (getAddressRules(country).postalKind) {
    case "usZip":
      return parseUsZip(postalCode);
    case "caPostal":
      return parseCaPostal(postalCode);
    case "generic":
      return parseGenericPostal(postalCode);
  }
}

export function isValidSubdivision(country: string, state: string): boolean {
  const trimmed = state.trim();
  if (trimmed.length === 0) {
    return false;
  }
  const { subdivisions } = getAddressRules(country);
  switch (subdivisions.tag) {
    case "Allowlist":
      return subdivisions.regions.some((region) => region.value === trimmed);
    case "FreeText":
      return true;
  }
}

export function countryAddressIssues(
  data: Readonly<{ country: string; state: string; postalCode: string }>,
): readonly CountryAddressIssue[] {
  const rules = getAddressRules(data.country);
  const issues: CountryAddressIssue[] = [];
  const state = data.state.trim();

  if (state.length === 0) {
    issues.push({
      tag: "EmptySubdivision",
      subdivisionKind: rules.subdivisionKind,
    });
  } else if (!isValidSubdivision(data.country, state)) {
    issues.push({
      tag: "InvalidSubdivision",
      subdivisionKind: rules.subdivisionKind,
    });
  }

  if (
    data.postalCode.trim().length > 0 &&
    parsePostalCode(data.country, data.postalCode) == null
  ) {
    issues.push({ tag: "InvalidPostal", postalKind: rules.postalKind });
  }

  return issues;
}

export function getCountryTitle(countryCode: string): string | undefined {
  return COUNTRY_BY_CODE.get(countryCode);
}

export type ResolvedCheckoutCountrySettings = Readonly<{
  availableCountries: readonly CountryCode[];
  defaultCountry: CountryCode;
}>;

export function resolveCheckoutCountrySettings(
  raw: {
    availableCountries?: readonly string[] | null;
    defaultCountry?: string | null;
  } | null,
): ResolvedCheckoutCountrySettings {
  const filtered = (raw?.availableCountries ?? ["US"]).filter(isCountryCode);
  const availableCountries: readonly CountryCode[] =
    filtered.length > 0 ? filtered : ["US"];
  return {
    availableCountries,
    defaultCountry:
      availableCountries.find((code) => code === raw?.defaultCountry) ??
      availableCountries[0] ??
      "US",
  };
}
