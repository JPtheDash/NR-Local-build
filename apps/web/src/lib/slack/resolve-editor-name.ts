import { cacheLife } from "next/cache";
import { z } from "zod";

import { env } from "@/env";

// Sanity management API (api.sanity.io/projects/…) version — versioned
// independently of the data API's SANITY_API_VERSION in @nr/sanity.
const SANITY_API_VERSION = "v2021-06-07";

const userSchema = z.object({
  displayName: z.string().optional(),
  name: z.string().optional(),
});

// Display names rarely change, so the user-id -> name lookup is cached. Failures
// throw (not return null) so they are never cached and the next event retries.
async function fetchEditorDisplayName(userId: string): Promise<string> {
  "use cache: remote";
  cacheLife({ stale: 3600, revalidate: 3600, expire: 86400 });

  const response = await fetch(
    `https://api.sanity.io/${SANITY_API_VERSION}/projects/${env.NEXT_PUBLIC_SANITY_PROJECT_ID}/users/${userId}`,
    { headers: { Authorization: `Bearer ${env.SANITY_API_READ_TOKEN ?? ""}` } },
  );
  if (!response.ok) {
    throw new Error(`editor lookup failed with status ${response.status}`);
  }
  const parsed = userSchema.safeParse(await response.json());
  const name = parsed.success
    ? (parsed.data.displayName ?? parsed.data.name)
    : undefined;
  if (!name) {
    throw new Error("editor display name missing");
  }
  return name;
}

/**
 * Best-effort resolution of a Sanity user id to a display name. Returns null on
 * any failure so a missing name simply omits the "Moved by" line.
 */
export const resolveEditorName = async (
  userId: string | null,
): Promise<string | null> => {
  if (!userId) {
    return null;
  }
  try {
    return await fetchEditorDisplayName(userId);
  } catch {
    return null;
  }
};
