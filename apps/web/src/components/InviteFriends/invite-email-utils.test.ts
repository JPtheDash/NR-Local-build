import { describe, expect, it } from "vitest";

import {
  canSubmitInvites,
  isValidEmail,
} from "@/components/InviteFriends/invite-email-utils";

describe("isValidEmail", () => {
  it("accepts a well-formed email address", () => {
    expect(isValidEmail("testmail@mail.com")).toBe(true);
  });

  it("accepts another valid address with trimming", () => {
    expect(isValidEmail("  valid@example.com  ")).toBe(true);
  });

  it("rejects an address without a top-level domain", () => {
    expect(isValidEmail("testmail@mail")).toBe(false);
  });

  it("rejects an address without @", () => {
    expect(isValidEmail("notanemail")).toBe(false);
  });

  it("rejects an empty string", () => {
    expect(isValidEmail("")).toBe(false);
  });
});

describe("canSubmitInvites", () => {
  it("returns false when every field is empty", () => {
    expect(canSubmitInvites(["", "", ""])).toBe(false);
  });

  it("returns false when a filled address is invalid", () => {
    expect(canSubmitInvites(["testmail@mail", ""])).toBe(false);
  });

  it("returns true when at least one filled address is valid", () => {
    expect(canSubmitInvites(["valid@example.com", ""])).toBe(true);
  });

  it("returns false when one filled address is valid and another is invalid", () => {
    expect(canSubmitInvites(["valid@example.com", "testmail@mail"])).toBe(
      false,
    );
  });
});
