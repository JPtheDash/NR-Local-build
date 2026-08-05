"use client";

import { use, useCallback } from "react";

import { FollowsContext } from "@/components/FollowsProvider/follows-context";
import type { PendingMutation } from "@/lib/follows/mutation-queue";
import type { FollowState } from "@/lib/follows/types";

/**
 * Suspends on the provider's streamed promise until first resolution, then
 * serves canonical (post-mutation) state. Wrap consumers in a button-sized
 * `<Suspense>` so the page shell stays prerendered. The unwrapped value is
 * handed to enqueue so the mutation queue works with actual state, never the
 * promise.
 */
export function useFollowsState(): {
  state: FollowState;
  enqueue: (mutation: PendingMutation) => Promise<void>;
  pendingFor: (key: string) => boolean | null;
} {
  const context = use(FollowsContext);
  const streamed = use(context.statePromise);
  const enqueue = useCallback(
    (mutation: PendingMutation) => context.enqueue(mutation, streamed),
    [context, streamed],
  );
  return {
    state: context.canonical ?? streamed,
    enqueue,
    pendingFor: context.pendingFor,
  };
}
