import { beforeEach, describe, expect, it, vi } from "vitest";

function asyncIterableOf<T>(items: readonly T[]): AsyncIterable<T> {
  return {
    [Symbol.asyncIterator]() {
      let index = 0;
      return {
        async next() {
          await Promise.resolve();
          if (index >= items.length) {
            return { done: true as const, value: undefined };
          }
          const value = items.at(index);
          index += 1;
          if (value == null) {
            return { done: true as const, value: undefined };
          }
          return { done: false as const, value };
        },
      };
    },
  };
}

const mocks = vi.hoisted(() => ({
  getInvoice: vi.fn(),
  getInvoicePdf: vi.fn(),
  listInvoicesEach: vi.fn(),
}));

vi.mock("@/lib/recurly/client", () => ({
  getRecurlyClient: () => ({
    getInvoice: mocks.getInvoice,
    getInvoicePdf: mocks.getInvoicePdf,
    listAccountInvoices: () => ({
      each: mocks.listInvoicesEach,
    }),
  }),
}));

import {
  getAccountInvoicePdf,
  invoicePdfPath,
  listAccountInvoiceHistoryPage,
  mapInvoiceStatus,
  mapInvoiceToHistoryItem,
} from "@/lib/billing/invoices";

describe("mapInvoiceStatus", () => {
  it("maps paid and closed invoices to paid", () => {
    expect(mapInvoiceStatus("paid")).toBe("paid");
    expect(mapInvoiceStatus("closed")).toBe("paid");
  });

  it("maps open-like states to open", () => {
    expect(mapInvoiceStatus("open")).toBe("open");
    expect(mapInvoiceStatus("pending")).toBe("open");
  });

  it("maps unknown states to other", () => {
    expect(mapInvoiceStatus("unknown")).toBe("other");
  });
});

describe("mapInvoiceToHistoryItem", () => {
  it("maps a charge invoice into history item fields", () => {
    expect(
      mapInvoiceToHistoryItem({
        id: "inv_1",
        number: "INV-2326-07",
        createdAt: new Date("2026-07-01T00:00:00.000Z"),
        total: 9.99,
        state: "paid",
      }),
    ).toEqual({
      invoiceId: "inv_1",
      invoiceNumber: "INV-2326-07",
      date: "Jul 1, 2026",
      amountLabel: "$9.99",
      status: "paid",
      pdfUrl: "/api/me/invoices/inv_1/pdf",
    });
  });

  it("returns null when required invoice fields are missing", () => {
    expect(mapInvoiceToHistoryItem({})).toBeNull();
  });
});

describe("invoicePdfPath", () => {
  it("builds the account invoice PDF path", () => {
    expect(invoicePdfPath("inv_1")).toBe("/api/me/invoices/inv_1/pdf");
  });
});

describe("getAccountInvoicePdf", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when the invoice belongs to another account", async () => {
    mocks.getInvoice.mockResolvedValue({
      id: "inv_1",
      account: { id: "acc_other" },
    });

    await expect(getAccountInvoicePdf("acc_1", "inv_1")).resolves.toBeNull();
    expect(mocks.getInvoicePdf).not.toHaveBeenCalled();
  });

  it("returns PDF bytes for an owned invoice", async () => {
    mocks.getInvoice.mockResolvedValue({
      id: "inv_1",
      account: { id: "acc_1" },
    });
    mocks.getInvoicePdf.mockResolvedValue({
      data: Buffer.from("%PDF"),
    });

    const pdf = await getAccountInvoicePdf("acc_1", "inv_1");

    expect(mocks.getInvoicePdf).toHaveBeenCalledWith("inv_1");
    expect(pdf).toEqual(new Uint8Array(Buffer.from("%PDF")));
  });
});

describe("listAccountInvoiceHistoryPage", () => {
  const invoices = Array.from({ length: 3 }, (_, index) => ({
    id: `inv_${index + 1}`,
    number: `INV-${index + 1}`,
    createdAt: new Date("2026-07-01T00:00:00.000Z"),
    total: 9.99,
    state: "paid",
  }));

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.listInvoicesEach.mockImplementation(() => asyncIterableOf(invoices));
  });

  it("returns the first page and indicates more pages exist", async () => {
    const result = await listAccountInvoiceHistoryPage("acc_1", {
      page: 0,
      pageSize: 2,
    });

    expect(result.invoices.map((invoice) => invoice.invoiceId)).toEqual([
      "inv_1",
      "inv_2",
    ]);
    expect(result.totalCount).toBe(3);
    expect(result.hasMore).toBe(true);
  });

  it("returns the last page with hasMore false", async () => {
    const result = await listAccountInvoiceHistoryPage("acc_1", {
      page: 1,
      pageSize: 2,
    });

    expect(result.invoices.map((invoice) => invoice.invoiceId)).toEqual([
      "inv_3",
    ]);
    expect(result.hasMore).toBe(false);
  });

  it("returns an empty page past the end of the history", async () => {
    const result = await listAccountInvoiceHistoryPage("acc_1", {
      page: 5,
      pageSize: 2,
    });

    expect(result.invoices).toEqual([]);
    expect(result.hasMore).toBe(false);
  });
});
