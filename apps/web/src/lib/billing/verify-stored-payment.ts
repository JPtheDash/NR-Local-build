import { listStoredPaymentMethods } from "@/lib/billing/payment-methods";

export async function verifyStoredPaymentMethod(
  clerkUserId: string,
  billingInfoId: string,
): Promise<boolean> {
  const paymentMethods = await listStoredPaymentMethods(clerkUserId);
  return paymentMethods.some(
    (method) => method.billingInfoId === billingInfoId,
  );
}
