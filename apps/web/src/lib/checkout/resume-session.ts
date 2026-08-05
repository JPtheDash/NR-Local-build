import { getT, initServerI18next } from "next-i18next/server";

import { createCheckoutSession } from "@/lib/checkout/create-session";
import type {
  CheckoutSessionRequest,
  CreateCheckoutSessionResult,
} from "@/lib/checkout/create-session";
import { readCheckoutResume } from "@/lib/checkout/resume";
import type { CheckoutResume } from "@/lib/checkout/resume";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

type PlanCheckoutSessionRequest = Extract<
  CheckoutSessionRequest,
  { kind: "plan" }
>;

function planResumeToSessionRequest(
  resume: CheckoutResume,
): PlanCheckoutSessionRequest | null {
  if (resume.planCode == null) {
    return null;
  }

  return {
    kind: "plan",
    planCode: resume.planCode,
    ...(resume.addonCodes != null && resume.addonCodes.length > 0
      ? { addonCodes: resume.addonCodes }
      : {}),
    ...(resume.couponCode == null ? {} : { couponCode: resume.couponCode }),
    ...(resume.ref == null ? {} : { ref: resume.ref }),
    ...(resume.daisyChainId == null
      ? {}
      : { daisyChainId: resume.daisyChainId }),
    ...(resume.returnUrl == null ? {} : { returnUrl: resume.returnUrl }),
  };
}

function giftResumeToSessionRequest(
  resume: CheckoutResume,
): Extract<CheckoutSessionRequest, { kind: "gift" }> | null {
  if (resume.giftPlanCode == null) {
    return null;
  }

  return {
    kind: "gift",
    giftPlanCode: resume.giftPlanCode,
    ...(resume.ref == null ? {} : { ref: resume.ref }),
    ...(resume.daisyChainId == null
      ? {}
      : { daisyChainId: resume.daisyChainId }),
  };
}

function creditsResumeToSessionRequest(
  resume: CheckoutResume,
): Extract<CheckoutSessionRequest, { kind: "credits" }> | null {
  if (resume.creditItemCode == null) {
    return null;
  }

  return {
    kind: "credits",
    creditItemCode: resume.creditItemCode,
    ...(resume.ref == null ? {} : { ref: resume.ref }),
    ...(resume.daisyChainId == null
      ? {}
      : { daisyChainId: resume.daisyChainId }),
  };
}

function resumeToSessionRequest(
  resume: CheckoutResume,
): CheckoutSessionRequest | null {
  switch (resume.kind) {
    case "plan":
      return planResumeToSessionRequest(resume);
    case "gift":
      return giftResumeToSessionRequest(resume);
    case "credits":
      return creditsResumeToSessionRequest(resume);
  }
}

function resumeNotFound(
  t: (key: string) => string,
): CreateCheckoutSessionResult {
  return {
    ok: false,
    code: "NOT_FOUND",
    message: t("errors.notFound"),
  };
}

export async function resumeCheckoutSession(
  clerkUserId: string,
): Promise<CreateCheckoutSessionResult> {
  const { t } = await getT("checkout", { lng: "en" });
  const resume = await readCheckoutResume(clerkUserId);
  const now = Math.floor(Date.now() / 1000);

  if (resume == null || resume.exp <= now) {
    return resumeNotFound(t);
  }

  const input = resumeToSessionRequest(resume);
  if (input == null) {
    return resumeNotFound(t);
  }

  return createCheckoutSession(input, clerkUserId);
}
