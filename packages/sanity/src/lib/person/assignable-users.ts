import type { SanityClient } from "sanity";

import type { ASSIGNABLE_USERS_QUERY_RESULT } from "../../../sanity.types";
import { ASSIGNABLE_USERS_QUERY } from "../../queries";

// TypeGen types the projected fields as nullable (it can't see the query's
// `defined()` filter), so narrow to the persons that are actually assignable.
export type AssignableUser = {
  [K in keyof ASSIGNABLE_USERS_QUERY_RESULT[number]]: NonNullable<
    ASSIGNABLE_USERS_QUERY_RESULT[number][K]
  >;
};

const isAssignable = (
  user: ASSIGNABLE_USERS_QUERY_RESULT[number],
): user is AssignableUser => Boolean(user.sanityUserId && user.name);

export const fetchAssignableUsers = async (
  client: SanityClient,
): Promise<AssignableUser[]> => {
  const users = await client.fetch<ASSIGNABLE_USERS_QUERY_RESULT>(
    ASSIGNABLE_USERS_QUERY,
  );
  return users.filter(isAssignable);
};
