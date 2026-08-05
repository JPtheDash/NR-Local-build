import { describe, expect, it } from "vitest";

import { resolveTheme } from "../../theme";
import { createAnfRegistry } from "../registry";
import { buildBodyComponent, isAutoDropcapEligible } from "./body";

const longText = `${"a".repeat(99)}b`;

describe("isAutoDropcapEligible", () => {
  it("accepts text meeting the default minimum length", () => {
    expect(isAutoDropcapEligible(resolveTheme(undefined), longText)).toBe(true);
  });

  it("rejects text below the minimum length", () => {
    expect(isAutoDropcapEligible(resolveTheme(undefined), "a".repeat(99))).toBe(
      false,
    );
  });

  it("rejects text starting with punctuation", () => {
    expect(
      isAutoDropcapEligible(resolveTheme(undefined), `"${"a".repeat(120)}`),
    ).toBe(false);
  });

  it("rejects everything when the theme disables dropcaps", () => {
    expect(
      isAutoDropcapEligible(resolveTheme({ initial_dropcap: "no" }), longText),
    ).toBe(false);
  });

  it("honors a custom minimum", () => {
    expect(
      isAutoDropcapEligible(resolveTheme({ dropcap_minimum: 5 }), "Hello"),
    ).toBe(true);
  });
});

describe("buildBodyComponent", () => {
  it("builds a plain body component", () => {
    const registry = createAnfRegistry();
    expect(
      buildBodyComponent({
        text: "<p>Hello</p>",
        format: "html",
        theme: resolveTheme(undefined),
        registry,
      }),
    ).toEqual({
      role: "body",
      text: "<p>Hello</p>",
      format: "html",
      textStyle: "default-body",
      layout: "body-layout",
    });
  });

  it("uses the dropcap style when requested", () => {
    const registry = createAnfRegistry();
    expect(
      buildBodyComponent({
        text: "<p>Hello</p>",
        format: "html",
        dropcap: true,
        theme: resolveTheme(undefined),
        registry,
      }),
    ).toMatchObject({ textStyle: "dropcapBodyStyle" });
    expect(registry.componentTextStyles.has("dropcapBodyStyle")).toBe(true);
  });
});
