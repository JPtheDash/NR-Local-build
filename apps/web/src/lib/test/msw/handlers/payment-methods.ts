import { http, HttpResponse } from "msw";

import type { StoredPaymentMethod } from "@/lib/billing/map-payment-method";

// Fixture data — import in tests to assert against known values.
export const STORED_PAYMENT_METHODS: StoredPaymentMethod[] = [
  {
    billingInfoId: "bi-abc123",
    type: "card",
    brand: "visa",
    last4: "4242",
    expMonth: 12,
    expYear: 2027,
    isDefault: true,
  },
];

// Use with server.use() in tests where the authenticated user has no saved methods.
export const paymentMethodsEmptyHandler = http.get(
  "/api/billing/payment-methods",
  () => HttpResponse.json({ paymentMethods: [] }),
);

// Default handler — authenticated user with payment methods on file.
export const paymentMethodsHandler = http.get(
  "/api/billing/payment-methods",
  () => HttpResponse.json({ paymentMethods: STORED_PAYMENT_METHODS }),
);

// Use with server.use() in tests that need to assert on unauthenticated state.
export const paymentMethodsUnauthenticatedHandler = http.get(
  "/api/billing/payment-methods",
  () =>
    HttpResponse.json(
      { error: { code: "UNAUTHENTICATED", message: "You must be signed in." } },
      { status: 401 },
    ),
);

// Use with server.use() in tests that need to assert on server error state.
export const paymentMethodsServerErrorHandler = http.get(
  "/api/billing/payment-methods",
  () =>
    HttpResponse.json(
      { error: { code: "INTERNAL", message: "An unexpected error occurred." } },
      { status: 500 },
    ),
);
