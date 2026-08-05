import { startTransition } from "react";

import { followStateSchema } from "@/lib/follows/follow-state-schema";
import type { FollowTargetType } from "@/lib/follows/follow-target-types";
import type { FollowState } from "@/lib/follows/types";

export type PendingMutation = Readonly<
  | {
      kind: "follow";
      targetType: FollowTargetType;
      targetId: string;
      active: boolean;
    }
  | { kind: "newsletter"; newsletterIds: readonly string[]; active: boolean }
>;

export function followMutationKey(
  targetType: FollowTargetType,
  targetId: string,
): string {
  return `follow:${targetType}:${targetId}`;
}

export function newsletterMutationKey(
  newsletterIds: readonly string[],
): string {
  return `newsletter:${newsletterIds.toSorted((a, b) => a.localeCompare(b)).join(",")}`;
}

export function mutationKey(mutation: PendingMutation): string {
  return mutation.kind === "follow"
    ? followMutationKey(mutation.targetType, mutation.targetId)
    : newsletterMutationKey(mutation.newsletterIds);
}

export function targetList(
  state: FollowState,
  targetType: FollowTargetType,
): string[] {
  switch (targetType) {
    case "author": {
      return state.authors;
    }
    case "topic": {
      return state.topics;
    }
    case "tag": {
      return state.tags;
    }
    case "section": {
      return state.sections;
    }
    case "article": {
      return state.articles;
    }
  }
}

function isActiveInState(
  state: FollowState,
  mutation: PendingMutation,
): boolean {
  return mutation.kind === "follow"
    ? targetList(state, mutation.targetType).includes(mutation.targetId)
    : mutation.newsletterIds.every((id) => state.newsletters[id]);
}

async function parseFollowState(response: Response): Promise<FollowState> {
  if (!response.ok) {
    throw new Error(`Follow mutation failed with status ${response.status}.`);
  }
  return followStateSchema.parse(await response.json());
}

async function sendMutation(mutation: PendingMutation): Promise<FollowState> {
  if (mutation.kind === "follow") {
    const response = await fetch("/api/me/follows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: mutation.targetType,
        targetId: mutation.targetId,
        action: mutation.active ? "follow" : "unfollow",
      }),
    });
    return parseFollowState(response);
  }
  const response = await fetch("/api/me/newsletter-subscriptions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      newsletterIds: mutation.newsletterIds,
      subscribed: mutation.active,
    }),
  });
  return parseFollowState(response);
}

/**
 * Page-wide single flight: one request is ever in flight, so every response
 * snapshot is complete and commits arrive in order — a stale snapshot can
 * never clobber a newer one. Per-target latest-wins coalescing: an entry
 * re-toggled during its flight stays queued and is re-sent with the newest
 * desired state; one that nets out against the committed base is dropped.
 */
export async function drainMutationQueue(
  pending: Map<string, PendingMutation>,
  getBase: () => FollowState,
  commit: (state: FollowState) => void,
): Promise<void> {
  for (;;) {
    const head = pending.entries().next();
    if (head.done === true) {
      return;
    }
    const [key, mutation] = head.value;
    const sent = mutation.active;
    const base = getBase();
    if (isActiveInState(base, mutation) !== sent) {
      try {
        const acknowledged = await sendMutation(mutation);
        startTransition(() => {
          commit(acknowledged);
        });
      } catch {
        // Dropped without a commit: the click's transition ends and the
        // optimistic flip reverts to canonical. Later entries still drain.
      }
    }
    // Settle unless re-toggled during the flight: a changed entry stays
    // queued (at its original position) and is re-sent next iteration.
    if (pending.get(key)?.active === sent) {
      pending.delete(key);
    }
  }
}
