import { describe, expect, it } from "vitest";

import { flatMapDefined } from "./flat-map-defined";

describe("flatMapDefined", () => {
  it("maps items and drops nullish inputs and results", () => {
    expect(
      flatMapDefined([1, null, 2, undefined, 3], (value) =>
        value % 2 === 0 ? value * 10 : null,
      ),
    ).toEqual([20]);
  });

  it("returns an empty array for nullish collections", () => {
    expect(flatMapDefined(null, (value: number) => value)).toEqual([]);
    expect(flatMapDefined(undefined, (value: number) => value)).toEqual([]);
  });
});
