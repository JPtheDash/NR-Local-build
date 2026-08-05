import { describe, expect, it } from "vitest";

import { cn } from "@/lib/cn";

describe("cn", () => {
  it("joins string class names with a space", () => {
    expect(cn("flex", "items-center")).toBe("flex items-center");
  });

  it("filters out falsy class values", () => {
    expect(cn("gap-2", false, "rounded-md", undefined, null, 0, "p-2")).toBe(
      "gap-2 rounded-md p-2",
    );
  });

  it("flattens arrays of class values", () => {
    expect(cn(["gap-2", "rounded-md"], "p-2")).toBe("gap-2 rounded-md p-2");
  });

  it("merges conflicting Tailwind utilities so the last wins", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
  });

  it("merges conflicting color utilities", () => {
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
  });

  it("returns an empty string when given no inputs", () => {
    expect(cn()).toBe("");
  });
});
