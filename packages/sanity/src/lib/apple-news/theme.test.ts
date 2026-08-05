import { describe, expect, it } from "vitest";

import { EXAMPLE_THEMES } from "./example-themes";
import { APPLE_NEWS_FONTS, WP_COMPAT_FONTS } from "./fonts";
import {
  parseImportedTheme,
  resolveTheme,
  serializeThemeForExport,
  validateThemeValues,
} from "./theme";
import { APPLE_NEWS_THEME_DEFAULTS } from "./theme-defaults";
import { THEME_OPTION_GROUPS, THEME_OPTION_SPECS } from "./theme-groups";
import type { AppleNewsThemeValues } from "./theme-types";

describe("resolveTheme", () => {
  it("returns the defaults when given undefined", () => {
    expect(resolveTheme(undefined)).toEqual(APPLE_NEWS_THEME_DEFAULTS);
  });

  it("returns the defaults when given an empty object", () => {
    expect(resolveTheme({})).toEqual(APPLE_NEWS_THEME_DEFAULTS);
  });

  it("merges provided values over the defaults", () => {
    const resolved = resolveTheme({ body_size: 20, body_color: "#111111" });
    expect(resolved.body_size).toBe(20);
    expect(resolved.body_color).toBe("#111111");
    expect(resolved.body_font).toBe("AvenirNext-Regular");
  });

  it("coerces numeric strings to integers and floats", () => {
    const resolved = resolveTheme({
      body_size: "21",
      slug_line_height: "27.5",
    } as unknown as Partial<AppleNewsThemeValues>);
    expect(resolved.body_size).toBe(21);
    expect(resolved.slug_line_height).toBe(27.5);
  });

  it("truncates fractional values for integer options", () => {
    const resolved = resolveTheme({ body_size: 18.9 });
    expect(resolved.body_size).toBe(18);
  });

  it("coerces truthy and falsy values to booleans", () => {
    const truthy = resolveTheme({
      cover_caption: 1,
    } as unknown as Partial<AppleNewsThemeValues>);
    expect(truthy.cover_caption).toBe(true);
    const falsy = resolveTheme({
      cover_caption: 0,
    } as unknown as Partial<AppleNewsThemeValues>);
    expect(falsy.cover_caption).toBe(false);
  });

  it("falls back to the default when a number cannot be parsed", () => {
    const resolved = resolveTheme({
      body_size: "not-a-number",
    } as unknown as Partial<AppleNewsThemeValues>);
    expect(resolved.body_size).toBe(18);
  });

  it("drops unknown keys", () => {
    const resolved = resolveTheme({
      enable_advertisement: "yes",
    } as unknown as Partial<AppleNewsThemeValues>);
    expect(resolved).toEqual(APPLE_NEWS_THEME_DEFAULTS);
    expect(resolved).not.toHaveProperty("enable_advertisement");
  });

  it("drops meta_component_order entries that are not strings", () => {
    const resolved = resolveTheme({
      meta_component_order: ["cover", 42, "title"],
    } as unknown as Partial<AppleNewsThemeValues>);
    expect(resolved.meta_component_order).toEqual(["cover", "title"]);
  });

  it("replaces a non-object json_templates value with the default", () => {
    const resolved = resolveTheme({
      json_templates: [],
    } as unknown as Partial<AppleNewsThemeValues>);
    expect(resolved.json_templates).toEqual({});
  });
});

