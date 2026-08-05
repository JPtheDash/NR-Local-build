import type { ApiClient } from "recombee-api-client";
import { errors, requests } from "recombee-api-client";

import type { UserPropertyName } from "./user-properties";

const EMAIL_PROPERTY = "email" satisfies UserPropertyName;

export type AddUserOptions = {
  client: ApiClient;
  userId: string;
};

export type AddUserResult = {
  outcome: "created" | "already-exists";
};

// Registers a bare user (no values) so a signed-up user exists in Recombee even
// before any email or interaction. A 409 means the user is already present —
// nothing was written, but the user exists, so it counts as success just like
// the 201 created response.
export async function addUser({
  client,
  userId,
}: AddUserOptions): Promise<AddUserResult> {
  try {
    await client.send(new requests.AddUser(userId));
  } catch (error: unknown) {
    if (error instanceof errors.ResponseError && error.statusCode === 409) {
      return { outcome: "already-exists" };
    }
    throw error;
  }
  return { outcome: "created" };
}

export type SetUserEmailOptions = {
  client: ApiClient;
  userId: string;
  email: string;
};

// Recombee has no distinct "update user" operation, so the same Set User Values
// call serves both user.created and user.updated. cascadeCreate registers a
// not-yet-seen user instead of failing, so creation needs no separate Add User.
export async function setUserEmail({
  client,
  userId,
  email,
}: SetUserEmailOptions): Promise<void> {
  await client.send(
    new requests.SetUserValues(
      userId,
      { [EMAIL_PROPERTY]: email },
      { cascadeCreate: true },
    ),
  );
}

export const FOLLOW_SET_PROPERTIES = [
  "followAuthors",
  "followTopics",
  "followTags",
  "followSections",
  "followArticles",
  "followNewsletters",
] as const satisfies readonly UserPropertyName[];

export type FollowSetProperty = (typeof FOLLOW_SET_PROPERTIES)[number];

export type SetUserFollowSetsOptions = {
  client: ApiClient;
  userId: string;
  sets: Partial<Record<FollowSetProperty, string[]>>;
};

// Recombee set properties require full-set reassignment: every push replaces
// the named sets wholesale, which makes the write idempotent and
// ordering-immune. Omitted sets are left untouched.
export async function setUserFollowSets({
  client,
  userId,
  sets,
}: SetUserFollowSetsOptions): Promise<void> {
  await client.send(
    new requests.SetUserValues(userId, sets, { cascadeCreate: true }),
  );
}

export type DeleteUserOptions = {
  client: ApiClient;
  userId: string;
};

export type DeleteUserResult = {
  outcome: "deleted" | "not-found";
};

// A 404 means the user does not exist — on a retried delivery the previous
// attempt already deleted it, or Recombee never saw the user. Either way the
// deletion has converged and the delivery must not be retried again.
export async function deleteUser({
  client,
  userId,
}: DeleteUserOptions): Promise<DeleteUserResult> {
  try {
    await client.send(new requests.DeleteUser(userId));
  } catch (error: unknown) {
    if (error instanceof errors.ResponseError && error.statusCode === 404) {
      return { outcome: "not-found" };
    }
    throw error;
  }
  return { outcome: "deleted" };
}

export type MergeUsersOptions = {
  client: ApiClient;
  // The surviving user — all interactions end up here.
  targetUserId: string;
  // Deleted by Recombee after its interactions move to the target.
  sourceUserId: string;
};

export type MergeUsersResult = {
  outcome: "merged" | "source-not-found";
};

// A 404 means the source user does not exist — on a retried delivery the
// previous attempt already merged (and Recombee deleted) it, so the merge
// has converged and the delivery must not be retried again.
export async function mergeUsers({
  client,
  targetUserId,
  sourceUserId,
}: MergeUsersOptions): Promise<MergeUsersResult> {
  try {
    await client.send(
      new requests.MergeUsers(targetUserId, sourceUserId, {
        cascadeCreate: true,
      }),
    );
  } catch (error: unknown) {
    if (error instanceof errors.ResponseError && error.statusCode === 404) {
      return { outcome: "source-not-found" };
    }
    throw error;
  }
  return { outcome: "merged" };
}
