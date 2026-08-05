import { z } from "zod";

import type { StoredPaymentMethod } from "@/lib/billing/map-payment-method";
import { storedPaymentMethodTypes } from "@/lib/billing/map-payment-method";
import type {
  CheckoutPricingResponse,
  CheckoutSessionResponse,
} from "@/lib/checkout/session-schemas";
import {
  checkoutPricingResponseSchema,
  checkoutSessionResponseSchema,
} from "@/lib/checkout/session-schemas";

const CHECKOUT_SESSION_HEADER = "X-Checkout-Session-Token";

export type CheckoutSessionPlanRequest = Readonly<{
  kind: "plan";
  planCode: string;
  addonCodes: string[];
  couponCode?: string;
  ref?: string;
  daisyChainId?: string;
}>;

export type LookupEmailResult = Readonly<{
  exists: boolean;
}>;

const storedPaymentMethodTypeSchema = z.enum(storedPaymentMethodTypes);

const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.string(), z.unknown()).optional(),
  }),
});

const lookupEmailResponseSchema = z.object({ exists: z.boolean() });

const paymentMethodsResponseSchema = z.object({
  paymentMethods: z.array(
    z.object({
      billingInfoId: z.string(),
      type: storedPaymentMethodTypeSchema,
      brand: z.string().optional(),
      last4: z.string().optional(),
      expMonth: z.number().optional(),
      expYear: z.number().optional(),
      isDefault: z.boolean(),
    }),
  ),
});

export class ApiRequestError extends Error {
  readonly code: string;
  readonly httpStatus?: number;
  readonly details?: Record<string, unknown>;

  constructor(
    code: string,
    message: string,
    options?: {
      httpStatus?: number;
      details?: Record<string, unknown>;
    },
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.code = code;
    this.httpStatus = options?.httpStatus;
    this.details = options?.details;
  }
}

export class LookupEmailRateLimitError extends Error {
  constructor() {
    super("Too many attempts. Please try again later.");
    this.name = "LookupEmailRateLimitError";
  }
}

export const checkoutEmailSchema = z
  .string()
  .trim()
  .transform((value) => value.toLowerCase())
  .pipe(z.email());

function buildCheckoutSessionBody(
  request: CheckoutSessionPlanRequest,
): Record<string, unknown> {
  return {
    kind: "plan",
    planCode: request.planCode,
    addonCodes: request.addonCodes,
    ...(request.couponCode != null && request.couponCode.length > 0
      ? { couponCode: request.couponCode }
      : {}),
    ...(request.ref != null && request.ref.length > 0
      ? { ref: request.ref }
      : {}),
    ...(request.daisyChainId != null && request.daisyChainId.length > 0
      ? { daisyChainId: request.daisyChainId }
      : {}),
  };
}

export type CheckoutSessionUpsellRequest = Readonly<{
  kind: "upsell";
  subscriptionId: string;
  token?: string;
}>;

function buildUpsellCheckoutSessionBody(
  request: CheckoutSessionUpsellRequest,
): Record<string, unknown> {
  return {
    kind: "upsell",
    subscriptionId: request.subscriptionId,
    ...(request.token != null && request.token.length > 0
      ? { token: request.token }
      : {}),
  };
}

export async function postUpsellCheckoutSession(
  request: CheckoutSessionUpsellRequest,
): Promise<CheckoutSessionResponse> {
  const response = await fetch("/api/checkout/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(buildUpsellCheckoutSessionBody(request)),
  });

  if (!response.ok) {
    const json: unknown = await response.json().catch(() => null);
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiRequestError(
        parsed.data.error.code,
        parsed.data.error.message,
        { httpStatus: response.status },
      );
    }
    throw new ApiRequestError("INTERNAL", "Request failed", {
      httpStatus: response.status,
    });
  }

  return checkoutSessionResponseSchema.parse(await response.json());
}

export async function callUpsellSubscribe(
  sessionToken: string,
): Promise<SubscribeSuccessResponse> {
  const response = await fetch("/api/checkout/subscribe", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      [CHECKOUT_SESSION_HEADER]: sessionToken,
    },
    body: JSON.stringify({}),
  });

  if (!response.ok) {
    const json: unknown = await response.json().catch(() => null);
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiRequestError(
        parsed.data.error.code,
        parsed.data.error.message,
        {
          httpStatus: response.status,
          details: parsed.data.error.details,
        },
      );
    }
    throw new ApiRequestError("INTERNAL", "Request failed", {
      httpStatus: response.status,
    });
  }

  return subscribeSuccessResponseSchema.parse(await response.json());
}

