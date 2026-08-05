import { hasGrantedEntitlementCode } from "@/lib/entitlements";

// Pure so it's trivial to test the locked/unlocked decision without
// rendering: an article with no accessLevel is never locked; otherwise the
// visitor needs the exact required code in their normalized entitlement set.
export function isArticleLocked(
  accessLevel: { entitlementCode?: string | null } | null | undefined,
  ents: string | undefined,
): boolean {
  const requiredCode = accessLevel?.entitlementCode;
  if (requiredCode == null) {
    return false;
  }
  return !hasGrantedEntitlementCode(ents, requiredCode);
}
