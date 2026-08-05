import type { InitialValueResolverContext } from "sanity";

import { SANITY_API_VERSION } from "../sanity-api-version";

export const PERSON_BY_USER_QUERY =
  '*[_type == "person" && sanityUserId == $userId][0]._id';

type BylineInitialValue = {
  byline: {
    authors: { _type: "reference"; _ref: string; _key: string }[];
  };
};

export const bylineInitialValueForPerson = (
  personId: string | null,
  key: string,
): BylineInitialValue | Record<string, never> => {
  if (!personId) {
    return {};
  }

  return {
    byline: {
      authors: [{ _type: "reference", _ref: personId, _key: key }],
    },
  };
};

const referenceKey = (): string =>
  globalThis.crypto?.randomUUID?.() ?? `author-${Date.now()}`;

export const resolveCurrentUserByline = async (
  context: InitialValueResolverContext,
): Promise<BylineInitialValue | Record<string, never>> => {
  const userId = context.currentUser?.id;
  if (!userId) {
    return {};
  }

  const personId = await context
    .getClient({ apiVersion: SANITY_API_VERSION })
    .fetch<string | null>(PERSON_BY_USER_QUERY, { userId });

  return bylineInitialValueForPerson(personId, referenceKey());
};
