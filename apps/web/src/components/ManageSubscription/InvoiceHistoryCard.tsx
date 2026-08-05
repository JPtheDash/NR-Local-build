"use client";

import Link from "next/link";
import { useT } from "next-i18next/client";

import { Badge } from "@/components/Badge/Badge";
import { Button } from "@/components/Button/Button";
import {
  cardClassName,
  headingXsTightClassName,
  invoiceTableHeaderClassName,
  successBadgeClassName,
} from "@/components/ManageSubscription/manage-subscription-styles";
import type { ManageSubscriptionInvoice } from "@/components/ManageSubscription/ManageSubscription.types";
import { cn } from "@/lib/cn";

type InvoiceHistoryCardProps = Readonly<{
  invoices: readonly ManageSubscriptionInvoice[];
}>;

export const InvoiceHistoryCard = ({ invoices }: InvoiceHistoryCardProps) => {
  const { t } = useT("manage-subscription");

  return (
    <div className={cn(cardClassName, "col-span-12")}>
      <div className="flex flex-col gap-2">
        <h3 className={headingXsTightClassName}>{t("invoiceHistory.title")}</h3>
        <p className="body-sm-regular text-text-base-secondary">
          {t("invoiceHistory.description")}
        </p>
      </div>

      <div className="border-border-base-primary overflow-x-auto rounded-sm border-[length:var(--border-width-thin)] border-solid">
        <table className="w-full min-w-max border-collapse text-left">
          <thead>
            <tr>
              <th className={invoiceTableHeaderClassName} scope="col">
                {t("invoiceHistory.invoice")}
              </th>
              <th className={invoiceTableHeaderClassName} scope="col">
                {t("invoiceHistory.date")}
              </th>
              <th className={invoiceTableHeaderClassName} scope="col">
                {t("invoiceHistory.amount")}
              </th>
              <th className={invoiceTableHeaderClassName} scope="col">
                {t("invoiceHistory.status")}
              </th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice, index) => (
              <tr
                className={cn(
                  index < invoices.length - 1 &&
                    "border-border-base-primary border-b-[length:var(--border-width-thin)] border-solid",
                )}
                key={invoice.id}
              >
                <td className="label-md-regular text-text-base-secondary px-4 py-3.5 whitespace-nowrap">
                  {invoice.id}
                </td>
                <td className="body-sm-regular px-4 py-3.5 whitespace-nowrap">
                  {invoice.date}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <Button asChild size="md" variant="tertiary">
                    <Link href={invoice.viewHref}>
                      {t("invoiceHistory.viewInvoice")}
                    </Link>
                  </Button>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap">
                  <Badge
                    className={successBadgeClassName}
                    label={invoice.statusLabel}
                    size="sm"
                    variant="default"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

InvoiceHistoryCard.displayName = "InvoiceHistoryCard";
