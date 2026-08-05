import { clerkClient } from "@clerk/nextjs/server";

export async function mintSignInToken(
  clerkUserId: string,
  expiresInSeconds: number,
): Promise<string> {
  const client = await clerkClient();
  const signInToken = await client.signInTokens.createSignInToken({
    userId: clerkUserId,
    expiresInSeconds,
  });

  return signInToken.token;
}
