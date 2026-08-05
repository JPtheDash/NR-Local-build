import { createMigrationsSanityClient } from "@/sanity/create-sanity-client";

// The Recurly entitlement code gating NR Plus content.
const NR_PLUS_ENTITLEMENT_CODE = "dca";

type AccessLevelDoc = { _id: string; entitlementCode: string | null };

async function loadAccessLevelIdsByEntitlementCode(): Promise<
  ReadonlyMap<string, string>
> {
  const client = createMigrationsSanityClient();
  const docs = await client.fetch<AccessLevelDoc[]>(
    `*[_type == "accessLevel"]{ _id, entitlementCode }`,
  );
  const idByEntitlementCode = new Map<string, string>();
  for (const doc of docs) {
    if (
      typeof doc.entitlementCode === "string" &&
      doc.entitlementCode.length > 0
    ) {
      idByEntitlementCode.set(doc.entitlementCode, doc._id);
    }
  }
  return idByEntitlementCode;
}

// Resolved once at module load — the existing accessLevel documents are looked
// up by entitlement code rather than created by the migration.
const accessLevelIdByEntitlementCode =
  await loadAccessLevelIdsByEntitlementCode();

// Free articles have no matching accessLevel document, so they get no
// accessLevel reference at all.
/** Resolve the accessLevel document id for an article's `premium` meta value. */
export function accessLevelIdForPremium(
  premium: string | undefined,
): string | undefined {
  if (premium !== "1") {
    return undefined;
  }
  return accessLevelIdByEntitlementCode.get(NR_PLUS_ENTITLEMENT_CODE);
}
