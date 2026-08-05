import { describe, expect, it } from "vitest";

import { selectMainColumnMembers, selectRailMembers } from "./write-view";

describe("selectMainColumnMembers", () => {
  it("returns the copy fields in column order", () => {
    const members = [
      { kind: "field", name: "whyThisMatters" },
      { kind: "field", name: "bodyCopy" },
      { kind: "field", name: "title" },
    ];

    expect(selectMainColumnMembers(members)).toEqual([
      { kind: "field", name: "title" },
      { kind: "field", name: "bodyCopy" },
      { kind: "field", name: "whyThisMatters" },
    ]);
  });

  it("excludes fields assigned to the rail", () => {
    const members = [
      { kind: "field", name: "title" },
      { kind: "field", name: "thinkpiece" },
      { kind: "field", name: "section" },
    ];

    expect(selectMainColumnMembers(members)).toEqual([
      { kind: "field", name: "title" },
    ]);
  });

  it("drops fieldset members named like a kept field", () => {
    const members = [{ kind: "fieldSet", name: "bodyCopy" }];

    expect(selectMainColumnMembers(members)).toEqual([]);
  });

  it("drops error members with no name", () => {
    const members = [{ kind: "error" }];

    expect(selectMainColumnMembers(members)).toEqual([]);
  });
});

describe("selectRailMembers", () => {
  it("returns the metadata fields in rail order", () => {
    const members = [
      { kind: "field", name: "thinkpiece" },
      { kind: "field", name: "section" },
      { kind: "field", name: "isForFastTrack" },
    ];

    expect(selectRailMembers(members)).toEqual([
      { kind: "field", name: "section" },
      { kind: "field", name: "isForFastTrack" },
      { kind: "field", name: "thinkpiece" },
    ]);
  });

  it("excludes fields kept in the main column", () => {
    const members = [
      { kind: "field", name: "title" },
      { kind: "field", name: "section" },
      { kind: "field", name: "bodyCopy" },
    ];

    expect(selectRailMembers(members)).toEqual([
      { kind: "field", name: "section" },
    ]);
  });

  it("drops error members with no name", () => {
    const members = [{ kind: "error" }];

    expect(selectRailMembers(members)).toEqual([]);
  });
});