describe("validateThemeValues", () => {
  it("accepts an empty object", () => {
    expect(validateThemeValues({})).toEqual([]);
  });

  it("accepts 3-digit and 6-digit hex colors", () => {
    expect(validateThemeValues({ body_color: "#abc" })).toEqual([]);
    expect(validateThemeValues({ body_color: "#A1B2C3" })).toEqual([]);
  });

  it("rejects a malformed hex color", () => {
    const errors = validateThemeValues({ body_color: "#zzz" });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("body_color");
  });

  it("rejects a color missing the leading hash", () => {
    const errors = validateThemeValues({ body_color: "4f4f4f" });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("body_color");
  });

  it("rejects an empty string for a required color", () => {
    const errors = validateThemeValues({ body_color: "" });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("body_color");
  });

  it("allows an empty string for dark-variant colors", () => {
    expect(validateThemeValues({ body_color_dark: "" })).toEqual([]);
    expect(validateThemeValues({ table_border_color_dark: "" })).toEqual([]);
  });

  it("allows an empty string for optional background colors", () => {
    expect(validateThemeValues({ dropcap_background_color: "" })).toEqual([]);
    expect(validateThemeValues({ aside_background_color: "" })).toEqual([]);
  });

  it("rejects a font that is not in the allowlist", () => {
    const errors = validateThemeValues({ body_font: "ComicSansMS" });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("body_font");
  });

  it("accepts an allowlisted font", () => {
    expect(validateThemeValues({ body_font: "Georgia" })).toEqual([]);
  });

  it("accepts the WordPress-compat fallback fonts", () => {
    expect(validateThemeValues({ dropcap_font: "GentiumBasic" })).toEqual([]);
    expect(validateThemeValues({ header2_font: "OpenSans-Bold" })).toEqual([]);
    expect(
      validateThemeValues({ blockquote_font: "OpenSans-Regular" }),
    ).toEqual([]);
  });

  it("rejects a select value outside its options", () => {
    const errors = validateThemeValues({
      body_orientation: "diagonal",
    } as unknown as Partial<AppleNewsThemeValues>);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("body_orientation");
  });

  it("accepts a valid select value", () => {
    expect(validateThemeValues({ body_orientation: "center" })).toEqual([]);
  });

  it("rejects unknown meta_component_order entries", () => {
    const errors = validateThemeValues({
      meta_component_order: ["cover", "sidebar"],
    } as unknown as Partial<AppleNewsThemeValues>);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("sidebar");
  });

  it("accepts all seven meta component names", () => {
    expect(
      validateThemeValues({
        meta_component_order: [
          "cover",
          "title",
          "slug",
          "byline",
          "author",
          "date",
          "intro",
        ],
      }),
    ).toEqual([]);
  });

  it("collects multiple errors at once", () => {
    const errors = validateThemeValues({
      body_color: "#zzz",
      body_font: "ComicSansMS",
    });
    expect(errors).toHaveLength(2);
  });
});

describe("parseImportedTheme", () => {
  it("rejects a non-object payload", () => {
    expect(parseImportedTheme("not an object")).toEqual({
      error: "Imported theme must be a JSON object",
    });
  });

  it("rejects an array payload", () => {
    expect(parseImportedTheme([])).toEqual({
      error: "Imported theme must be a JSON object",
    });
  });

  it("rejects a payload without a theme_name", () => {
    expect(parseImportedTheme({ body_size: 20 })).toEqual({
      error: "Imported theme is missing a theme_name",
    });
  });

  it("rejects a payload with invalid values", () => {
    const result = parseImportedTheme({
      theme_name: "Broken",
      body_color: "not-a-color",
    });
    expect(result).toHaveProperty("error");
  });

  it("extracts the name and drops unknown keys", () => {
    const result = parseImportedTheme({
      theme_name: "My Theme",
      body_size: 20,
      enable_advertisement: "yes",
    });
    if ("error" in result) {
      throw new Error(`Unexpected error: ${result.error}`);
    }
    expect(result.name).toBe("My Theme");
    expect(result.values.body_size).toBe(20);
    expect(result.values).not.toHaveProperty("enable_advertisement");
  });

  it("coerces numeric strings during import", () => {
    const result = parseImportedTheme({
      theme_name: "Coerced",
      body_size: "22",
    });
    if ("error" in result) {
      throw new Error(`Unexpected error: ${result.error}`);
    }
    expect(result.values.body_size).toBe(22);
  });

  it("round-trips through serializeThemeForExport", () => {
    const overrides: Partial<AppleNewsThemeValues> = {
      body_size: 21,
      body_color: "#123456",
      body_color_dark: "#654321",
      meta_component_order: ["title", "byline", "cover"],
    };
    const exported = serializeThemeForExport("Round Trip", overrides);
    const parsed = parseImportedTheme(exported);
    if ("error" in parsed) {
      throw new Error(`Unexpected error: ${parsed.error}`);
    }
    expect(parsed.name).toBe("Round Trip");
    expect(resolveTheme(parsed.values)).toEqual(resolveTheme(overrides));
  });
});

