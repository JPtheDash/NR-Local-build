import {
  sendCheckoutPasswordSetupEmail,
  sendPurchaseConfirmationEmail,
} from "@/lib/email";
import type {
  CheckoutSessionClaims,
  PurchasableCheckoutKind,
} from "@/lib/checkout-session";
import { createWelcomeSignInUrl } from "@/lib/welcome/sign-in-token";

type SubscribeCheckoutClaims = CheckoutSessionClaims & {
  kind: PurchasableCheckoutKind;
};

async function sendGuestPasswordSetupEmail(input: {
  clerkUserId: string;
  email: string;
  deduplicateId: string;
}): Promise<void> {
  try {
    const welcomeUrl = await createWelcomeSignInUrl(input.clerkUserId);
    await sendCheckoutPasswordSetupEmail(input.email, welcomeUrl, {
      clerkUserId: input.clerkUserId,
      deduplicateId: `${input.deduplicateId}:guest_magic_link`,
    });
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error("Guest checkout password-setup email send failed", {
      email: input.email,
      error,
    });
  }
}

export async function sendSubscribeCheckoutEmails(input: {
  claims: SubscribeCheckoutClaims;
  clerkUserId: string;
  actorEmail: string;
  guestEmail?: string;
  invoiceNumber: string;
  subscriptionId: string | null;
  creditsGranted?: number;
}): Promise<void> {
  if (input.claims.kind === "plan" || input.claims.kind === "credits") {
    await sendPurchaseConfirmationEmail({
      email: input.actorEmail,
      clerkUserId: input.clerkUserId,
      kind: input.claims.kind,
      invoiceNumber: input.invoiceNumber,
      ...(input.claims.kind === "plan" && input.subscriptionId != null
        ? { subscriptionId: input.subscriptionId }
        : {}),
      ...(input.creditsGranted == null
        ? {}
        : { creditsGranted: input.creditsGranted }),
      deduplicateId: `${input.claims.idk}:purchase_confirmation`,
    });
  }

  if (input.guestEmail == null) {
    return;
  }

  await sendGuestPasswordSetupEmail({
    clerkUserId: input.clerkUserId,
    email: input.guestEmail,
    deduplicateId: input.claims.idk,
  });
}
