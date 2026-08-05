import type { SanityDocument } from "sanity";

import { isPlainObject } from "../../lib/apple-news/plain-object";
import { APPLE_NEWS_THEME_DEFAULTS } from "../../lib/apple-news/theme-defaults";
import type { AppleNewsThemeValues } from "../../lib/apple-news/theme-types";

const parseJsonTemplates = (
  value: unknown,
): Record<string, unknown> | undefined => {
  if (typeof value !== "string" || value.trim() === "") {
    return undefined;
  }
  try {
    const parsed: unknown = JSON.parse(value);
    return isPlainObject(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
};

// The appleNewsTheme document stores flat WP snake_case fields matching
// AppleNewsThemeValues 1:1, except json_templates which is a JSON text field.
export const buildThemeValuesFromDocument = (
  displayed: Partial<SanityDocument>,
): Partial<AppleNewsThemeValues> => {
  const input = new Map(Object.entries(displayed));
  const entries = Object.keys(APPLE_NEWS_THEME_DEFAULTS)
    .map((key) => {
      const value =
        key === "json_templates"
          ? parseJsonTemplates(input.get(key))
          : input.get(key);
      return [key, value] as const;
    })
    .filter(([, value]) => value !== undefined);
  return Object.fromEntries(entries);
};

export const readThemeName = (displayed: Partial<SanityDocument>): string => {
  const { name } = displayed;
  return typeof name === "string" ? name : "";
};
