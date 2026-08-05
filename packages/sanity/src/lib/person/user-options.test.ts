import { describe, expect, it } from "vitest";

import { toUserOptions } from "./user-options";

describe("toUserOptions", () => {
  it("labels users by display name when present", () => {
    expect(
      toUserOptions([
        { id: "p1", displayName: "Jane Smith", email: "j@nr.com" },
      ]),
    ).toEqual([{ value: "p1", label: "Jane Smith" }]);
  });

  it("falls back to email, then to id, when display name is absent", () => {
    expect(toUserOptions([{ id: "p2", email: "no-name@nr.com" }])).toEqual([
      { value: "p2", label: "no-name@nr.com" },
    ]);
    expect(toUserOptions([{ id: "p3" }])).toEqual([
      { value: "p3", label: "p3" },
    ]);
  });

  it("sorts options alphabetically by label", () => {
    const options = toUserOptions([
      { id: "p1", displayName: "Zoe" },
      { id: "p2", displayName: "Adam" },
      { id: "p3", displayName: "Maya" },
    ]);

    expect(options.map((option) => option.label)).toEqual([
      "Adam",
      "Maya",
      "Zoe",
    ]);
  });
});
