import { http, HttpResponse } from "msw";
import { getT } from "next-i18next/server";
import { z } from "zod";

import type { CheckoutPricingResponse } from "@/lib/checkout/create-session";
import {
  CHECKOUT_SESSION_ACCEPTED_COUPON,
  defaultPricing,
} from "@/lib/test/msw/handlers/checkout-session";

// Inlined to avoid a runtime import of @/lib/checkout-session, which pulls in
// env.ts and would poison the shared module registry (isolate: false).
const CHECKOUT_SESSION_HEADER = "X-Checkout-Session-Token";

const checkoutPreviewRequestSchema = z.object({
  couponCode: z.string().min(1).nullable().optional(),
  addonCodes: z.array(z.string().min(1)).optional(),
});

export const checkoutPreviewHandler = http.post(
  "/api/checkout/preview",
  async ({ request }) => {
    const { t } = await getT("checkout", { lng: "en" });

    if (!request.headers.has(CHECKOUT_SESSION_HEADER)) {
      return HttpResponse.json(
        {
          error: {
            code: "SESSION_INVALID",
            message: t("errors.sessionInvalid"),
          },
        },
        { status: 401 },
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const parsed = checkoutPreviewRequestSchema.safeParse(body);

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

    if (parsed.data.couponCode === CHECKOUT_SESSION_ACCEPTED_COUPON) {
      return HttpResponse.json({
        ...defaultPricing,
        lineItems: [
          ...defaultPricing.lineItems,
          {
            description: `${parsed.data.couponCode} discount`,
            amountCents: -100,
          },
        ],
        totalCents: 899,
        coupon: { code: parsed.data.couponCode, accepted: true },
      } satisfies CheckoutPricingResponse);
    }

    if (parsed.data.couponCode != null) {
      return HttpResponse.json({
        ...defaultPricing,
        coupon: {
          code: parsed.data.couponCode,
          accepted: false,
          reason: t("errors.couponNotFound"),
        },
      } satisfies CheckoutPricingResponse);
    }

    return HttpResponse.json(defaultPricing);
  },
);