describe("serializeThemeForExport", () => {
  it("emits theme_name plus every resolved option key", () => {
    const exported = serializeThemeForExport("Export Test", { body_size: 20 });
    expect(exported.theme_name).toBe("Export Test");
    expect(exported.body_size).toBe(20);
    expect(exported.body_font).toBe("AvenirNext-Regular");
    expect(Object.keys(exported).sort()).toEqual(
      [...Object.keys(APPLE_NEWS_THEME_DEFAULTS), "theme_name"].sort(),
    );
  });
});

describe("THEME_OPTION_GROUPS", () => {
  it("covers every default key exactly once", () => {
    const groupKeys = THEME_OPTION_GROUPS.flatMap((group) => group.keys);
    const defaultKeys = Object.keys(APPLE_NEWS_THEME_DEFAULTS);
    const missing = defaultKeys.filter(
      (key) => !groupKeys.includes(key as keyof AppleNewsThemeValues),
    );
    const extra = groupKeys.filter((key) => !defaultKeys.includes(key));
    expect(missing).toEqual([]);
    expect(extra).toEqual([]);
    expect(groupKeys).toHaveLength(new Set(groupKeys).size);
    expect(groupKeys).toHaveLength(defaultKeys.length);
  });

  it("has specs for exactly the default keys", () => {
    expect(Object.keys(THEME_OPTION_SPECS).sort()).toEqual(
      Object.keys(APPLE_NEWS_THEME_DEFAULTS).sort(),
    );
  });
});

describe("APPLE_NEWS_FONTS", () => {
  it("is sorted and unique", () => {
    expect([...APPLE_NEWS_FONTS].sort()).toEqual([...APPLE_NEWS_FONTS]);
    expect(new Set(APPLE_NEWS_FONTS).size).toBe(APPLE_NEWS_FONTS.length);
  });

  it("does not overlap with the WordPress-compat fonts", () => {
    expect(APPLE_NEWS_FONTS.filter((f) => WP_COMPAT_FONTS.includes(f))).toEqual(
      [],
    );
  });
});

describe("EXAMPLE_THEMES", () => {
  it("contains the six bundled themes in order", () => {
    expect(EXAMPLE_THEMES.map((theme) => theme.name)).toEqual([
      "Classic",
      "Colorful",
      "Dark",
      "Default",
      "Modern",
      "Pastel",
    ]);
  });

  it("does not carry WordPress screenshot paths", () => {
    expect(EXAMPLE_THEMES[0]?.values).not.toHaveProperty("screenshot_url");
  });

  it("Classic validates cleanly", () => {
    expect(validateThemeValues(EXAMPLE_THEMES[0]?.values ?? {})).toEqual([]);
  });

  it("Colorful validates cleanly", () => {
    expect(validateThemeValues(EXAMPLE_THEMES[1]?.values ?? {})).toEqual([]);
  });

  it("Dark validates cleanly", () => {
    expect(validateThemeValues(EXAMPLE_THEMES[2]?.values ?? {})).toEqual([]);
  });

  it("Default validates cleanly", () => {
    expect(validateThemeValues(EXAMPLE_THEMES[3]?.values ?? {})).toEqual([]);
  });

  it("Modern validates cleanly", () => {
    expect(validateThemeValues(EXAMPLE_THEMES[4]?.values ?? {})).toEqual([]);
  });

  it("Pastel validates cleanly", () => {
    expect(validateThemeValues(EXAMPLE_THEMES[5]?.values ?? {})).toEqual([]);
  });
});
