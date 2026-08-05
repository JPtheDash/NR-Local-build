import { describe, expect, it } from "vitest";

import { onValidationError } from "./on-validation-error";

describe("onValidationError", () => {
  it("throws with each issue's path and message", () => {
    expect(() =>
      onValidationError([{ path: ["FOO"], message: "Required" }]),
    ).toThrow("FOO: Required");
  });

  it("joins multiple path segments with a dot", () => {
    expect(() =>
      onValidationError([{ path: ["FOO", "BAR"], message: "Invalid" }]),
    ).toThrow("FOO.BAR: Invalid");
  });

  it("falls back to '?' when an issue has no path", () => {
    expect(() =>
      onValidationError([{ path: undefined, message: "Something broke" }]),
    ).toThrow("?: Something broke");
  });

  it("mentions the .env path in the error", () => {
    expect(() =>
      onValidationError([{ path: ["FOO"], message: "Required" }]),
    ).toThrow(".env at the repo root");
  });
});
