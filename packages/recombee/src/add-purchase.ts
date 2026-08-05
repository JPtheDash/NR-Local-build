import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";

export type AddPurchaseOptions = {
  client: ApiClient;
  userId: string;
  itemId: string;
  // ISO 8601 — pass the event's original time so a delivery retried minutes
  // later still records when the purchase actually happened.
  timestamp?: string;
  // Echoed from a recommendation response so Recombee attributes the purchase
  // to the recommendation that produced it.
  recommId?: string;
};

export async function addPurchase({
  client,
  userId,
  itemId,
  timestamp,
  recommId,
}: AddPurchaseOptions): Promise<void> {
  await client.send(
    // cascadeCreate registers first-seen users (and items) instead of
    // failing the interaction.
    new requests.AddPurchase(userId, itemId, {
      cascadeCreate: true,
      timestamp,
      recommId,
    }),
  );
}
