"use client";

import type { ReactNode } from "react";
import { useCallback, useMemo, useRef, useState } from "react";

import { FollowsContext } from "@/components/FollowsProvider/follows-context";
import { fetchFollowDetails } from "@/lib/follows/follow-details";
import { drainMutationQueue, mutationKey } from "@/lib/follows/mutation-queue";
import type { PendingMutation } from "@/lib/follows/mutation-queue";
import type { FollowState } from "@/lib/follows/types";

export type FollowsProviderProps = Readonly<{
  statePromise: Promise<FollowState>;
  children: ReactNode;
}>;

/**
 * Holds the streamed follow state, the post-hydration canonical state, and
 * the page-wide single-flight mutation queue, so an optimistic toggle updates
 * every button on the page and concurrent buttons cannot commit stale
 * snapshots over each other.
 */
export const FollowsProvider = ({
  statePromise,
  children,
}: FollowsProviderProps) => {
  const [canonical, setCanonical] = useState<FollowState | null>(null);
  const pendingRef = useRef<Map<string, PendingMutation>>(new Map());
  const chainRef = useRef<Promise<void> | null>(null);
  const committedRef = useRef<FollowState | null>(null);

  const enqueue = useCallback(
    (mutation: PendingMutation, streamed: FollowState) => {
      pendingRef.current.set(mutationKey(mutation), mutation);
      // `streamed` is the use()-unwrapped statePromise: consumers can only
      // enqueue after their button rendered, so the value always exists and
      // the queue never touches the promise.
      chainRef.current ??= drainMutationQueue(
        pendingRef.current,
        () => committedRef.current ?? streamed,
        (state) => {
          committedRef.current = state;
          setCanonical(state);
        },
      ).finally(() => {
        chainRef.current = null;
      });
      return chainRef.current;
    },
    [],
  );

  const pendingFor = useCallback(
    (key: string) => pendingRef.current.get(key)?.active ?? null,
    [],
  );

  const value = useMemo(
    () => ({
      statePromise,
      canonical,
      enqueue,
      pendingFor,
      loadFollowDetails: fetchFollowDetails,
    }),
    [statePromise, canonical, enqueue, pendingFor],
  );
  return <FollowsContext value={value}>{children}</FollowsContext>;
};

FollowsProvider.displayName = "FollowsProvider";
