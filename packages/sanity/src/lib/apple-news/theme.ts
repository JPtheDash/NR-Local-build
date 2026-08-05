import { APPLE_NEWS_FONTS, WP_COMPAT_FONTS } from "./fonts";
import { isPlainObject } from "./plain-object";
import { APPLE_NEWS_THEME_DEFAULTS } from "./theme-defaults";
import type { ThemeOptionSpec } from "./theme-groups";
import { THEME_OPTION_SPECS } from "./theme-groups";
import type { AppleNewsThemeValues } from "./theme-types";
import { META_COMPONENT_NAMES } from "./theme-types";

const HEX_COLOR_PATTERN = /^#([a-f0-9]{3}|[a-f0-9]{6})$/i;

const META_COMPONENT_NAME_STRINGS: readonly string[] = META_COMPONENT_NAMES;

// WP stores optional backgrounds and dark-mode overrides as "" meaning "unset".
const isEmptyColorAllowed = (key: string): boolean =>
  key.endsWith("_dark") || key.endsWith("background_color");

const coerceValue = (spec: ThemeOptionSpec, value: unknown): unknown => {
  switch (spec.type) {
    case "boolean": {
      return Boolean(value);
    }
    case "integer": {
      const parsed = Math.trunc(Number(value));
      return Number.isFinite(parsed) ? parsed : undefined;
    }
    case "float": {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : undefined;
    }
    case "color":
    case "font":
    case "select":
    case "text": {
      return typeof value === "string" ? value : undefined;
    }
    case "array": {
      return Array.isArray(value)
        ? value.filter((entry): entry is string => typeof entry === "string")
        : undefined;
    }
    case "json": {
      return isPlainObject(value) ? value : undefined;
    }
  }
};

const coerceKnownValues = (
  values: Record<string, unknown>,
): Partial<AppleNewsThemeValues> => {
  const input = new Map(Object.entries(values));
  const entries = Object.entries(THEME_OPTION_SPECS)
    .filter(([key]) => input.has(key))
    .map(([key, spec]) => [key, coerceValue(spec, input.get(key))] as const)
    .filter(([, value]) => value !== undefined);
  return Object.fromEntries(entries);
};

export const resolveTheme = (
  values: Partial<AppleNewsThemeValues> | undefined,
): AppleNewsThemeValues => ({
  ...APPLE_NEWS_THEME_DEFAULTS,
  ...(values === undefined ? {} : coerceKnownValues(values)),
});

const validateValue = (
  key: string,
  spec: ThemeOptionSpec,
  value: unknown,
): string[] => {
  if (spec.type === "color") {
    if (value === "" && isEmptyColorAllowed(key)) {
      return [];
    }
    if (typeof value !== "string" || !HEX_COLOR_PATTERN.test(value)) {
      return [`${key}: "${String(value)}" is not a valid hex color`];
    }
    return [];
  }
  if (spec.type === "font") {
    if (
      typeof value !== "string" ||
      (!APPLE_NEWS_FONTS.includes(value) && !WP_COMPAT_FONTS.includes(value))
    ) {
      return [`${key}: "${String(value)}" is not an allowed Apple News font`];
    }
    return [];
  }
  if (spec.type === "select") {
    const options = spec.options ?? [];
    if (typeof value !== "string" || !options.includes(value)) {
      return [`${key}: "${String(value)}" is not one of ${options.join(", ")}`];
    }
    return [];
  }
  if (spec.type === "array") {
    if (!Array.isArray(value)) {
      return [`${key}: must be an array`];
    }
    return value
      .filter(
        (entry) =>
          typeof entry !== "string" ||
          !META_COMPONENT_NAME_STRINGS.includes(entry),
      )
      .map(
        (entry) => `${key}: "${String(entry)}" is not a valid meta component`,
      );
  }
  return [];
};

export const validateThemeValues = (
  values: Partial<AppleNewsThemeValues>,
): string[] => {
  const input = new Map(Object.entries(values));
  return Object.entries(THEME_OPTION_SPECS).flatMap(([key, spec]) => {
    const value = input.get(key);
    if (!input.has(key) || value === undefined) {
      return [];
    }
    return validateValue(key, spec, value);
  });
};

export const parseImportedTheme = (
  json: unknown,
):
  | { name: string; values: Partial<AppleNewsThemeValues> }
  | { error: string } => {
  if (!isPlainObject(json)) {
    return { error: "Imported theme must be a JSON object" };
  }
  const { theme_name: themeName, ...rest } = json;
  if (typeof themeName !== "string" || themeName.trim() === "") {
    return { error: "Imported theme is missing a theme_name" };
  }
  const values = coerceKnownValues(rest);
  const errors = validateThemeValues(values);
  if (errors.length > 0) {
    return { error: errors.join("; ") };
  }
  return { name: themeName, values };
};

export const serializeThemeForExport = (
  name: string,
  values: Partial<AppleNewsThemeValues>,
): Record<string, unknown> => ({
  ...resolveTheme(values),
  theme_name: name,
});
