import type { SlackChannel, SlackRoute } from "@/lib/slack/types";
import { ANY_STAGE } from "@/lib/slack/types";

type RouteQuery = {
  newStatus: string;
  sectionId: string | null;
};

const routeMatches = (route: SlackRoute, query: RouteQuery): boolean => {
  const stageMatches =
    route.stage === ANY_STAGE || route.stage === query.newStatus;
  const sectionMatches =
    route.sectionId == null || route.sectionId === query.sectionId;
  return stageMatches && sectionMatches;
};

/**
 * First matching route wins. A matched route that is muted suppresses the post
 * (returns null) so it can silence a stage/section that would otherwise reach
 * the default firehose. No match falls back to the default channel, else null.
 */
export const resolveSlackRoute = (
  routes: SlackRoute[],
  defaultChannel: SlackChannel | null,
  query: RouteQuery,
): string | null => {
  const match = routes.find((route) => routeMatches(route, query));
  if (match) {
    return match.muted ? null : (match.channelId ?? null);
  }
  return defaultChannel?.channelId ?? null;
};
