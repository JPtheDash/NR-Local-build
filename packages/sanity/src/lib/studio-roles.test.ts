import { describe, expect, it } from "vitest";

import { STUDIO_ROLES, userHasStudioRole } from "./studio-roles";

describe("userHasStudioRole", () => {
  it("matches a user holding the role", () => {
    const user = { roles: [{ name: "business-leader" }, { name: "editor" }] };
    expect(userHasStudioRole(user, STUDIO_ROLES.businessLeader)).toBe(true);
  });

  it("rejects a user without the role", () => {
    const user = { roles: [{ name: "editor" }] };
    expect(userHasStudioRole(user, STUDIO_ROLES.businessLeader)).toBe(false);
  });

  it("rejects a missing user", () => {
    expect(userHasStudioRole(null, STUDIO_ROLES.businessLeader)).toBe(false);
  });

  it("rejects a user with no roles array", () => {
    expect(userHasStudioRole({}, STUDIO_ROLES.businessLeader)).toBe(false);
  });
});
