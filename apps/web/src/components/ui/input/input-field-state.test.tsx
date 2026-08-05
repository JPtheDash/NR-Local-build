import { describe, expect, it } from "vitest";

import {
  clearNativeInputValue,
  descriptionLiveRole,
  inputHasValue,
  joinDescribedBy,
  resolveHasValueFromProps,
  syncInputHasValueAttribute,
} from "@/components/ui/input/input-field-state";

describe("joinDescribedBy", () => {
  it("joins multiple description ids", () => {
    expect(joinDescribedBy("field-description", "extra-hint")).toBe(
      "field-description extra-hint",
    );
  });

  it("returns undefined when no ids are provided", () => {
    expect(joinDescribedBy()).toBeUndefined();
  });
});

describe("descriptionLiveRole", () => {
  it("uses alert for error feedback", () => {
    expect(descriptionLiveRole("error")).toBe("alert");
  });

  it("uses status for success feedback", () => {
    expect(descriptionLiveRole("success")).toBe("status");
  });

  it("omits a live region role for default helper text", () => {
    expect(descriptionLiveRole("default")).toBeUndefined();
  });
});

describe("resolveHasValueFromProps", () => {
  it("returns true when value is non-empty", () => {
    expect(resolveHasValueFromProps("jane.doe@email.com")).toBe(true);
  });

  it("returns false when value is empty", () => {
    expect(resolveHasValueFromProps("")).toBe(false);
  });

  it("falls back to defaultValue when value is omitted", () => {
    expect(resolveHasValueFromProps(undefined, "jane.doe@email.com")).toBe(
      true,
    );
  });

  it("returns null when neither value nor defaultValue is provided", () => {
    expect(resolveHasValueFromProps()).toBeNull();
  });
});

describe("inputHasValue", () => {
  it("returns false for an empty string", () => {
    expect(inputHasValue("")).toBe(false);
  });

  it("returns true when the value is non-empty", () => {
    expect(inputHasValue("jane.doe@email.com")).toBe(true);
  });
});

describe("syncInputHasValueAttribute", () => {
  it("sets data-has-value when the input has a value", () => {
    const input = document.createElement("input");
    input.value = "jane.doe@email.com";

    syncInputHasValueAttribute(input);

    expect(input.dataset.hasValue).toBe("");
  });

  it("removes data-has-value when the input is empty", () => {
    const input = document.createElement("input");
    input.dataset.hasValue = "";

    syncInputHasValueAttribute(input);

    expect(input.dataset.hasValue).toBeUndefined();
  });
});

describe("clearNativeInputValue", () => {
  it("clears the native input value", () => {
    const input = document.createElement("input");
    input.value = "jane.doe@email.com";

    clearNativeInputValue(input);

    expect(input.value).toBe("");
  });

  it("removes data-has-value when cleared", () => {
    const input = document.createElement("input");
    input.value = "jane.doe@email.com";
    input.dataset.hasValue = "";

    clearNativeInputValue(input);

    expect(input.dataset.hasValue).toBeUndefined();
  });
});
