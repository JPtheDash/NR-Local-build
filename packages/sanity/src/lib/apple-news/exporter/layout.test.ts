import { describe, expect, it } from "vitest";

import { resolveTheme } from "../theme";
import {
  getAlignmentOffset,
  getBodyColumnSpan,
  getBodyOffset,
  getLayoutColumns,
  registerAnchorLayout,
  registerBodyLayout,
  registerFullWidthLayout,
} from "./layout";
import { createAnfRegistry } from "./registry";

describe("getLayoutColumns", () => {
  it("returns 7 for left-oriented bodies", () => {
    expect(getLayoutColumns(resolveTheme({ body_orientation: "left" }))).toBe(
      7,
    );
  });

  it("returns 9 for centered bodies", () => {
    expect(getLayoutColumns(resolveTheme({ body_orientation: "center" }))).toBe(
      9,
    );
  });

  it("returns 7 for right-oriented bodies", () => {
    expect(getLayoutColumns(resolveTheme({ body_orientation: "right" }))).toBe(
      7,
    );
  });

  it("honors the column override when enabled and positive", () => {
    expect(
      getLayoutColumns(
        resolveTheme({ layout_columns_override: "yes", layout_columns: 12 }),
      ),
    ).toBe(12);
  });

  it("ignores the override when it is zero", () => {
    expect(
      getLayoutColumns(
        resolveTheme({ layout_columns_override: "yes", layout_columns: 0 }),
      ),
    ).toBe(7);
  });

  it("ignores the column count when the override flag is off", () => {
    expect(
      getLayoutColumns(
        resolveTheme({ layout_columns_override: "no", layout_columns: 12 }),
      ),
    ).toBe(7);
  });
});

describe("getBodyColumnSpan", () => {
  it("returns 6 for left orientation", () => {
    expect(getBodyColumnSpan(resolveTheme({ body_orientation: "left" }))).toBe(
      6,
    );
  });

  it("returns 7 for center orientation", () => {
    expect(
      getBodyColumnSpan(resolveTheme({ body_orientation: "center" })),
    ).toBe(7);
  });
});

describe("getBodyOffset", () => {
  it("returns 0 for left orientation", () => {
    expect(getBodyOffset(resolveTheme({ body_orientation: "left" }))).toBe(0);
  });

  it("returns columns minus span for right orientation", () => {
    expect(getBodyOffset(resolveTheme({ body_orientation: "right" }))).toBe(1);
  });

  it("returns the floored half remainder for center orientation", () => {
    expect(getBodyOffset(resolveTheme({ body_orientation: "center" }))).toBe(1);
  });
});

describe("getAlignmentOffset", () => {
  it("returns 3 for left orientation", () => {
    expect(getAlignmentOffset(resolveTheme({ body_orientation: "left" }))).toBe(
      3,
    );
  });

  it("returns 5 for center orientation", () => {
    expect(
      getAlignmentOffset(resolveTheme({ body_orientation: "center" })),
    ).toBe(5);
  });
});

describe("registerBodyLayout", () => {
  it("registers the body layout with offset, span, and margins", () => {
    const registry = createAnfRegistry();
    const name = registerBodyLayout(registry, resolveTheme(undefined));
    expect(name).toBe("body-layout");
    expect(registry.componentLayouts.get("body-layout")).toEqual({
      columnStart: 0,
      columnSpan: 6,
      margin: { top: 12, bottom: 12 },
    });
  });
});

describe("registerFullWidthLayout", () => {
  it("spans all columns for non-centered bodies", () => {
    const registry = createAnfRegistry();
    registerFullWidthLayout(registry, resolveTheme(undefined), "test-layout");
    expect(registry.componentLayouts.get("test-layout")).toEqual({
      columnStart: 0,
      columnSpan: 7,
    });
  });

  it("narrows to the body width for centered bodies", () => {
    const registry = createAnfRegistry();
    registerFullWidthLayout(
      registry,
      resolveTheme({ body_orientation: "center" }),
      "test-layout",
    );
    expect(registry.componentLayouts.get("test-layout")).toEqual({
      columnStart: 1,
      columnSpan: 7,
    });
  });

  it("merges extra layout properties", () => {
    const registry = createAnfRegistry();
    registerFullWidthLayout(registry, resolveTheme(undefined), "test-layout", {
      margin: { top: 30, bottom: 30 },
    });
    expect(registry.componentLayouts.get("test-layout")).toEqual({
      columnStart: 0,
      columnSpan: 7,
      margin: { top: 30, bottom: 30 },
    });
  });
});

describe("registerAnchorLayout", () => {
  it("places the left anchor at the body offset", () => {
    const registry = createAnfRegistry();
    registerAnchorLayout(registry, resolveTheme(undefined), "left");
    expect(registry.componentLayouts.get("anchor-layout-left")).toEqual({
      columnStart: 0,
      columnSpan: 3,
    });
  });

  it("places the right anchor at the far edge of the body", () => {
    const registry = createAnfRegistry();
    registerAnchorLayout(registry, resolveTheme(undefined), "right");
    expect(registry.componentLayouts.get("anchor-layout-right")).toEqual({
      columnStart: 3,
      columnSpan: 3,
    });
  });
});
