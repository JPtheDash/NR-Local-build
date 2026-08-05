import { getT } from "next-i18next/server";

import { formatCents } from "@/lib/currency";

export async function formatPlanPrice(
  amount: number,
  intervalUnit: string,
  intervalLength: number,
): Promise<string> {
  const { t } = await getT("subscription", { lng: "en" });

  const price = formatCents(Math.round(amount * 100));

  if (intervalUnit === "months" && intervalLength === 1) {
    return t("planCard.pricePerMonth", { price });
  }
  if (intervalUnit === "months" && intervalLength === 12) {
    return t("planCard.pricePerYear", { price });
  }
  return price;
}
