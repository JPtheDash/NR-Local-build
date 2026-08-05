import { describe, expect, it } from "vitest";

import { normalizeAssignmentEvent } from "@/lib/slack/normalize-assignment";

describe("normalizeAssignmentEvent", () => {
  it("normalizes a real assignment change and strips the drafts prefix", () => {
    const result = normalizeAssignmentEvent({
      documentId: "drafts.abc123",
      title: "Why the West Won",
      slug: "why-the-west-won",
      assignedUserId: "user-assignee",
      assignedByUserId: "user-editor",
      previousAssignedUserId: "someone-else",
    });

    expect(result).toEqual({
      articleId: "abc123",
      title: "Why the West Won",
      slug: "why-the-west-won",
      assignedUserId: "user-assignee",
      assignedByUserId: "user-editor",
    });
  });

  it("returns null when there is no assignee", () => {
    const result = normalizeAssignmentEvent({
      documentId: "drafts.abc123",
      title: "Untitled",
      assignedUserId: null,
      assignedByUserId: "user-editor",
    });

    expect(result).toBeNull();
  });

  it("returns null when the assignee did not change (status-only event)", () => {
    const result = normalizeAssignmentEvent({
      documentId: "drafts.abc123",
      title: "Untitled",
      assignedUserId: "user-assignee",
      assignedByUserId: "user-editor",
      previousAssignedUserId: "user-assignee",
    });

    expect(result).toBeNull();
  });

  it("returns null for a self-assignment", () => {
    const result = normalizeAssignmentEvent({
      documentId: "drafts.abc123",
      title: "Untitled",
      assignedUserId: "user-1",
      assignedByUserId: "user-1",
      previousAssignedUserId: "someone-else",
    });

    expect(result).toBeNull();
  });

  it("treats a first-time assignment (no previous assignee) as a change", () => {
    const result = normalizeAssignmentEvent({
      documentId: "drafts.abc123",
      assignedUserId: "user-assignee",
      assignedByUserId: "user-editor",
    });

    expect(result?.assignedUserId).toBe("user-assignee");
    expect(result?.title).toBe("Untitled article");
  });
});
