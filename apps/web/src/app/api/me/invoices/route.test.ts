import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type * as InvoicesModule from "@/lib/billing/invoices";

const mockAuth = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/server", () => ({ auth: mockAuth }));

const mockGetRecurlyAccountId = vi.hoisted(() => vi.fn());
vi.mock("@/lib/identity", () => ({
  getRecurlyAccountId: mockGetRecurlyAccountId,
}));

const mockIsRecurlyConfigured = vi.hoisted(() => vi.fn());
vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: mockIsRecurlyConfigured,
}));

const mockListAccountInvoiceHistoryPage = vi.hoisted(() => vi.fn());
vi.mock("@/lib/billing/invoices", async (importOriginal) => {
  const actual = await importOriginal<typeof InvoicesModule>();
  return {
    ...actual,
    listAccountInvoiceHistoryPage: mockListAccountInvoiceHistoryPage,
  };
});

import { GET } from "./route";

const PAGE = {
  invoices: [
    {
      invoiceId: "inv_1",
      invoiceNumber: "INV-2326-07",
      date: "Jul 1, 2026",
      amountLabel: "$9.99",
      status: "paid",
      pdfUrl: "/api/me/invoices/inv_1/pdf",
    },
  ],
  page: 0,
  pageSize: 10,
  totalCount: 1,
  hasMore: false,
};

function request(query = "") {
  return new NextRequest(`https://example.com/api/me/invoices${query}`);
}

describe("GET /api/me/invoices", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_1" });
    mockIsRecurlyConfigured.mockReturnValue(true);
    mockGetRecurlyAccountId.mockResolvedValue("acc_1");
    mockListAccountInvoiceHistoryPage.mockResolvedValue(PAGE);
  });

  it("returns 400 for an invalid page param", async () => {
    const response = await GET(request("?page=-1"));

    expect(response.status).toBe(400);
    expect(mockListAccountInvoiceHistoryPage).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated requests", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await GET(request());

    expect(response.status).toBe(401);
    expect(mockListAccountInvoiceHistoryPage).not.toHaveBeenCalled();
  });

  it("returns 503 when Recurly is not configured", async () => {
    mockIsRecurlyConfigured.mockReturnValue(false);

    const response = await GET(request());

    expect(response.status).toBe(503);
    expect(mockListAccountInvoiceHistoryPage).not.toHaveBeenCalled();
  });

  it("returns an empty page when the user has no Recurly account", async () => {
    mockGetRecurlyAccountId.mockResolvedValue(null);

    const response = await GET(request());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      invoices: [],
      page: 0,
      pageSize: 10,
      totalCount: 0,
      hasMore: false,
    });
    expect(mockListAccountInvoiceHistoryPage).not.toHaveBeenCalled();
  });

  it("returns the requested invoice history page with defaults", async () => {
    const response = await GET(request());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(PAGE);
    expect(mockListAccountInvoiceHistoryPage).toHaveBeenCalledWith("acc_1", {
      page: 0,
      pageSize: 10,
    });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("passes through explicit page and pageSize params", async () => {
    const secondPage = { ...PAGE, page: 1, hasMore: true };
    mockListAccountInvoiceHistoryPage.mockResolvedValue(secondPage);

    const response = await GET(request("?page=1&pageSize=5"));

    expect(await response.json()).toEqual(secondPage);
    expect(mockListAccountInvoiceHistoryPage).toHaveBeenCalledWith("acc_1", {
      page: 1,
      pageSize: 5,
    });
  });
});
