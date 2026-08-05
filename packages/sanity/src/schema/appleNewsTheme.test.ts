import { describe, expect, it } from "vitest";

import { APPLE_NEWS_THEME_DEFAULTS } from "../lib/apple-news/theme-defaults";
import { appleNewsTheme } from "./appleNewsTheme";

type SchemaField = { name: string; type: string; initialValue?: unknown };

const schemaFields: SchemaField[] = appleNewsTheme.fields.map((field) => ({
  name: field.name,
  type: field.type,
  initialValue: (field as { initialValue?: unknown }).initialValue,
}));

const fieldByName = new Map(schemaFields.map((field) => [field.name, field]));

const THEME_KEYS = Object.keys(APPLE_NEWS_THEME_DEFAULTS);

describe("appleNewsTheme schema", () => {
  it("defines a field for every theme default with the default as initialValue", () => {
    const expected = Object.fromEntries(
      Object.entries(APPLE_NEWS_THEME_DEFAULTS).filter(
        ([key]) => key !== "json_templates",
      ),
    );
    const actual = Object.fromEntries(
      Object.keys(expected).map((key) => [
        key,
        fieldByName.get(key)?.initialValue,
      ]),
    );
    expect(actual).toEqual(expected);
  });

  it("keeps meta_component_order as an array matching the default order", () => {
    expect(fieldByName.get("meta_component_order")).toMatchObject({
      type: "array",
      initialValue: ["cover", "slug", "title", "author", "date"],
    });
  });

  it("stores json_templates as a text field whose initialValue parses to the default", () => {
    const field = fieldByName.get("json_templates");
    expect(field?.type).toBe("text");
    const initial = field?.initialValue;
    const parsed: unknown =
      typeof initial === "string" ? JSON.parse(initial) : (initial ?? {});
    expect(parsed).toEqual(APPLE_NEWS_THEME_DEFAULTS.json_templates);
  });

  it("has no snake_case fields that are not theme keys", () => {
    const known = new Set(THEME_KEYS);
    const unknown = schemaFields
      .map((field) => field.name)
      .filter((name) => name.includes("_") && !known.has(name));
    expect(unknown).toEqual([]);
  });
});
