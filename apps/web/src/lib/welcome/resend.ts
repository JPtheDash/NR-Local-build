import { z } from "zod";

import { resolveClerkUserIdByEmail } from "@/lib/identity";

import {
  sendCheckoutPasswordSetupEmail,
  sendGiftDeliveryEmail,
} from "@/lib/email";
import { resolveWelcomeEmailKind } from "@/lib/welcome/eligibility";
import { createWelcomeSignInUrl } from "@/lib/welcome/sign-in-token";

export const welcomeResendRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .transform((value) => value.toLowerCase())
    .pipe(z.email()),
});

export type WelcomeResendRequest = z.infer<typeof welcomeResendRequestSchema>;

type WelcomeResendOkResult = { ok: true };

type WelcomeResendFailureResult = {
  ok: false;
  code: "VALIDATION_ERROR";
  message: string;
  httpStatus: number;
  details?: Record<string, unknown>;
};

export type WelcomeResendResult =
  WelcomeResendOkResult | WelcomeResendFailureResult;

async function sendWelcomeEmail(input: {
  kind: NonNullable<Awaited<ReturnType<typeof resolveWelcomeEmailKind>>>;
  clerkUserId: string;
  email: string;
}): Promise<void> {
  const welcomeUrl = await createWelcomeSignInUrl(input.clerkUserId);
  const deduplicateId = `welcome_resend:${input.clerkUserId}:${Date.now()}`;

  if (input.kind === "gift") {
    await sendGiftDeliveryEmail({
      recipientEmail: input.email,
      recipientClerkUserId: input.clerkUserId,
      welcomeUrl,
      deliverAt: new Date().toISOString(),
      deduplicateId,
    });
    return;
  }

  await sendCheckoutPasswordSetupEmail(input.email, welcomeUrl, {
    clerkUserId: input.clerkUserId,
    deduplicateId,
  });
}

export async function resendWelcomeEmail(
  input: WelcomeResendRequest,
): Promise<WelcomeResendResult> {
  const clerkUserId = await resolveClerkUserIdByEmail(input.email);
  if (clerkUserId == null) {
    return { ok: true };
  }

  const kind = await resolveWelcomeEmailKind(clerkUserId);
  if (kind == null) {
    return { ok: true };
  }

  try {
    await sendWelcomeEmail({
      kind,
      clerkUserId,
      email: input.email,
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Welcome email resend failed", {
      clerkUserId,
      email: input.email,
      error,
    });
  }

  return { ok: true };
}
