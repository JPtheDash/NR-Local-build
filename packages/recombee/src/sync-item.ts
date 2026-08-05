import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";

import { deactivatedItemValues } from "./item-values";
import type { ItemValues } from "./item-values";

export type SyncOperation = "upsert" | "delete";

export type SyncItemOptions = {
  itemId: string;
  operation: SyncOperation;
  client: ApiClient;
  // Returns the item's mapped values, or null when the source document is gone
  // (or no longer published) by the time this runs — treated as a deactivation,
  // same as a delete. Must reflect the document's state at least as new as the
  // change that triggered this sync, so retried and out-of-order deliveries
  // converge to the latest revision.
  resolveItemValues: () => Promise<ItemValues | null>;
};

export async function syncItem({
  itemId,
  operation,
  client,
  resolveItemValues,
}: SyncItemOptions): Promise<void> {
  const itemValues =
    operation === "delete"
      ? deactivatedItemValues()
      : ((await resolveItemValues()) ?? deactivatedItemValues());

  await client.send(
    new requests.SetItemValues(itemId, itemValues, { cascadeCreate: true }),
  );
}
