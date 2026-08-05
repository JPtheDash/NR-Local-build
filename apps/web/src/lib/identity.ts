import { clerkClient } from "@clerk/nextjs/server";
import { errors as recurlyErrors } from "recurly";
import type { Account } from "recurly";

import type { AccountRef } from "@/lib/recurly/purchase";
import { getRecurlyClient, recurlyCodeId } from "@/lib/recurly/client";

const CLERK_USER_ID_PATTERN = /^user_[a-zA-Z0-9]+$/;

type PrivateMetadata = {
  recurlyAccountId?: string;
};

export async function getRecurlyAccountId(
  clerkUserId: string,
): Promise<string | null> {
  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
  const metadata = user.privateMetadata as PrivateMetadata;

  if (metadata.recurlyAccountId != null) {
    return metadata.recurlyAccountId;
  }

  try {
    const account = await getRecurlyClient().getAccount(
      recurlyCodeId(clerkUserId),
    );
    if (account.id == null) {
      return null;
    }

    await client.users.updateUser(clerkUserId, {
      privateMetadata: {
        ...user.privateMetadata,
        recurlyAccountId: account.id,
      },
    });
    return account.id;
  } catch (error: unknown) {
    if (error instanceof recurlyErrors.NotFoundError) {
      return null;
    }
    throw error;
  }
}

function readClerkUserIdCustomField(account: Account): string | null {
  const field = account.customFields?.find(
    (entry) => entry.name === "clerk_user_id",
  );
  const value = field?.value;
  return typeof value === "string" && value.length > 0 ? value : null;
}

export function getClerkUserId(account: Account): string | null {
  const fromCustomField = readClerkUserIdCustomField(account);
  if (fromCustomField != null) {
    return fromCustomField;
  }

  const { code } = account;
  if (code != null && CLERK_USER_ID_PATTERN.test(code)) {
    return code;
  }

  return null;
}

export async function resolveClerkUserIdFromRecurlyAccountId(
  accountId: string,
): Promise<string | null> {
  const account = await getRecurlyClient().getAccount(accountId);
  return getClerkUserId(account);
}

export async function resolvePurchaseAccountRef(
  clerkUserId: string,
  email: string,
): Promise<AccountRef> {
  const existingAccountId = await getRecurlyAccountId(clerkUserId);
  if (existingAccountId != null) {
    return { type: "existing_account", existingAccountId };
  }

  return { type: "clerk_user", clerkUserId, email };
}

export async function resolveClerkUserIdByEmail(
  email: string,
): Promise<string | null> {
  const client = await clerkClient();
  const { data: users } = await client.users.getUserList({
    emailAddress: [email],
  });

  if (users.length === 0) {
    return null;
  }

  return users[0].id;
}

export async function resolveUserEmail(
  clerkUserId: string,
  fallbackEmail?: string | null,
): Promise<string | null> {
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(clerkUserId);
    return user.primaryEmailAddress?.emailAddress ?? fallbackEmail ?? null;
  } catch {
    return fallbackEmail ?? null;
  }
}
