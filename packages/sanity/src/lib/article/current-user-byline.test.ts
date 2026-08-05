import { describe, expect, it } from "vitest";

import { bylineInitialValueForPerson } from "./current-user-byline";

describe("bylineInitialValueForPerson", () => {
  it("builds a byline referencing the person when an id is given", () => {
    expect(bylineInitialValueForPerson("person-123", "key-1")).toEqual({
      byline: {
        authors: [{ _type: "reference", _ref: "person-123", _key: "key-1" }],
      },
    });
  });

  it("returns an empty object when no person is matched", () => {
    expect(bylineInitialValueForPerson(null, "key-1")).toEqual({});
  });
});
