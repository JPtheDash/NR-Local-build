import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

import { getDb } from "@/lib/db/db";
import { customerioProjectedEmails } from "@/lib/db/schema";
import { dbStore } from "@/lib/db/store";

describe("dbStore.customerioProjectedEmails", () => {
  beforeEach(async () => {
    await getDb().delete(customerioProjectedEmails);
  });

  it("returns null for a user that was never projected", async () => {
    expect(await dbStore.customerioProjectedEmails.get("user_1")).toBeNull();
  });

  it("records and returns the projected email", async () => {
    await dbStore.customerioProjectedEmails.set("user_1", "a@example.com");
    expect(await dbStore.customerioProjectedEmails.get("user_1")).toBe(
      "a@example.com",
    );
  });

  it("upserts on re-projection under a new email", async () => {
    await dbStore.customerioProjectedEmails.set("user_1", "a@example.com");
    await dbStore.customerioProjectedEmails.set("user_1", "b@example.com");
    expect(await dbStore.customerioProjectedEmails.get("user_1")).toBe(
      "b@example.com",
    );
    expect(await getDb().select().from(customerioProjectedEmails)).toHaveLength(
      1,
    );
  });
});