export async function postCheckoutSession(
  request: CheckoutSessionPlanRequest,
): Promise<CheckoutSessionResponse> {
  const response = await fetch("/api/checkout/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(buildCheckoutSessionBody(request)),
  });

  if (!response.ok) {
    const json: unknown = await response.json().catch(() => null);
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiRequestError(
        parsed.data.error.code,
        parsed.data.error.message,
      );
    }
    throw new ApiRequestError("INTERNAL", "Request failed");
  }

  return checkoutSessionResponseSchema.parse(await response.json());
}

export type CheckoutSessionPdfRequest = Readonly<{
  kind: "pdf";
  articleIds: string[];
  recommId?: string;
}>;

export async function postPdfCheckoutSession(
  request: CheckoutSessionPdfRequest,
): Promise<CheckoutSessionResponse> {
  const response = await fetch("/api/checkout/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      kind: "pdf",
      articleIds: request.articleIds,
      ...(request.recommId != null && request.recommId.length > 0
        ? { recommId: request.recommId }
        : {}),
    }),
  });

  if (!response.ok) {
    const json: unknown = await response.json().catch(() => null);
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiRequestError(
        parsed.data.error.code,
        parsed.data.error.message,
        { httpStatus: response.status },
      );
    }
    throw new ApiRequestError("INTERNAL", "Request failed", {
      httpStatus: response.status,
    });
  }

  return checkoutSessionResponseSchema.parse(await response.json());
}

export type CheckoutPreviewDelta = Readonly<{
  couponCode?: string | null;
  addonCodes?: string[];
}>;

function buildCheckoutPreviewBody(
  delta: CheckoutPreviewDelta,
): Record<string, unknown> {
  const body: Record<string, unknown> = {};

  if ("couponCode" in delta) {
    body.couponCode = delta.couponCode;
  }

  if (delta.addonCodes !== undefined) {
    body.addonCodes = delta.addonCodes;
  }

  return body;
}

export async function postCheckoutPreview(
  delta: CheckoutPreviewDelta,
  sessionToken: string,
): Promise<CheckoutPricingResponse> {
  const response = await fetch("/api/checkout/preview", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      [CHECKOUT_SESSION_HEADER]: sessionToken,
    },
    body: JSON.stringify(buildCheckoutPreviewBody(delta)),
  });

  if (!response.ok) {
    const json: unknown = await response.json().catch(() => null);
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiRequestError(
        parsed.data.error.code,
        parsed.data.error.message,
        { httpStatus: response.status },
      );
    }
    throw new ApiRequestError("INTERNAL", "Request failed", {
      httpStatus: response.status,
    });
  }

  return checkoutPricingResponseSchema.parse(await response.json());
}

export async function postCheckoutResume(): Promise<CheckoutSessionResponse> {
  const response = await fetch("/api/checkout/resume", {
    method: "POST",
  });

  if (!response.ok) {
    const json: unknown = await response.json().catch(() => null);
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiRequestError(
        parsed.data.error.code,
        parsed.data.error.message,
        { httpStatus: response.status },
      );
    }
    throw new ApiRequestError("INTERNAL", "Request failed", {
      httpStatus: response.status,
    });
  }

  return checkoutSessionResponseSchema.parse(await response.json());
}

export async function deleteCheckoutResume(): Promise<void> {
  const response = await fetch("/api/checkout/resume", {
    method: "DELETE",
  });

  if (!response.ok) {
    const json: unknown = await response.json().catch(() => null);
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiRequestError(
        parsed.data.error.code,
        parsed.data.error.message,
        { httpStatus: response.status },
      );
    }
    throw new ApiRequestError("INTERNAL", "Request failed", {
      httpStatus: response.status,
    });
  }
}

export async function postLookupEmail(
  email: string,
): Promise<LookupEmailResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const response = await fetch("/api/checkout/lookup-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: normalizedEmail }),
  });

  if (response.status === 429) {
    throw new LookupEmailRateLimitError();
  }

  if (!response.ok) {
    const json: unknown = await response.json().catch(() => null);
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiRequestError(
        parsed.data.error.code,
        parsed.data.error.message,
      );
    }
    throw new ApiRequestError("INTERNAL", "Request failed");
  }

  return lookupEmailResponseSchema.parse(await response.json());
}

export async function getPaymentMethods(): Promise<StoredPaymentMethod[]> {
  const response = await fetch("/api/billing/payment-methods");
  if (!response.ok) {
    throw new ApiRequestError("INTERNAL", "Payment methods fetch failed", {
      httpStatus: response.status,
    });
  }
  const { paymentMethods } = paymentMethodsResponseSchema.parse(
    await response.json(),
  );
  return paymentMethods;
}

import type { SubscribeShipping } from "@/lib/checkout/subscribe";

export type SubscribePayment =
  | { type: "token"; tokenId: string }
  | { type: "stored"; billingInfoId: string };

