/** Everything a follow/subscribe button needs, for one user, in one read. */
export type FollowState = {
  authors: string[];
  topics: string[];
  tags: string[];
  sections: string[];
  articles: string[];
  newsletters: Record<string, boolean>;
};

export const EMPTY_FOLLOW_STATE: FollowState = {
  authors: [],
  topics: [],
  tags: [],
  sections: [],
  articles: [],
  newsletters: {},
};

/**
 * What an outbox row targets: a Clerk userId for account-scoped kinds, a
 * lowercased email for address-scoped kinds.
 */
export type OutboxSubject = {
  type: "user" | "email";
  id: string;
};

/**
 * A state destination is a projector: push() reads everything the destination
 * cares about from Postgres and pushes it wholesale, making every push
 * idempotent, ordering-immune, and self-healing.
 */
export type StateDestination = {
  name: string;
  push(subject: OutboxSubject): Promise<void>;
};

/** One RudderStack track call, emitted once per outbox row by the drain. */
export type TrackEvent = {
  event: string;
  userId?: string;
  anonymousId?: string;
  properties: Record<string, unknown>;
  timestamp: Date;
  messageId: string;
};
