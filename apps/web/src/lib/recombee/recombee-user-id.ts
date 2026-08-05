import { auth } from "@clerk/nextjs/server";
import { cookies } from "next/headers";

import {
  ANONYMOUS_ID_COOKIE,
  ANONYMOUS_ID_FALLBACK,
} from "@/lib/auth/anonymous-id";

/**
 * The id Recombee personalizes against: the Clerk user id when signed in, the
 * first-party anonymous cookie otherwise. MUST be called outside any
 * `"use cache"` boundary, since it reads `auth()` and `cookies()`.
 */
export async function getRecombeeUserId(): Promise<string> {
  const { userId } = await auth();
  if (userId) {
    return userId;
  }

  const cookieStore = await cookies();
  return cookieStore.get(ANONYMOUS_ID_COOKIE)?.value ?? ANONYMOUS_ID_FALLBACK;
}
