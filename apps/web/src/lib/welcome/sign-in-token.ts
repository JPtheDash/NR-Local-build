import { mintSignInToken } from "@/lib/auth/sign-in-token";
import { buildWelcomeUrlWithToken } from "@/lib/welcome/url";

export const SIGN_IN_TOKEN_EXPIRES_IN_SECONDS = 604800;

export async function createWelcomeSignInUrl(
  clerkUserId: string,
): Promise<string> {
  const token = await mintSignInToken(
    clerkUserId,
    SIGN_IN_TOKEN_EXPIRES_IN_SECONDS,
  );

  return buildWelcomeUrlWithToken(token);
}
