import type { ReactNode } from "react";
import { useMemo } from "react";

import { FollowsProvider } from "@/components/FollowsProvider/FollowsProvider";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import type { FollowState } from "@/lib/follows/types";

export type StorybookFollowsProviderProps = Readonly<{
  followState?: FollowState;
  children: ReactNode;
}>;

/**
 * Global decorator provider: stories consume follow state through the same
 * FollowsProvider as the app. Override per story via
 * `parameters.followState`; use() re-suspends on promise identity, so the
 * promise must stay stable across renders.
 */
export const StorybookFollowsProvider = ({
  followState,
  children,
}: StorybookFollowsProviderProps) => {
  const statePromise = useMemo(
    () => Promise.resolve(followState ?? EMPTY_FOLLOW_STATE),
    [followState],
  );
  return (
    <FollowsProvider statePromise={statePromise}>{children}</FollowsProvider>
  );
};
