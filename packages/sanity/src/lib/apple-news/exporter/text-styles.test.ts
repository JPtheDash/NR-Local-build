import { describe, expect, it } from "vitest";

import { resolveTheme } from "../theme";
import { createAnfRegistry } from "./registry";
import {
  registerBodyTextStyle,
  registerBylineTextStyle,
  registerDropcapBodyTextStyle,
  registerHeadingTextStyle,
  registerPullquoteTextStyle,
  registerTagTextStyles,
} from "./text-styles";

describe("registerBodyTextStyle", () => {
  it("builds the default body style from theme values", () => {
    const registry = createAnfRegistry();
    const name = registerBodyTextStyle(resolveTheme(undefined), registry);
    expect(name).toBe("default-body");
    expect(registry.componentTextStyles.get("default-body")).toEqual({
      textAlignment: "left",
      fontName: "AvenirNext-Regular",
      fontSize: 18,
      tracking: 0,
      lineHeight: 24,
      textColor: "#4f4f4f",
      linkStyle: { textColor: "#428bca" },
      paragraphSpacingBefore: 18,
      paragraphSpacingAfter: 18,
    });
  });

  it("divides tracking by 100 and truncates line height", () => {
    const registry = createAnfRegistry();
    registerBodyTextStyle(
      resolveTheme({ body_tracking: 50, body_line_height: 26.8 }),
      registry,
    );
    expect(registry.componentTextStyles.get("default-body")).toMatchObject({
      tracking: 0.5,
      lineHeight: 26,
    });
  });

  it("omits the dark conditional when no dark colors are set", () => {
    const registry = createAnfRegistry();
    registerBodyTextStyle(resolveTheme(undefined), registry);
    expect(registry.componentTextStyles.get("default-body")).not.toHaveProperty(
      "conditional",
    );
  });

  it("emits a dark conditional when dark colors are set", () => {
    const registry = createAnfRegistry();
    registerBodyTextStyle(
      resolveTheme({
        body_color_dark: "#ffffff",
        body_link_color_dark: "#89cff0",
      }),
      registry,
    );
    expect(registry.componentTextStyles.get("default-body")).toMatchObject({
      conditional: [
        {
          textColor: "#ffffff",
          linkStyle: { textColor: "#89cff0" },
          conditions: {
            minSpecVersion: "1.14",
            preferredColorScheme: "dark",
          },
        },
      ],
    });
  });
});

describe("registerDropcapBodyTextStyle", () => {
  it("adds a dropCapStyle with clamped line count", () => {
    const registry = createAnfRegistry();
    const name = registerDropcapBodyTextStyle(
      resolveTheme({ dropcap_number_of_lines: 15 }),
      registry,
    );
    expect(name).toBe("dropcapBodyStyle");
    expect(registry.componentTextStyles.get("dropcapBodyStyle")).toMatchObject({
      fontName: "AvenirNext-Regular",
      dropCapStyle: {
        numberOfLines: 10,
        numberOfCharacters: 1,
        padding: 5,
        fontName: "AvenirNext-Bold",
        textColor: "#4f4f4f",
        numberOfRaisedLines: 0,
      },
    });
  });

  it("omits the dropcap background color when unset", () => {
    const registry = createAnfRegistry();
    registerDropcapBodyTextStyle(resolveTheme(undefined), registry);
    const style = registry.componentTextStyles.get("dropcapBodyStyle") as {
      dropCapStyle: Record<string, unknown>;
    };
    expect(style.dropCapStyle).not.toHaveProperty("backgroundColor");
  });

  it("emits a dark conditional for dark dropcap colors", () => {
    const registry = createAnfRegistry();
    registerDropcapBodyTextStyle(
      resolveTheme({ dropcap_color_dark: "#eeeeee" }),
      registry,
    );
    expect(registry.componentTextStyles.get("dropcapBodyStyle")).toMatchObject({
      conditional: [
        {
          dropCapStyle: { textColor: "#eeeeee" },
          conditions: {
            minSpecVersion: "1.14",
            preferredColorScheme: "dark",
          },
        },
      ],
    });
  });
});

describe("registerHeadingTextStyle", () => {
  it("builds heading styles from headerN theme values", () => {
    const registry = createAnfRegistry();
    const name = registerHeadingTextStyle(resolveTheme(undefined), registry, 3);
    expect(name).toBe("default-heading-3");
    expect(registry.componentTextStyles.get("default-heading-3")).toEqual({
      textAlignment: "left",
      fontName: "AvenirNext-Bold",
      fontSize: 24,
      lineHeight: 28,
      textColor: "#333333",
      tracking: 0,
    });
  });
});

describe("registerBylineTextStyle", () => {
  it("omits linkStyle when author links are disabled", () => {
    const registry = createAnfRegistry();
    registerBylineTextStyle(resolveTheme(undefined), registry);
    expect(
      registry.componentTextStyles.get("default-byline"),
    ).not.toHaveProperty("linkStyle");
  });

  it("adds linkStyle when author links are enabled", () => {
    const registry = createAnfRegistry();
    registerBylineTextStyle(
      resolveTheme({ author_links: "yes", author_link_color: "#123abc" }),
      registry,
    );
    expect(registry.componentTextStyles.get("default-byline")).toMatchObject({
      linkStyle: { textColor: "#123abc" },
    });
  });
});

describe("registerPullquoteTextStyle", () => {
  it("applies uppercase transform and hanging punctuation flags", () => {
    const registry = createAnfRegistry();
    registerPullquoteTextStyle(
      resolveTheme({ pullquote_hanging_punctuation: "yes" }),
      registry,
    );
    expect(
      registry.componentTextStyles.get("default-pullquote-left"),
    ).toMatchObject({
      textTransform: "uppercase",
      hangingPunctuation: true,
    });
  });

  it("omits the transform when set to none", () => {
    const registry = createAnfRegistry();
    registerPullquoteTextStyle(
      resolveTheme({ pullquote_transform: "none" }),
      registry,
    );
    expect(
      registry.componentTextStyles.get("default-pullquote-left"),
    ).not.toHaveProperty("textTransform");
  });
});

describe("registerTagTextStyles", () => {
  it("registers cite, code, pre, and samp tag styles", () => {
    const registry = createAnfRegistry();
    registerTagTextStyles(resolveTheme(undefined), registry);
    expect([...registry.textStyles.keys()]).toEqual([
      "default-tag-cite",
      "default-tag-code",
      "default-tag-pre",
      "default-tag-samp",
    ]);
    expect(registry.textStyles.get("default-tag-pre")).toMatchObject({
      fontName: "Menlo-Regular",
      textAlignment: "left",
      paragraphSpacingBefore: 18,
      paragraphSpacingAfter: 18,
    });
  });
});
