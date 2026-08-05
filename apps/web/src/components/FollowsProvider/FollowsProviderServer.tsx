import { auth } from "@clerk/nextjs/server";
import { unstable_rethrow } from "next/navigation";
import type { ReactNode } from "react";

import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { getFollowState } from "@/lib/follows/state";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import type { FollowState } from "@/lib/follows/types";

export type FollowsProviderServerProps = Readonly<{
  children: ReactNode;
}>;

/**
 * Builds the follow-state promise WITHOUT awaiting, so the page shell
 * prerenders/streams immediately; each consuming button suspends
 * individually via use(statePromise) behind its own button-sized fallback.
 * One Valkey read per page — every button shares this promise via context.
 */
export function FollowsProviderServer({
  children,
}: FollowsProviderServerProps) {
  const statePromise: Promise<FollowState> = auth()
    .then(({ userId }) =>
      userId == null ? EMPTY_FOLLOW_STATE : getFollowState(userId),
    )
    // The read path is best-effort: buttons degrade to unfollowed state
    // rather than erroring the page; Postgres remains the source of truth.
    // Rethrowing preserves the prerender-abort signal — swallowing it bakes
    // a resolved empty state into the cached shell for every user.
    .catch((error: unknown) => {
      unstable_rethrow(error);
      return EMPTY_FOLLOW_STATE;
    });
  return (
    <FollowsProvider statePromise={statePromise}>{children}</FollowsProvider>
  );
}
