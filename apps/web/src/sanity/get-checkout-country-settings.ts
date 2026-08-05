import { z } from "zod";

import { resolveCheckoutCountrySettings } from "@nr/sanity/lib/checkout/address-rules";
import type { ResolvedCheckoutCountrySettings } from "@nr/sanity/lib/checkout/address-rules";

import { getGlobalSettings } from "@/sanity/get-global-settings";
import type { RequestFetchOptions } from "@/sanity/live";

const checkoutCountrySettingsSchema = z.object({
  availableCountries: z.array(z.string()).nullable().optional(),
  defaultCountry: z.string().nullable().optional(),
});

const globalSettingsCheckoutCountriesSchema = z.object({
  checkoutCountrySettings: checkoutCountrySettingsSchema.nullable().optional(),
});

export async function getCheckoutCountrySettings({
  perspective,
  stega,
}: RequestFetchOptions): Promise<ResolvedCheckoutCountrySettings> {
  const globalSettings = await getGlobalSettings({
    perspective,
    stega,
  });

  const parsed = globalSettingsCheckoutCountriesSchema.safeParse(
    globalSettings ?? {},
  );

  return resolveCheckoutCountrySettings(
    parsed.success ? (parsed.data.checkoutCountrySettings ?? null) : null,
  );
}
