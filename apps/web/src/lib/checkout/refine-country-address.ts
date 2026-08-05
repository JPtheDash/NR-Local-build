import type { RefinementCtx } from "zod";

import { countryAddressIssues } from "@nr/sanity/lib/checkout/address-rules";
import type { CountryAddressIssue } from "@nr/sanity/lib/checkout/address-rules";

export function refineCountryAddressFields(
  data: Readonly<{ country: string; state: string; postalCode: string }>,
  context: RefinementCtx,
  messageFor: (issue: CountryAddressIssue) => string,
): void {
  for (const issue of countryAddressIssues(data)) {
    context.addIssue({
      code: "custom",
      path: [issue.tag === "InvalidPostal" ? "postalCode" : "state"],
      message: messageFor(issue),
    });
  }
}
