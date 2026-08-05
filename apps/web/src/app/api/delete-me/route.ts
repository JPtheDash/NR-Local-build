import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { env } from "@/env";

const errorResponse = (status: number, code: string, message: string) =>
  NextResponse.json({ error: { code, message } }, { status });

export async function DELETE() {
  if (!env.CLERK_SECRET_KEY.startsWith("sk_test_")) {
    return errorResponse(404, "NOT_FOUND", "Not found.");
  }

  const { isAuthenticated, userId } = await auth();

  if (!isAuthenticated || userId == null) {
    return errorResponse(401, "UNAUTHENTICATED", "Sign in before deleting.");
  }

  try {
    const client = await clerkClient();
    await client.users.deleteUser(userId);

    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("DELETE /api/delete-me failed", { error, userId });
    return errorResponse(500, "INTERNAL", "Failed to delete the Clerk user.");
  }
}
