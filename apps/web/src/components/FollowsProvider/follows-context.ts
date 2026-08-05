"use client";

import { createContext } from "react";

import type { FollowDetails } from "@/lib/follows/follow-details";
import type { PendingMutation } from "@/lib/follows/mutation-queue";
import { EMPTY_FOLLOW_STATE } from "@/lib/follows/types";
import type { FollowState } from "@/lib/follows/types";

export type FollowsContextValue = {
  statePromise: Promise<FollowState>;
  canonical: FollowState | null;
  enqueue: (mutation: PendingMutation, streamed: FollowState) => Promise<void>;
  pendingFor: (key: string) => boolean | null;
  /** The user's follows hydrated to display data (Manage Following). */
  loadFollowDetails: (signal?: AbortSignal) => Promise<FollowDetails>;
};

// Default lets buttons render outside a provider (Storybook, tests) as
// signed-out no-ops, mirroring the TrackingContext noop convention.
export const FollowsContext = createContext<FollowsContextValue>({
  statePromise: Promise.resolve(EMPTY_FOLLOW_STATE),
  canonical: null,
  enqueue: () => Promise.resolve(),
  pendingFor: () => null,
  loadFollowDetails: () =>
    Promise.resolve({ topics: [], authors: [], tags: [] }),
});
