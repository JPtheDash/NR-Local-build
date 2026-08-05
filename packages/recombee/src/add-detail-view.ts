import type { ApiClient } from "recombee-api-client";
import { requests } from "recombee-api-client";

export type AddDetailViewOptions = {
  client: ApiClient;
  userId: string;
  itemId: string;
  // ISO 8601 — pass the event's original time so a delivery retried minutes
  // later still records when the view actually happened.
  timestamp?: string;
  // Echoed from a recommendation response so Recombee attributes the view
  // to the recommendation that produced it.
  recommId?: string;
};

export async function addDetailView({
  client,
  userId,
  itemId,
  timestamp,
  recommId,
}: AddDetailViewOptions): Promise<void> {
  await client.send(
    // cascadeCreate registers first-seen users (and items) instead of
    // failing the interaction.
    new requests.AddDetailView(userId, itemId, {
      cascadeCreate: true,
      timestamp,
      recommId,
    }),
  );
}
