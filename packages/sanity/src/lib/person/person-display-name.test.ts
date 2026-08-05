import { describe, expect, it } from "vitest";

import { personDisplayName } from "./person-display-name";

describe("personDisplayName", () => {
  it("prefers displayNameByline", () => {
    expect(
      personDisplayName({
        displayNameByline: "Jane Doe",
        firstName: "Jane",
        lastName: "Smith",
      }),
    ).toBe("Jane Doe");
  });

  it("composes from name parts when byline is absent", () => {
    expect(
      personDisplayName({
        firstName: "Jane",
        middleName: "Q.",
        lastName: "Public",
      }),
    ).toBe("Jane Q. Public");
  });

  it("omits empty middle name", () => {
    expect(
      personDisplayName({
        firstName: "Jane",
        lastName: "Public",
      }),
    ).toBe("Jane Public");
  });
});
