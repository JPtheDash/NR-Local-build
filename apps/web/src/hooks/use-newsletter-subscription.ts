import { useUser } from "@clerk/nextjs";
import { startTransition, useOptimistic } from "react";

import { useFollowsState } from "@/components/FollowsProvider/use-follows-state";
import { useSignInDialog } from "@/components/SignInDialogProvider/use-sign-in-dialog";
import { postNewsletterSubscription } from "@/lib/newsletters/post-newsletter-subscription";

const subscribeByEmail = async (
  email: string,
  newsletterIds: readonly string[],
): Promise<boolean> => {
  const outcomes = await Promise.all(
    newsletterIds.map((id) => postNewsletterSubscription(email, id)),
  );
  return outcomes.every(Boolean);
};

const isSameEmail = (a: string, b: string) =>
  a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * Newsletter subscribe acting on the best identity available. Subscribe-only —
 * the UI offers an imperative subscribe action, not a toggle.
 *
 * Signed-in users subscribing on their own account email go optimistically
 * through the FollowsProvider single-flight queue, same as useFollow, batched
 * into one request per subscribe() call; the caller owns feedback (void
 * return). A typed email that is not the account's — or any email from an
 * anonymous visitor — goes through the public email-capture endpoint instead,
 * and the outcome comes back for the form to report. An anonymous visitor
 * without an email gets the sign-in dialog.
 */
export function useNewsletterSubscription(newsletterIds: readonly string[]) {
  const { state, enqueue } = useFollowsState();
  const { isSignedIn, user } = useUser();
  const { openSignIn } = useSignInDialog();
  const accountEmail = user?.primaryEmailAddress?.emailAddress;

  const isSubscribed = Object.fromEntries(
    newsletterIds.map((id) => [id, state.newsletters[id] ?? false]),
  );
  const [optimisticSubscribed, addOptimisticSubscribed] = useOptimistic(
    isSubscribed,
    (current, subscribedIds: readonly string[]) => ({
      ...current,
      ...Object.fromEntries(subscribedIds.map((id) => [id, true])),
    }),
  );

  const subscribe = (
    ids: readonly string[],
    email?: string,
  ): Promise<boolean> | void => {
    const typedEmail = email?.trim() ?? "";
    const typedOtherEmail =
      typedEmail !== "" &&
      (accountEmail == null || !isSameEmail(typedEmail, accountEmail));

    if (isSignedIn === true && !typedOtherEmail) {
      startTransition(async () => {
        addOptimisticSubscribed(ids);
        // Awaiting keeps this click's transition (and optimistic flip) open
        // until the queue settles; an error ends it without a commit, so the
        // cards revert to canonical.
        await enqueue({ kind: "newsletter", newsletterIds: ids, active: true });
      });
      return;
    }

    if (typedEmail === "") {
      openSignIn();
      return;
    }

    return subscribeByEmail(typedEmail, ids);
  };

  return { isSubscribed: optimisticSubscribed, subscribe };
}