export type SubscribePayload = Readonly<{
  payment: SubscribePayment;
  email?: string;
  threeDSecureActionResultTokenId?: string;
  shipping?: SubscribeShipping;
}>;

export type SubscribeSuccessResponse = Readonly<{
  kind: string;
  subscriptionId?: string;
  planCode?: string;
  daisyChainId?: string;
  invoiceNumber: string;
  accountCreated: boolean;
  signInToken?: string;
  creditsGranted?: number;
  bundleId?: string;
}>;

const subscribeSuccessResponseSchema = z.object({
  kind: z.string(),
  subscriptionId: z.string().optional(),
  planCode: z.string().optional(),
  daisyChainId: z.string().optional(),
  invoiceNumber: z.string(),
  accountCreated: z.boolean(),
  signInToken: z.string().optional(),
  creditsGranted: z.number().optional(),
  bundleId: z.string().optional(),
});

export const CHECKOUT_UPSELL_ROUTE = "/checkout/next";
export const CHECKOUT_PAYMENT_ROUTE = "/payment";
export const SUBSCRIPTION_ROUTE = "/subscription";

export function buildCheckoutUpsellHref(params: {
  daisyChainId?: string;
  planCode?: string;
  subscriptionId?: string;
}): string {
  const search = new URLSearchParams();
  if (params.daisyChainId != null && params.daisyChainId.length > 0) {
    search.set("nextId", params.daisyChainId);
  }
  if (params.planCode != null && params.planCode.length > 0) {
    search.set("plan", params.planCode);
  }
  if (params.subscriptionId != null && params.subscriptionId.length > 0) {
    search.set("subscriptionId", params.subscriptionId);
  }
  const query = search.toString();
  return query.length > 0
    ? `${CHECKOUT_UPSELL_ROUTE}?${query}`
    : CHECKOUT_UPSELL_ROUTE;
}

// A returnUrl (validated as relative-only up front) wins over the daisy
// chain/upsell page when there is no daisy chain configured, the user was
// already authenticated before this checkout attempt began, or the user
// explicitly signed in during checkout — but not when a new account was
// created for them. The accountCreated-but-unauthenticated guard in
// resolvePostPurchaseHref below still runs first.
export function resolvePostPurchaseDestination(
  returnUrl: string | undefined,
  authSignals: {
    wasAuthenticatedAtLanding: boolean;
    signedInDuringCheckout: boolean;
  },
  upsell: {
    daisyChainId?: string;
    planCode?: string;
    subscriptionId?: string;
  },
): string {
  const hasDaisyChain =
    upsell.daisyChainId != null && upsell.daisyChainId.length > 0;
  const shouldUseReturnUrl =
    returnUrl != null &&
    (!hasDaisyChain ||
      authSignals.wasAuthenticatedAtLanding ||
      authSignals.signedInDuringCheckout);
  return shouldUseReturnUrl ? returnUrl : buildCheckoutUpsellHref(upsell);
}

export const HOME_ROUTE = "/";

// A guest account was created for this purchase but the client-side ticket
// sign-in that's supposed to establish its session failed, so there's no
// authenticated user to hand off to the daisy chain — send them home instead
// of into a flow that expects a signed-in account.
export function resolvePostPurchaseHref(
  returnUrl: string | undefined,
  isAuthenticated: boolean,
  wasAuthenticatedAtLanding: boolean,
  signedInDuringCheckout: boolean,
  accountCreated: boolean,
  upsell: {
    daisyChainId?: string;
    planCode?: string;
    subscriptionId?: string;
  },
): string {
  if (accountCreated && !isAuthenticated) {
    return HOME_ROUTE;
  }
  return resolvePostPurchaseDestination(
    returnUrl,
    { wasAuthenticatedAtLanding, signedInDuringCheckout },
    upsell,
  );
}

export async function callSubscribe(
  payload: SubscribePayload,
  sessionToken: string,
): Promise<SubscribeSuccessResponse> {
  const response = await fetch("/api/checkout/subscribe", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      [CHECKOUT_SESSION_HEADER]: sessionToken,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const json: unknown = await response.json().catch(() => null);
    const parsed = apiErrorSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiRequestError(
        parsed.data.error.code,
        parsed.data.error.message,
        {
          httpStatus: response.status,
          details: parsed.data.error.details,
        },
      );
    }
    throw new ApiRequestError("INTERNAL", "Request failed", {
      httpStatus: response.status,
    });
  }

  const data = subscribeSuccessResponseSchema.parse(await response.json());

  return {
    kind: data.kind,
    subscriptionId: data.subscriptionId,
    planCode: data.planCode,
    daisyChainId: data.daisyChainId,
    invoiceNumber: data.invoiceNumber,
    accountCreated: data.accountCreated,
    signInToken: data.signInToken,
    creditsGranted: data.creditsGranted,
    bundleId: data.bundleId,
  };
}
