import { cacheLife } from "next/cache";

import type { ASSIGNEE_SLACK_QUERY_RESULT } from "@nr/sanity/types";
import { ASSIGNEE_SLACK_QUERY } from "@nr/sanity/queries";

import { client } from "@/sanity/client";
import { getToken } from "@/sanity/token";

/**
 * Resolves an assignee's Slack member id from the Person whose `sanityUserId`
 * matches the assigned Studio user. Cached: a person's Slack id rarely changes.
 */
export const getAssigneeSlack = async (
  userId: string,
): Promise<ASSIGNEE_SLACK_QUERY_RESULT> => {
  "use cache: remote";
  cacheLife({ stale: 3600, revalidate: 3600, expire: 86400 });

  return client
    .withConfig({
      token: getToken(),
      useCdn: false,
      perspective: "published",
      stega: false,
    })
    .fetch(ASSIGNEE_SLACK_QUERY, { userId });
};
