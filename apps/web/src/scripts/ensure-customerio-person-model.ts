/**
 * Ensures every attribute the follows system writes exists on the Customer.io
 * person model. Customer.io has no attribute-definition API — attributes are
 * created implicitly the first time any person carries them — so "ensuring"
 * means upserting a probe person with the complete attribute set (after which
 * the attributes are selectable in segment and campaign builders) and reading
 * them back through the App API to verify the write landed.
 *
 * Run from apps/web: `pnpm customerio:ensure-person-model [probe-email]`
 * Requires CUSTOMERIO_SITE_ID + CUSTOMERIO_TRACK_API_KEY (write) and
 * CUSTOMERIO_API_KEY (read-back verification; skipped when unset).
 */
import { NEWSLETTER_IDS } from "@nr/shared/newsletter-ids";

import { env } from "@/env";
import {
  isCustomerioTrackConfigured,
  putCustomer,
} from "@/lib/customerio/track";
import { newsletterAttributeSlug } from "@/lib/follows/destinations/customerio";

const DEFAULT_PROBE_EMAIL = "customerio-person-model-probe@nrinstitute.org";
const PROBE_MARKER = "person-model-probe";

const log = (message: string) => {
  // eslint-disable-next-line no-console -- CLI progress output
  console.log(message);
};

function expectedAttributes(): Record<string, unknown> {
  const nowSeconds = Math.floor(Date.now() / 1000);
  return Object.fromEntries([
    // Follows sync (user subjects): JSON arrays replaced wholesale per push.
    ["follows_authors", []],
    ["follows_topics", []],
    ["follows_tags", []],
    ["follows_sections", []],
    ["follows_articles", []],
    ["follows_updated_at", nowSeconds],
    // Newsletter sync (email subjects): one explicit boolean per newsletter.
    ...NEWSLETTER_IDS.map((newsletterId): [string, unknown] => [
      `newsletter_${newsletterAttributeSlug(newsletterId)}`,
      false,
    ]),
    ["newsletters_updated_at", nowSeconds],
    ["clerk_user_id", PROBE_MARKER],
  ]);
}

async function readBackAttributeKeys(email: string): Promise<Set<string>> {
  const response = await fetch(
    `https://api.customer.io/v1/customers/${encodeURIComponent(email)}/attributes?id_type=email`,
    {
      headers: { Authorization: `Bearer ${env.CUSTOMERIO_API_KEY}` },
      signal: AbortSignal.timeout(10_000),
    },
  );
  if (!response.ok) {
    throw new Error(
      `Customer.io attribute read-back failed with status ${response.status}.`,
    );
  }
  const body: unknown = await response.json();
  const attributes =
    body != null &&
    // eslint-disable-next-line unicorn/prefer-simple-condition-first -- this narrows `unknown` step by step; reordering would obscure the sequence the `in` checks below rely on
    typeof body === "object" &&
    "customer" in body &&
    body.customer != null &&
    typeof body.customer === "object" &&
    "attributes" in body.customer
      ? body.customer.attributes
      : null;
  if (typeof attributes !== "object" || attributes == null) {
    throw new Error("Unexpected attribute read-back payload shape.");
  }
  return new Set(Object.keys(attributes));
}

if (!isCustomerioTrackConfigured()) {
  log(
    "Missing CUSTOMERIO_SITE_ID / CUSTOMERIO_TRACK_API_KEY. Set them in .env at the repo root.",
  );
  // eslint-disable-next-line unicorn/no-process-exit -- CLI script
  process.exit(1);
}

const probeEmail = (process.argv[2] ?? DEFAULT_PROBE_EMAIL).toLowerCase();
const attributes = expectedAttributes();

log(`Upserting ${Object.keys(attributes).length} attributes on ${probeEmail}…`);
await putCustomer(probeEmail, attributes);
log("Write accepted by the Track API.");

if (env.CUSTOMERIO_API_KEY == null) {
  log("CUSTOMERIO_API_KEY unset — skipping read-back verification.");
} else {
  // The Track API is asynchronous; give the write a moment to materialize.
  await new Promise((resolve) => {
    setTimeout(resolve, 5000);
  });
  const presentKeys = await readBackAttributeKeys(probeEmail);
  const missing = Object.keys(attributes).filter(
    (key) => !presentKeys.has(key),
  );
  if (missing.length > 0) {
    log(`Missing attributes after read-back: ${missing.join(", ")}`);
    // eslint-disable-next-line unicorn/no-process-exit -- CLI script
    process.exit(1);
  }
  log("All expected attributes are present on the person model.");
}
