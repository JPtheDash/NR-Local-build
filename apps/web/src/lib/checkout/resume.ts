import { clerkClient } from "@clerk/nextjs/server";

import { CHECKOUT_RESUME_TTL_SECONDS } from "@/lib/checkout-session";

export type CheckoutResume = {
  kind: "plan" | "gift" | "credits";
  planCode?: string;
  addonCodes?: string[];
  couponCode?: string;
  giftPlanCode?: string;
  creditItemCode?: string;
  ref?: string;
  daisyChainId?: string;
  returnUrl?: string;
  step?: string;
  updatedAt: number;
  exp: number;
};

export type OpenCheckoutFlag = {
  kind: "plan" | "gift" | "credits";
  planCode?: string;
  exp: number;
};

export type CheckoutResumeInput = {
  kind: CheckoutResume["kind"];
  planCode?: string;
  addonCodes?: string[];
  couponCode?: string;
  giftPlanCode?: string;
  creditItemCode?: string;
  ref?: string;
  daisyChainId?: string;
  returnUrl?: string;
};

function buildOpenCheckoutFlag(
  input: CheckoutResumeInput,
  exp: number,
): OpenCheckoutFlag {
  const flag: OpenCheckoutFlag = { kind: input.kind, exp };

  if (input.kind === "plan" && input.planCode != null) {
    flag.planCode = input.planCode;
  } else if (input.kind === "gift" && input.giftPlanCode != null) {
    flag.planCode = input.giftPlanCode;
  }

  return flag;
}

type PrivateMetadata = {
  checkoutResume?: CheckoutResume;
};

export async function readCheckoutResume(
  clerkUserId: string,
): Promise<CheckoutResume | null> {
  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
  const metadata = user.privateMetadata as PrivateMetadata;
  return metadata.checkoutResume ?? null;
}

export async function upsertCheckoutResume(
  clerkUserId: string,
  input: CheckoutResumeInput,
): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + CHECKOUT_RESUME_TTL_SECONDS;
  const resume: CheckoutResume = {
    ...input,
    updatedAt: now,
    exp,
  };
  const openCheckout = buildOpenCheckoutFlag(input, exp);

  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);

  await client.users.updateUser(clerkUserId, {
    privateMetadata: {
      ...user.privateMetadata,
      checkoutResume: resume,
    },
    publicMetadata: {
      ...user.publicMetadata,
      openCheckout,
    },
  });
}

export async function clearCheckoutResume(clerkUserId: string): Promise<void> {
  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);
  const privateMetadata = { ...user.privateMetadata };
  const publicMetadata = { ...user.publicMetadata };

  delete privateMetadata.checkoutResume;
  delete publicMetadata.openCheckout;

  await client.users.updateUser(clerkUserId, {
    privateMetadata,
    publicMetadata,
  });
}
