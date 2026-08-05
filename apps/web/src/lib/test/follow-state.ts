import type { FollowState } from "@/lib/follows/types";

/**
 * A pre-fulfilled thenable that React's use() unwraps synchronously, so
 * components consuming the FollowsProvider state render without a Suspense
 * round-trip in tests.
 */
export function fulfilledFollowState(state: FollowState): Promise<FollowState> {
  return Object.assign(Promise.resolve(state), {
    status: "fulfilled" as const,
    value: state,
  });
}
