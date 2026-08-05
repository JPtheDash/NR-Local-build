import { addPurchase } from "@nr/recombee/add-purchase";

import { getRecombeeClient, isRecombeeConfigured } from "@/lib/recombee/client";

type AddBundlePurchasesOptions = Readonly<{
  userId: string;
  articleIds: string[];
  recommId: string | null;
  timestamp: string;
}>;

/**
 * Reports each purchased bundle article to Recombee. Purchases are a much
 * stronger training signal than detail views; the recommId ties them back to
 * the recommendation that produced the bundle.
 */
export async function addBundlePurchases({
  userId,
  articleIds,
  recommId,
  timestamp,
}: AddBundlePurchasesOptions): Promise<void> {
  if (!isRecombeeConfigured()) {
    return;
  }

  const client = getRecombeeClient();
  await Promise.all(
    articleIds.map((itemId) =>
      addPurchase({
        client,
        userId,
        itemId,
        timestamp,
        recommId: recommId ?? undefined,
      }),
    ),
  );
}
