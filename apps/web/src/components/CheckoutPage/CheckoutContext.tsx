"use client";

import type { ReactNode } from "react";
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useTransition,
} from "react";
import { useSignIn, useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useT } from "next-i18next/client";
import type { ResolvedCheckoutCountrySettings } from "@nr/sanity/lib/checkout/address-rules";
import { computeDiscountPercent, formatCents } from "@/lib/currency";
import { completeTicketSignIn } from "@/lib/auth/ticket-sign-in";
import {
  checkoutSessionResponseSchema,
  lookupEmailResponseSchema,
} from "@/lib/checkout/session-schemas";
import type {
  CheckoutPricingResponse,
  CheckoutSessionRequest,
  CheckoutSessionResponse,
  LookupEmailResponse,
} from "@/lib/checkout/session-schemas";
import {
  ApiRequestError,
  callSubscribe,
  getPaymentMethods,
  resolvePostPurchaseHref,
} from "@/lib/checkout-api";
import type {
  SubscribePayment,
  SubscribeSuccessResponse,
} from "@/lib/checkout-api";
import { mapShippingFormToSubscribeShipping } from "@/lib/checkout/shipping-address";
import type { ShippingFormData } from "@/lib/checkout/shipping-form-schema";
import type { StoredPaymentMethod } from "@/lib/billing/map-payment-method";
import { primaryStoredPaymentMethod } from "@/lib/billing/map-payment-method";
import { CheckoutPageSkeleton } from "@/components/CheckoutPage/CheckoutPageSkeleton";
import { CheckoutContext } from "@/hooks/use-checkout";
import type {
  CheckoutContextValue,
  CheckoutStep,
  EmailStatus,
} from "@/hooks/use-checkout";

type Translator = (key: string, options?: Record<string, unknown>) => string;

type CheckoutFlowState = {
  step: CheckoutStep;
  emailStatus: EmailStatus | null;
};

type CheckoutFlowAction =
  | { type: "goToPayment"; emailStatus: EmailStatus }
  | { type: "goToPassword" }
  | { type: "goToAccountEntry" }
  | { type: "goToShipping" };

const initialCheckoutFlowState: CheckoutFlowState = {
  step: "accountEntry",
  emailStatus: null,
};

function checkoutFlowReducer(
  state: CheckoutFlowState,
  action: CheckoutFlowAction,
): CheckoutFlowState {
  switch (action.type) {
    case "goToPayment":
      return { step: "payment", emailStatus: action.emailStatus };
    case "goToPassword":
      return { step: "password", emailStatus: "recognized" };
    case "goToAccountEntry":
      return { ...state, step: "accountEntry" };
    case "goToShipping":
      return { ...state, step: "shipping" };
    default:
      return state;
  }
}

// Preview-only entry point: landing on /checkout with ref=promo drops directly
// onto the confirmation step so the promo-linked screen can be reviewed
// without completing a real purchase.
const PROMO_LANDING_REF = "promo";

function initCheckoutFlowState(
  refParam: string | undefined,
): CheckoutFlowState {
  if (refParam === PROMO_LANDING_REF) {
    return { step: "confirmation", emailStatus: null };
  }
  return initialCheckoutFlowState;
}

type SessionState =
  | { status: "loading" }
  | { status: "error" }
  | {
      status: "ready";
      pricing: CheckoutPricingResponse;
      planName: string | undefined;
      returnUrl: string | undefined;
    };

const getDiscountLabel = (
  pricing: CheckoutPricingResponse | undefined,
  t: Translator,
): string | undefined => {
  if (pricing?.coupon?.accepted !== true) {
    return;
  }
  const percent = computeDiscountPercent(
    pricing.subtotalCents,
    pricing.totalCents,
    pricing.taxCents,
  );
  return percent == null ? undefined : t("discountApplied", { percent });
};

