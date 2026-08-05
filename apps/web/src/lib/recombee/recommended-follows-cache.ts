/**
 * Per-user cache tag for the feed's recommendation modules. Busted by
 * `POST /api/me/follows` whenever the user's follows change.
 */
export const recommendedFollowsCacheTag = (userId: string): string =>
  `recommended-follows:${userId}`;
