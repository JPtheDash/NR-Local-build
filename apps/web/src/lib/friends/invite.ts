import { clerkClient } from "@clerk/nextjs/server";
import { CHECKOUT_DAISY_CHAIN_SHARE_FREE_ACCESS_QUERY } from "@nr/sanity/queries";
import { getT } from "next-i18next/server";
import { z } from "zod";

import { getAppUrl } from "@/lib/app-url";
import { isTransactionalEmailConfigured } from "@/lib/customerio/transactional-messages";
import { sendFriendInviteEmail } from "@/lib/email";
import { MAX_FRIEND_INVITES_PER_REQUEST } from "@/lib/friends/constants";
import type { ErrorCode } from "@/lib/recurly/errors";
import { client as sanityClient } from "@/sanity/client";
import { getToken } from "@/sanity/token";

const inviteEmailSchema = z
  .string()
  .trim()
  .transform((value) => value.toLowerCase())
  .pipe(z.email());

export const friendInviteRequestSchema = z.object({
  emails: z.array(inviteEmailSchema).min(1).max(MAX_FRIEND_INVITES_PER_REQUEST),
  daisyChainId: z.string().trim().min(1),
});

export type FriendInviteRequest = z.infer<typeof friendInviteRequestSchema>;

export type FriendInviteSuccessResponse = {
  sentCount: number;
  emails: string[];
};

type FriendInviteFailureCode = ErrorCode | "NOT_CONFIGURED";

export type FriendInviteResult =
  | { ok: true; response: FriendInviteSuccessResponse }
  | {
      ok: false;
      code: FriendInviteFailureCode;
      message: string;
      httpStatus: number;
      details?: Record<string, unknown>;
    };

function dedupeEmails(emails: readonly string[]): string[] {
  return [...new Set(emails)];
}

/** Landing where invitees can start claiming the shared offer. */
function buildFriendInviteUrl(returnPageSlug: string): string {
  return `${getAppUrl()}/subscribe/${returnPageSlug}`;
}

function formatInviterName(
  firstName: string | null,
  lastName: string | null,
): string | undefined {
  const parts = [firstName, lastName]
    .map((value) => value?.trim())
    .filter((value): value is string => value != null && value.length > 0);

  if (parts.length === 0) {
    return undefined;
  }

  return parts.join(" ");
}

async function resolveInviterProfile(clerkUserId: string): Promise<{
  email: string | null;
  name: string | undefined;
}> {
  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);

  return {
    email: user.primaryEmailAddress?.emailAddress ?? null,
    name: formatInviterName(user.firstName, user.lastName),
  };
}

type ShareFreeAccessOffer = {
  title: string;
  emailTitle: string;
  returnPageSlug: string;
};

function nonEmptyString(value: string | null | undefined): string | null {
  return value != null && value.trim().length > 0 ? value : null;
}

async function getShareFreeAccessOffer(
  daisyChainId: string,
): Promise<ShareFreeAccessOffer | null> {
  const result = await sanityClient
    .withConfig({
      token: getToken(),
      useCdn: false,
      perspective: "published",
      stega: false,
    })
    .fetch(CHECKOUT_DAISY_CHAIN_SHARE_FREE_ACCESS_QUERY, {
      id: daisyChainId,
    });

  const title = nonEmptyString(result?.shareFreeAccessTitle);
  const emailTitle = nonEmptyString(result?.shareFreeAccessEmailTitle);
  const returnPageSlug = nonEmptyString(result?.returnPageSlug);

  if (title == null || emailTitle == null || returnPageSlug == null) {
    return null;
  }

  return {
    title,
    emailTitle,
    returnPageSlug,
  };
}

/**
 * Promo 1: Share free access with friends.
 * This step only sends invite emails (no Recurly charge). Recipients follow
 * `invite_url` to claim the free access later.
 */
export async function inviteFriends(
  request: FriendInviteRequest,
  clerkUserId: string,
): Promise<FriendInviteResult> {
  const { t } = await getT("invite-friends", { lng: "en" });

  if (!isTransactionalEmailConfigured("friend_invite")) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: t("errors.notConfigured"),
      httpStatus: 503,
    };
  }

  const offer = await getShareFreeAccessOffer(request.daisyChainId);
  if (offer == null) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: t("errors.notConfigured"),
      httpStatus: 503,
    };
  }

  const inviter = await resolveInviterProfile(clerkUserId);
  const inviterEmail = inviter.email;
  if (inviterEmail == null) {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      message: t("errors.inviterEmailMissing"),
      httpStatus: 422,
    };
  }

  const emails = dedupeEmails(request.emails);
  const inviteUrl = buildFriendInviteUrl(offer.returnPageSlug);
  const batchId = `${clerkUserId}:${Date.now()}`;

  await Promise.all(
    emails.map((recipientEmail) =>
      sendFriendInviteEmail({
        recipientEmail,
        inviterEmail,
        inviterName: inviter.name,
        inviteUrl,
        offerTitle: offer.title,
        offerDescription: offer.emailTitle,
        deduplicateId: `${batchId}:${recipientEmail}`,
      }),
    ),
  );

  return {
    ok: true,
    response: {
      sentCount: emails.length,
      emails,
    },
  };
}
