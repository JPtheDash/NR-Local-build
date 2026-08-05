import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/db", async () => {
  const { createTestDb } = await import("@/lib/test/pglite-db");
  const db = await createTestDb();
  return { getDb: () => db };
});

import { getDb } from "@/lib/db/db";
import { articleGifts, pdfBundles } from "@/lib/db/schema";
import { dbStore } from "@/lib/db/store";

const BUNDLE_1 = "11111111-1111-4111-8111-111111111111";
const BUNDLE_2 = "22222222-2222-4222-8222-222222222222";

const pending = {
  bundleId: BUNDLE_1,
  clerkUserId: "user_1",
  articleIds: ["article-a", "article-b"],
  recommId: "rec-1",
  createdAt: "2026-07-06T00:00:00.000Z",
};

const record = {
  bundleId: BUNDLE_1,
  clerkUserId: "user_1",
  articleIds: ["article-a", "article-b"],
  recommId: "rec-1",
  invoiceId: "invoice-1",
  purchasedAt: "2026-07-06T00:05:00.000Z",
};

const gift = {
  clerkUserId: "user_1",
  recipientEmail: "friend@example.com",
  articleId: "article_1",
  articleSlug: "example-slug",
  meterMonth: "202607",
  expiresAt: new Date("2026-08-06T00:00:00.000Z"),
};

describe("dbStore.articleGifts", () => {
  beforeEach(async () => {
    await getDb().delete(articleGifts);
  });

  it("stores a gift and returns it by id", async () => {
    const id = await dbStore.articleGifts.insert(gift);

    const stored = await dbStore.articleGifts.get(id);
    expect(stored).toMatchObject({
      id,
      clerkUserId: "user_1",
      recipientEmail: "friend@example.com",
      articleId: "article_1",
      articleSlug: "example-slug",
      meterMonth: "202607",
      expiresAt: "2026-08-06T00:00:00.000Z",
    });
    expect(typeof stored?.createdAt).toBe("string");
    expect(await dbStore.articleGifts.get(id + 1)).toBeNull();
  });

  it("counts gifts for a user and month", async () => {
    await dbStore.articleGifts.insert(gift);
    await dbStore.articleGifts.insert({
      ...gift,
      meterMonth: "202607",
    });
    await dbStore.articleGifts.insert({
      ...gift,
      meterMonth: "202606",
    });

    expect(
      await dbStore.articleGifts.countForUserMonth("user_1", "202607"),
    ).toBe(2);
    expect(
      await dbStore.articleGifts.countForUserMonth("user_1", "202606"),
    ).toBe(1);
    expect(
      await dbStore.articleGifts.countForUserMonth("user_2", "202607"),
    ).toBe(0);
  });
});

describe("dbStore.pdfBundles", () => {
  beforeEach(async () => {
    await getDb().delete(pdfBundles);
  });

  it("stores and returns a pending bundle by id", async () => {
    await dbStore.pdfBundles.putPending(pending);

    expect(await dbStore.pdfBundles.getPendingById(BUNDLE_1)).toEqual(pending);
    expect(await dbStore.pdfBundles.getPendingById(BUNDLE_2)).toBeNull();
  });

  it("finalizes a bundle and makes it readable by id", async () => {
    expect(await dbStore.pdfBundles.finalize(record)).toBe(true);
    expect(await dbStore.pdfBundles.get(BUNDLE_1)).toEqual(record);
    expect(await dbStore.pdfBundles.get(BUNDLE_2)).toBeNull();
  });

  it("dedupes finalization on invoice id", async () => {
    expect(await dbStore.pdfBundles.finalize(record)).toBe(true);
    expect(
      await dbStore.pdfBundles.finalize({ ...record, bundleId: BUNDLE_2 }),
    ).toBe(false);
    expect(await dbStore.pdfBundles.get(BUNDLE_2)).toBeNull();
  });

  it("does not re-finalize an already fulfilled bundle", async () => {
    expect(await dbStore.pdfBundles.finalize(record)).toBe(true);
    expect(await dbStore.pdfBundles.finalize(record)).toBe(false);
  });

  it("reports invoice fulfillment", async () => {
    expect(await dbStore.pdfBundles.isInvoiceFulfilled("invoice-1")).toBe(
      false,
    );
    await dbStore.pdfBundles.finalize(record);
    expect(await dbStore.pdfBundles.isInvoiceFulfilled("invoice-1")).toBe(true);
  });

  it("clears the pending bundle when finalized", async () => {
    await dbStore.pdfBundles.putPending(pending);

    await dbStore.pdfBundles.finalize(record);

    expect(await dbStore.pdfBundles.getPendingById(BUNDLE_1)).toBeNull();
  });

  it("stores the generated pdf on fulfilled bundles only", async () => {
    const pdf = Buffer.from("%PDF-fake");

    await dbStore.pdfBundles.writePdf(BUNDLE_1, pdf);
    expect(await dbStore.pdfBundles.readPdf(BUNDLE_1)).toBeNull();

    await dbStore.pdfBundles.finalize(record);
    expect(await dbStore.pdfBundles.readPdf(BUNDLE_1)).toBeNull();

    await dbStore.pdfBundles.writePdf(BUNDLE_1, pdf);
    expect(await dbStore.pdfBundles.readPdf(BUNDLE_1)).toEqual(pdf);
  });
});
