import type { ShippingFormData } from "@/lib/checkout/shipping-form-schema";

export type ShippingFormErrors = Partial<
  Record<keyof ShippingFormData, string>
>;
