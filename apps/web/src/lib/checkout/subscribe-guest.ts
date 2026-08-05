import { clerkClient } from "@clerk/nextjs/server";
import type { User } from "@clerk/nextjs/server";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";

function isClerkDuplicateEmailError(error: unknown): boolean {
  if (!isClerkAPIResponseError(error)) {
    return false;
  }

  return error.errors.some(
    (entry) =>
      entry.code === "form_identifier_exists" ||
      entry.code === "identifier_already_exists",
  );
}

export async function resolveGuestClerkUser(
  email: string,
  sid: string,
): Promise<string | null> {
  const client = await clerkClient();
  const { data: existingUsers } = await client.users.getUserList({
    emailAddress: [email],
  });

  const existingUser = existingUsers[0];
  if (existingUser != null) {
    return reclaimGuestClerkUser(existingUser, sid);
  }

  try {
    const user = await client.users.createUser({
      emailAddress: [email],
      firstName: email,
      lastName: email,
      skipPasswordRequirement: true,
      privateMetadata: { checkoutSid: sid },
    });
    return user.id;
  } catch (error: unknown) {
    if (isClerkDuplicateEmailError(error)) {
      return null;
    }
    throw error;
  }
}

// A checkoutSid stamp marks an unfinished guest checkout — no password, never
// signed in — so a new checkout session may safely claim the orphaned user.
async function reclaimGuestClerkUser(
  user: User,
  sid: string,
): Promise<string | null> {
  if (user.privateMetadata.checkoutSid == null) {
    return null;
  }

  if (user.privateMetadata.checkoutSid !== sid) {
    const client = await clerkClient();
    await client.users.updateUserMetadata(user.id, {
      privateMetadata: { checkoutSid: sid },
    });
  }
  return user.id;
}

// A paying customer must not remain reclaimable by a later checkout session.
export async function clearGuestCheckoutStamp(
  clerkUserId: string,
): Promise<void> {
  try {
    const client = await clerkClient();
    await client.users.updateUserMetadata(clerkUserId, {
      privateMetadata: { checkoutSid: null },
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Failed to clear guest checkout stamp after purchase", {
      clerkUserId,
      error,
    });
  }
}

export async function deleteGuestClerkUser(clerkUserId: string): Promise<void> {
  try {
    const client = await clerkClient();
    await client.users.deleteUser(clerkUserId);
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Failed to roll back guest user after checkout failure", {
      clerkUserId,
      error,
    });
  }
}
