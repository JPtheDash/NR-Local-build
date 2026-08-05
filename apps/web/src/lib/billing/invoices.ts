import type { Invoice } from "recurly";
import { errors as recurlyErrors } from "recurly";
import { z } from "zod";

import { formatCents } from "@/lib/currency";
import { formatShortDate } from "@/lib/format-date";
import { getRecurlyClient } from "@/lib/recurly/client";

export const invoiceHistoryStatuses = [
  "paid",
  "open",
  "past_due",
  "failed",
  "voided",
  "other",
] as const;

export type InvoiceHistoryStatus = (typeof invoiceHistoryStatuses)[number];

export type InvoiceHistoryItem = Readonly<{
  invoiceId: string;
  invoiceNumber: string;
  date: string;
  amountLabel: string;
  status: InvoiceHistoryStatus;
  pdfUrl: string;
}>;

const INVOICE_HISTORY_LIMIT = 50;

export function invoicePdfPath(invoiceId: string): string {
  return `/api/me/invoices/${encodeURIComponent(invoiceId)}/pdf`;
}

export function mapInvoiceStatus(
  state: string | null | undefined,
): InvoiceHistoryStatus {
  switch (state) {
    case "paid":
    case "closed":
      return "paid";
    case "open":
    case "pending":
    case "processing":
      return "open";
    case "past_due":
      return "past_due";
    case "failed":
      return "failed";
    case "voided":
      return "voided";
    default:
      return "other";
  }
}

export function mapInvoiceToHistoryItem(
  invoice: Invoice,
): InvoiceHistoryItem | null {
  const { id: invoiceId, number: invoiceNumber, createdAt, total } = invoice;

  if (
    invoiceId == null ||
    invoiceNumber == null ||
    createdAt == null ||
    total == null
  ) {
    return null;
  }

  return {
    invoiceId,
    invoiceNumber,
    date: formatShortDate(createdAt),
    amountLabel: formatCents(Math.round(total * 100)),
    status: mapInvoiceStatus(invoice.state),
    pdfUrl: invoicePdfPath(invoiceId),
  };
}

export async function listAccountChargeInvoices(
  accountId: string,
): Promise<Invoice[]> {
  const pager = getRecurlyClient().listAccountInvoices(accountId, {
    params: {
      type: "charge",
      limit: INVOICE_HISTORY_LIMIT,
      sort: "created_at",
    },
  });
  const invoices: Invoice[] = [];

  for await (const invoice of pager.each()) {
    invoices.push(invoice);
  }

  return invoices;
}

export const invoiceHistoryRequestSchema = z.object({
  page: z.coerce.number().int().min(0).max(500).default(0),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});

export type InvoiceHistoryPage = Readonly<{
  invoices: readonly InvoiceHistoryItem[];
  page: number;
  pageSize: number;
  totalCount: number;
  hasMore: boolean;
}>;

/**
 * Paginates in-memory over the already-capped INVOICE_HISTORY_LIMIT result
 * from listAccountChargeInvoices, rather than pushing cursor pagination
 * through Recurly's Pager (which doesn't surface a usable cursor externally).
 */
export async function listAccountInvoiceHistoryPage(
  accountId: string,
  { page, pageSize }: { page: number; pageSize: number },
): Promise<InvoiceHistoryPage> {
  const invoices = await listAccountChargeInvoices(accountId);
  const history = invoices
    .map(mapInvoiceToHistoryItem)
    .filter((item): item is InvoiceHistoryItem => item != null);

  const start = page * pageSize;

  return {
    invoices: history.slice(start, start + pageSize),
    page,
    pageSize,
    totalCount: history.length,
    hasMore: start + pageSize < history.length,
  };
}

export async function getAccountInvoicePdf(
  accountId: string,
  invoiceId: string,
): Promise<Uint8Array | null> {
  const client = getRecurlyClient();

  try {
    const invoice = await client.getInvoice(invoiceId);
    if (invoice.account?.id !== accountId) {
      return null;
    }

    const pdf = await client.getInvoicePdf(invoiceId);
    const { data } = pdf;
    if (data == null) {
      return null;
    }

    // Recurly types BinaryFile.data as string, but the runtime value is a Buffer.
    if (Buffer.isBuffer(data)) {
      return new Uint8Array(data);
    }

    return new Uint8Array(Buffer.from(data, "binary"));
  } catch (error: unknown) {
    if (error instanceof recurlyErrors.NotFoundError) {
      return null;
    }
    throw error;
  }
}
