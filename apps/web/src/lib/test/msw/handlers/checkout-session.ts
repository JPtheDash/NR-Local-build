import { http, HttpResponse } from "msw";
import { getT, initServerI18next } from "next-i18next/server";
import { z } from "zod";

import type {
  CheckoutPricingResponse,
  CheckoutSessionRequest,
} from "@/lib/checkout/create-session";
import type { CheckoutSessionResponse } from "@/lib/checkout/session-schemas";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

// The only codes accepted as valid by this handler. Anything else returns 404.
export const CHECKOUT_SESSION_PLAN_CODE = "nr-monthly";
export const CHECKOUT_SESSION_GIFT_CODE = "nr-gift-monthly";
export const CHECKOUT_SESSION_CREDIT_CODE = "nr-credits-10";
export const CHECKOUT_SESSION_PDF_ARTICLE_ID = "article-1";

// Pass as the primary code to trigger a 500 response.
export const CHECKOUT_SESSION_SERVER_ERROR_CODE = "server-error";

export const CHECKOUT_SESSION_ACCEPTED_COUPON = "SAVE10";

export const CHECKOUT_SESSION_UPSELL_SUBSCRIPTION_ID = "sub_upsell";

export const CHECKOUT_SESSION_DONATE_AMOUNT_CENTS = 5000;
export const CHECKOUT_SESSION_DONATION_CONFIGURATION_ID = "donation-config-1";

const VALID_CODE: Record<CheckoutSessionRequest["kind"], string> = {
  plan: CHECKOUT_SESSION_PLAN_CODE,
  gift: CHECKOUT_SESSION_GIFT_CODE,
  donate: String(CHECKOUT_SESSION_DONATE_AMOUNT_CENTS),
  credits: CHECKOUT_SESSION_CREDIT_CODE,
  pdf: CHECKOUT_SESSION_PDF_ARTICLE_ID,
  upsell: CHECKOUT_SESSION_UPSELL_SUBSCRIPTION_ID,
};

export const defaultPricing: CheckoutPricingResponse = {
  lineItems: [{ description: "NR Digital Subscription", amountCents: 999 }],
  subtotalCents: 999,
  taxCents: null,
  totalCents: 999,
  currency: "USD",
};

// Inlined from @/lib/checkout/create-session to avoid importing production
// code that transitively depends on env.ts, which would poison the shared
// module registry (isolate: false) for all other unit tests.
const refSchema = z.string().max(64).optional();
const daisyChainIdSchema = z.string().min(1).max(128).optional();
const checkoutSessionRequestSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("plan"),
    planCode: z.string().min(1),
    addonCodes: z.array(z.string().min(1)).optional(),
    couponCode: z.string().min(1).optional(),
    ref: refSchema,
    daisyChainId: daisyChainIdSchema,
    returnUrl: z.string().max(2048).optional(),
  }),
  z.object({
    kind: z.literal("gift"),
    giftPlanCode: z.string().min(1),
    ref: refSchema,
    daisyChainId: daisyChainIdSchema,
  }),
  z.object({
    kind: z.literal("donate"),
    amountCents: z.number().int(),
    donationConfigurationId: z.string().min(1).max(128),
    ref: refSchema,
  }),
  z.object({
    kind: z.literal("credits"),
    creditItemCode: z.string().min(1),
    ref: refSchema,
    daisyChainId: daisyChainIdSchema,
  }),
  z.object({
    kind: z.literal("pdf"),
    articleIds: z.array(z.string().min(1)).min(1).max(12),
    recommId: z.string().min(1).max(256).optional(),
    ref: refSchema,
    daisyChainId: daisyChainIdSchema,
  }),
  z.object({
    kind: z.literal("upsell"),
    subscriptionId: z.string().min(1),
    token: z.string().min(1).optional(),
  }),
]);

function primaryCode(data: CheckoutSessionRequest): string {
  if (data.kind === "plan") {
    return data.planCode;
  }
  if (data.kind === "gift") {
    return data.giftPlanCode;
  }
  if (data.kind === "donate") {
    return String(data.amountCents);
  }
  if (data.kind === "pdf") {
    return data.articleIds[0] ?? "";
  }
  if (data.kind === "upsell") {
    return data.subscriptionId;
  }
  return data.creditItemCode;
}

export const checkoutSessionHandler = http.post(
  "/api/checkout/session",
  async ({ request }) => {
    const { t } = await getT("checkout", { lng: "en" });
    const body: unknown = await request.json().catch(() => null);
    const parsed = checkoutSessionRequestSchema.safeParse(body);

    if (!parsed.success) {
      return HttpResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: t("errors.validationFailed"),
            details: { issues: z.treeifyError(parsed.error) },
          },
        },
        { status: 400 },
      );
    }

    const code = primaryCode(parsed.data);

    if (code === CHECKOUT_SESSION_SERVER_ERROR_CODE) {
      return HttpResponse.json(
        {
          error: { code: "INTERNAL", message: t("errors.internal") },
        },
        { status: 500 },
      );
    }

    if (code !== VALID_CODE[parsed.data.kind]) {
      return HttpResponse.json(
        { error: { code: "NOT_FOUND", message: t("errors.notFound") } },
        { status: 404 },
      );
    }

    if (parsed.data.kind === "donate") {
      return HttpResponse.json({
        lineItems: [
          {
            description: "Donation",
            amountCents: parsed.data.amountCents,
          },
        ],
        subtotalCents: parsed.data.amountCents,
        taxCents: null,
        totalCents: parsed.data.amountCents,
        currency: "USD",
      } satisfies CheckoutPricingResponse);
    }

    const returnUrl =
      parsed.data.kind === "plan" ? parsed.data.returnUrl : undefined;

    if (parsed.data.kind === "plan" && parsed.data.couponCode != null) {
      const { couponCode } = parsed.data;

      if (couponCode === CHECKOUT_SESSION_ACCEPTED_COUPON) {
        return HttpResponse.json({
          ...defaultPricing,
          lineItems: [
            ...defaultPricing.lineItems,
            { description: `${couponCode} discount`, amountCents: -100 },
          ],
          totalCents: 899,
          coupon: { code: couponCode, accepted: true },
          ...(returnUrl == null ? {} : { returnUrl }),
          sessionToken: "test-session-token",
        } satisfies CheckoutSessionResponse);
      }

      return HttpResponse.json({
        ...defaultPricing,
        coupon: {
          code: couponCode,
          accepted: false,
          reason: t("errors.couponNotFound"),
        },
        ...(returnUrl == null ? {} : { returnUrl }),
        sessionToken: "test-session-token",
      } satisfies CheckoutSessionResponse);
    }

    return HttpResponse.json({
      ...defaultPricing,
      ...(returnUrl == null ? {} : { returnUrl }),
      sessionToken: "test-session-token",
    } satisfies CheckoutSessionResponse);
  },
);