async function callCheckoutSession(
  planCode: string,
  couponCode: string | undefined,
  refParam: string | undefined,
  daisyChainId: string | undefined,
  returnUrl: string | undefined,
): Promise<CheckoutSessionResponse> {
  const body = {
    kind: "plan" as const,
    planCode,
    ...(couponCode != null && couponCode.length > 0 ? { couponCode } : {}),
    ...(refParam != null && refParam.length > 0 ? { ref: refParam } : {}),
    ...(daisyChainId != null && daisyChainId.length > 0
      ? { daisyChainId }
      : {}),
    ...(returnUrl != null && returnUrl.length > 0 ? { returnUrl } : {}),
  } satisfies CheckoutSessionRequest;

  const response = await fetch("/api/checkout/session", {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error("Session creation failed");
  }
  return checkoutSessionResponseSchema.parse(await response.json());
}

async function callLookupEmail(email: string): Promise<LookupEmailResponse> {
  const response = await fetch("/api/checkout/lookup-email", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  if (!response.ok) {
    throw new Error("Email lookup failed");
  }
  return lookupEmailResponseSchema.parse(await response.json());
}

function readActionTokenId(
  details: Record<string, unknown> | undefined,
): string | null {
  const actionTokenId = details?.actionTokenId;
  return typeof actionTokenId === "string" && actionTokenId.length > 0
    ? actionTokenId
    : null;
}

type CheckoutProviderProps = Readonly<{
  planCode: string;
  couponCode?: string;
  refParam?: string;
  daisyChainId?: string;
  requiresShipping?: boolean;
  returnUrl?: string;
  countrySettings: ResolvedCheckoutCountrySettings;
  children: ReactNode;
}>;

export function CheckoutProvider({
  planCode,
  couponCode,
  refParam,
  daisyChainId,
  requiresShipping = false,
  returnUrl,
  countrySettings,
  children,
}: CheckoutProviderProps) {
  const { t } = useT("subscription");
  const { t: checkoutT } = useT("checkout");
  const router = useRouter();
  const { isLoaded: isAuthLoaded, isSignedIn, user } = useUser();
  const { signIn } = useSignIn();
  const [session, setSession] = useState<SessionState>({ status: "loading" });
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [state, dispatch] = useReducer(
    checkoutFlowReducer,
    refParam,
    initCheckoutFlowState,
  );

  const goToPayment = useCallback((emailStatus: EmailStatus) => {
    dispatch({ type: "goToPayment", emailStatus });
  }, []);

  const goToPassword = useCallback(() => {
    dispatch({ type: "goToPassword" });
  }, []);

  const goToAccountEntry = useCallback(() => {
    dispatch({ type: "goToAccountEntry" });
  }, []);

  const [guestEmail, setGuestEmail] = useState<string | null>(null);
  const [recognizedEmail, setRecognizedEmail] = useState<string | null>(null);
  const [savedPaymentMethod, setSavedPaymentMethod] =
    useState<StoredPaymentMethod | null>(null);
  const [isPending, startTransition] = useTransition();
  const [pageError, setPageError] = useState<string | null>(null);
  const [show3DS, setShow3DS] = useState(false);
  const [threeDSActionToken, setThreeDSActionToken] = useState<string | null>(
    null,
  );
  const currentTokenIdRef = useRef<string | null>(null);
  const pendingPaymentRef = useRef<SubscribePayment | null>(null);
  const pendingShippingRef = useRef<ShippingFormData | null>(null);
  const wasAuthenticatedAtLandingRef = useRef<boolean | null>(null);
  const signedInDuringCheckoutRef = useRef(false);

  useEffect(() => {
    if (isAuthLoaded && wasAuthenticatedAtLandingRef.current === null) {
      wasAuthenticatedAtLandingRef.current = isSignedIn;
    }
  }, [isAuthLoaded, isSignedIn]);

  useEffect(() => {
    void callCheckoutSession(
      planCode,
      couponCode,
      refParam,
      daisyChainId,
      returnUrl,
    )
      .then((data) => {
        const description = data.lineItems[0]?.description;
        setSessionToken(data.sessionToken);
        setSession({
          status: "ready",
          pricing: data,
          planName:
            description != null && description.length > 0
              ? description
              : undefined,
          returnUrl: data.returnUrl,
        });
      })
      .catch(() => {
        setSession({ status: "error" });
      });
  }, [planCode, couponCode, refParam, daisyChainId, returnUrl]);

  useEffect(() => {
    if (!isAuthLoaded || !isSignedIn || state.step === "confirmation") {
      return;
    }
    goToPayment("signed-in");
    void getPaymentMethods()
      .then((methods) => {
        const primary = primaryStoredPaymentMethod(methods);
        setSavedPaymentMethod(primary);
      })
      .catch(() => {});
  }, [isAuthLoaded, isSignedIn, goToPayment, state.step]);

  const handleEmailLookup = useCallback(
    async (email: string) => {
      const { exists } = await callLookupEmail(email);
      if (exists) {
        setRecognizedEmail(email);
        goToPassword();
      } else {
        setGuestEmail(email);
        goToPayment("not-recognized");
      }
    },
    [goToPayment, goToPassword],
  );

  const handleSignedIn = useCallback(() => {
    signedInDuringCheckoutRef.current = true;
    goToPayment("signed-in");
    void getPaymentMethods()
      .then((methods) => {
        const primary = primaryStoredPaymentMethod(methods);
        setSavedPaymentMethod(primary);
      })
      .catch(() => {});
  }, [goToPayment]);

  const pricing = session.status === "ready" ? session.pricing : undefined;
  const planName = session.status === "ready" ? session.planName : undefined;
  const sessionReturnUrl =
    session.status === "ready" ? session.returnUrl : undefined;

  const resolveIsAuthenticated = useCallback(
    async (result: SubscribeSuccessResponse) => {
      if (isSignedIn) {
        return true;
      }
      if (!result.accountCreated || result.signInToken == null) {
        return false;
      }
      return completeTicketSignIn(signIn, result.signInToken);
    },
    [isSignedIn, signIn],
  );

  const handlePurchase = useCallback(
    (tokenId: string) => {
      startTransition(async () => {
        setPageError(null);

        const useStoredMethod =
          tokenId.length === 0 && savedPaymentMethod != null;
        const payment = useStoredMethod
          ? {
              type: "stored" as const,
              billingInfoId: savedPaymentMethod.billingInfoId,
            }
          : { type: "token" as const, tokenId };

        currentTokenIdRef.current = useStoredMethod ? null : tokenId;

        if (requiresShipping) {
          pendingPaymentRef.current = payment;
          dispatch({ type: "goToShipping" });
          return;
        }

        if (sessionToken == null) {
          setPageError(checkoutT("errors.internal"));
          return;
        }

        try {
          const result = await callSubscribe(
            {
              payment,
              ...(guestEmail == null ? {} : { email: guestEmail }),
            },
            sessionToken,
          );
          router.push(
            resolvePostPurchaseHref(
              sessionReturnUrl,
              await resolveIsAuthenticated(result),
              wasAuthenticatedAtLandingRef.current ?? false,
              signedInDuringCheckoutRef.current,
              result.accountCreated,
              {
                daisyChainId: result.daisyChainId ?? daisyChainId,
                planCode: result.planCode ?? planCode,
                subscriptionId: result.subscriptionId,
              },
            ),
          );
        } catch (error: unknown) {
          if (error instanceof ApiRequestError) {
            const actionTokenId = readActionTokenId(error.details);
            if (actionTokenId != null) {
              setThreeDSActionToken(actionTokenId);
              setShow3DS(true);
              return;
            }
          }
          setPageError(checkoutT("errors.internal"));
        }
      });
    },
    [
      startTransition,
      savedPaymentMethod,
      requiresShipping,
      guestEmail,
      sessionToken,
      daisyChainId,
      planCode,
      router,
      checkoutT,
      sessionReturnUrl,
      resolveIsAuthenticated,
    ],
  );

  const handle3DSSuccess = useCallback(
    (resultToken: string) => {
      startTransition(async () => {
        const storedMethod =
          currentTokenIdRef.current == null ? savedPaymentMethod : null;
        const payment =
          storedMethod == null
            ? {
                type: "token" as const,
                tokenId: currentTokenIdRef.current ?? "",
              }
            : {
                type: "stored" as const,
                billingInfoId: storedMethod.billingInfoId,
              };
        const pendingShipping = pendingShippingRef.current;

        if (sessionToken == null) {
          setPageError(checkoutT("errors.internal"));
          setShow3DS(false);
          return;
        }

        try {
          const result = await callSubscribe(
            {
              payment,
              threeDSecureActionResultTokenId: resultToken,
              ...(guestEmail == null ? {} : { email: guestEmail }),
              ...(pendingShipping == null
                ? {}
                : {
                    shipping:
                      mapShippingFormToSubscribeShipping(pendingShipping),
                  }),
            },
            sessionToken,
          );
          router.push(
            resolvePostPurchaseHref(
              sessionReturnUrl,
              await resolveIsAuthenticated(result),
              wasAuthenticatedAtLandingRef.current ?? false,
              signedInDuringCheckoutRef.current,
              result.accountCreated,
              {
                daisyChainId: result.daisyChainId ?? daisyChainId,
                planCode: result.planCode ?? planCode,
                subscriptionId: result.subscriptionId,
              },
            ),
          );
        } catch {
          setPageError(checkoutT("errors.internal"));
          setShow3DS(false);
        }
      });
    },
    [
      startTransition,
      savedPaymentMethod,
      guestEmail,
      sessionToken,
      daisyChainId,
      planCode,
      router,
      checkoutT,
      sessionReturnUrl,
      resolveIsAuthenticated,
    ],
  );

  const handleShippingSubmit = useCallback(
    (data: ShippingFormData) => {
      startTransition(async () => {
        const payment = pendingPaymentRef.current;
        if (payment == null) {
          return;
        }
        pendingShippingRef.current = data;
        setPageError(null);

        if (sessionToken == null) {
          setPageError(checkoutT("errors.internal"));
          return;
        }

        try {
          const result = await callSubscribe(
            {
              payment,
              ...(guestEmail == null ? {} : { email: guestEmail }),
              shipping: mapShippingFormToSubscribeShipping(data),
            },
            sessionToken,
          );
          router.push(
            resolvePostPurchaseHref(
              sessionReturnUrl,
              await resolveIsAuthenticated(result),
              wasAuthenticatedAtLandingRef.current ?? false,
              signedInDuringCheckoutRef.current,
              result.accountCreated,
              {
                daisyChainId: result.daisyChainId ?? daisyChainId,
                planCode: result.planCode ?? planCode,
                subscriptionId: result.subscriptionId,
              },
            ),
          );
        } catch (error: unknown) {
          if (error instanceof ApiRequestError) {
            const actionTokenId = readActionTokenId(error.details);
            if (actionTokenId != null) {
              setThreeDSActionToken(actionTokenId);
              setShow3DS(true);
              return;
            }
          }
          setPageError(checkoutT("errors.internal"));
        }
      });
    },
    [
      startTransition,
      guestEmail,
      sessionToken,
      daisyChainId,
      planCode,
      router,
      checkoutT,
      sessionReturnUrl,
      resolveIsAuthenticated,
    ],
  );

  const handle3DSError = useCallback(() => {
    setShow3DS(false);
    setPageError(checkoutT("subscribe.threeDSVerificationFailed"));
  }, [checkoutT]);

  const dueTodayLoading = session.status === "loading";
  const dueToday =
    pricing == null ? undefined : formatCents(pricing.totalCents);
  const discountLabel = getDiscountLabel(pricing, t);

  const billingEmail =
    guestEmail ?? user?.primaryEmailAddress?.emailAddress ?? null;

  const value = useMemo<CheckoutContextValue>(
    () => ({
      step: state.step,
      emailStatus: state.emailStatus,
      sessionToken,
      recognizedEmail,
      planName,
      dueToday,
      dueTodayLoading,
      discountLabel,
      savedPaymentMethod,
      isPurchaseDisabled: isPending,
      show3DS,
      threeDSActionToken,
      alert:
        pageError == null
          ? null
          : { variant: "declined" as const, message: pageError },
      billingFirstName: user?.firstName ?? null,
      billingLastName: user?.lastName ?? null,
      billingEmail,
      countrySettings,
      handleEmailLookup,
      handleSignedIn,
      handleSignIn: goToAccountEntry,
      handleLogOut: goToAccountEntry,
      handlePurchase,
      handleShippingSubmit,
      handle3DSSuccess,
      handle3DSError,
    }),
    [
      state.step,
      state.emailStatus,
      sessionToken,
      planName,
      dueToday,
      dueTodayLoading,
      discountLabel,
      savedPaymentMethod,
      isPending,
      recognizedEmail,
      show3DS,
      threeDSActionToken,
      pageError,
      user,
      billingEmail,
      countrySettings,
      handleEmailLookup,
      handleSignedIn,
      goToAccountEntry,
      handlePurchase,
      handleShippingSubmit,
      handle3DSSuccess,
      handle3DSError,
    ],
  );

  if (session.status === "loading") {
    return <CheckoutPageSkeleton />;
  }

  if (session.status === "error") {
    return (
      <main className="flex flex-col items-center gap-10 pt-10 pb-24 md:pb-12">
        <p className="body-sm-regular">{t("errors.sessionLoadFailed")}</p>
      </main>
    );
  }

  return <CheckoutContext value={value}>{children}</CheckoutContext>;
}
