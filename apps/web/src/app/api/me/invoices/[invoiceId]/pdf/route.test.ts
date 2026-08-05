import { beforeEach, describe, expect, it, vi } from "vitest";

const mockAuth = vi.hoisted(() => vi.fn());
vi.mock("@clerk/nextjs/server", () => ({ auth: mockAuth }));

const mockGetRecurlyAccountId = vi.hoisted(() => vi.fn());
vi.mock("@/lib/identity", () => ({
  getRecurlyAccountId: mockGetRecurlyAccountId,
}));

const mockGetAccountInvoicePdf = vi.hoisted(() => vi.fn());
vi.mock("@/lib/billing/invoices", () => ({
  getAccountInvoicePdf: mockGetAccountInvoicePdf,
}));

const mockIsRecurlyConfigured = vi.hoisted(() => vi.fn());
vi.mock("@/lib/recurly/client", () => ({
  isRecurlyConfigured: mockIsRecurlyConfigured,
}));

import { GET } from "./route";

function routeContext(invoiceId: string) {
  return {
    params: Promise.resolve({ invoiceId }),
  } as RouteContext<"/api/me/invoices/[invoiceId]/pdf">;
}

describe("GET /api/me/invoices/[invoiceId]/pdf", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ isAuthenticated: true, userId: "user_1" });
    mockIsRecurlyConfigured.mockReturnValue(true);
    mockGetRecurlyAccountId.mockResolvedValue("acc_1");
    mockGetAccountInvoicePdf.mockResolvedValue(
      new Uint8Array([0x25, 0x50, 0x44, 0x46]),
    );
  });

  it("rejects unauthenticated requests", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    const response = await GET(
      new Request("http://localhost"),
      routeContext("inv_1"),
    );

    expect(response.status).toBe(401);
    expect(mockGetAccountInvoicePdf).not.toHaveBeenCalled();
  });

  it("returns 503 when Recurly is not configured", async () => {
    mockIsRecurlyConfigured.mockReturnValue(false);

    const response = await GET(
      new Request("http://localhost"),
      routeContext("inv_1"),
    );

    expect(response.status).toBe(503);
    expect(mockGetAccountInvoicePdf).not.toHaveBeenCalled();
  });

  it("returns 404 when the invoice PDF is missing or not owned", async () => {
    mockGetAccountInvoicePdf.mockResolvedValue(null);

    const response = await GET(
      new Request("http://localhost"),
      routeContext("inv_1"),
    );

    expect(response.status).toBe(404);
  });

  it("returns the invoice PDF for authenticated owners", async () => {
    const response = await GET(
      new Request("http://localhost"),
      routeContext("inv_1"),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/pdf");
    expect(response.headers.get("Content-Disposition")).toBe(
      'attachment; filename="invoice-inv_1.pdf"',
    );
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(mockGetAccountInvoicePdf).toHaveBeenCalledWith("acc_1", "inv_1");
    await expect(response.arrayBuffer()).resolves.toEqual(
      new Uint8Array([0x25, 0x50, 0x44, 0x46]).buffer,
    );
  });
});
