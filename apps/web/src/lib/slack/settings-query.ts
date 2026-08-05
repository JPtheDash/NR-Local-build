import { cacheLife, cacheTag } from "next/cache";

import type { SLACK_SETTINGS_QUERY_RESULT } from "@nr/sanity/types";
import { SLACK_SETTINGS_QUERY } from "@nr/sanity/queries";

import { client } from "@/sanity/client";
import { getToken } from "@/sanity/token";

/** Cache tag busted by /api/revalidate when the slackSettings singleton publishes. */
export const SLACK_SETTINGS_CACHE_TAG = "slackSettings";

/**
 * Reads the published `slackSettings` singleton. Tagged so publishing the
 * singleton busts it instantly via /api/revalidate; the ~30-minute cacheLife is
 * just a fallback for when the revalidate webhook isn't wired.
 */
export const getSlackSettings =
  async (): Promise<SLACK_SETTINGS_QUERY_RESULT> => {
    "use cache: remote";
    cacheTag(SLACK_SETTINGS_CACHE_TAG);
    cacheLife({ stale: 1800, revalidate: 1800, expire: 3600 });

    return client
      .withConfig({
        token: getToken(),
        useCdn: false,
        perspective: "published",
        stega: false,
      })
      .fetch(SLACK_SETTINGS_QUERY);
  };
