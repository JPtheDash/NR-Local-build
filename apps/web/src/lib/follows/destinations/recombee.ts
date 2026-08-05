import { setUserFollowSets } from "@nr/recombee/users";

import { dbStore } from "@/lib/db/store";
import type { OutboxSubject, StateDestination } from "@/lib/follows/types";
import { getRecombeeClient, isRecombeeConfigured } from "@/lib/recombee/client";

async function pushUserSubject(userId: string): Promise<void> {
  const [followRows, newsletterIds] = await Promise.all([
    dbStore.follows.listByUser(userId),
    dbStore.newsletterSubscriptions.activeNewsletterIdsForUser(userId),
  ]);

  const targetIds = (targetType: string): string[] =>
    followRows
      .filter((row) => row.targetType === targetType)
      .map((row) => row.targetId);

  await setUserFollowSets({
    client: getRecombeeClient(),
    userId,
    sets: {
      followAuthors: targetIds("author"),
      followTopics: targetIds("topic"),
      followTags: targetIds("tag"),
      followSections: targetIds("section"),
      followArticles: targetIds("article"),
      followNewsletters: newsletterIds,
    },
  });
}

// Recombee user ids are "Clerk userId when signed in, anon cookie otherwise"
// (recombee-user-id.ts), so both identities on a subscription row are valid
// Recombee users; anonymous subscribers get the signal too. Rows with no
// identity (webhook-originated) have nothing to push.
async function pushEmailSubject(email: string): Promise<void> {
  const rows = await dbStore.newsletterSubscriptions.listByEmail(email);
  const userIds = new Set(
    rows.flatMap((row) => (row.userId == null ? [] : [row.userId])),
  );
  const anonymousIds = new Set(
    rows.flatMap((row) => (row.anonymousId == null ? [] : [row.anonymousId])),
  );

  for (const userId of userIds) {
    const newsletterIds =
      await dbStore.newsletterSubscriptions.activeNewsletterIdsForUser(userId);
    await setUserFollowSets({
      client: getRecombeeClient(),
      userId,
      sets: { followNewsletters: newsletterIds },
    });
  }
  for (const anonymousId of anonymousIds) {
    const newsletterIds =
      await dbStore.newsletterSubscriptions.activeNewsletterIdsForAnonymousId(
        anonymousId,
      );
    await setUserFollowSets({
      client: getRecombeeClient(),
      userId: anonymousId,
      sets: { followNewsletters: newsletterIds },
    });
  }
}

export const recombeeDestination: StateDestination = {
  name: "recombee",
  async push(subject: OutboxSubject): Promise<void> {
    if (!isRecombeeConfigured()) {
      return;
    }
    await (subject.type === "user"
      ? pushUserSubject(subject.id)
      : pushEmailSubject(subject.id));
  },
};
