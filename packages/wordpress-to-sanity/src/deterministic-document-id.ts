import { v5 as uuidv5 } from "uuid";

const namespaceUuidByKey = new Map<string, string>();

function namespaceUuid(namespaceKey: string): string {
  const cached = namespaceUuidByKey.get(namespaceKey);
  if (cached !== undefined) {
    return cached;
  }
  const computed = uuidv5(namespaceKey, uuidv5.DNS);
  namespaceUuidByKey.set(namespaceKey, computed);
  return computed;
}

export function deriveDocumentId(
  namespaceKey: string,
  slugOrId: string,
): string {
  return uuidv5(slugOrId, namespaceUuid(namespaceKey));
}

/** Stable Portable Text `_key` under a document (or other v5 scope id). */
export function derivePortableTextKey(
  scopeId: string,
  ...pathSegments: string[]
): string {
  if (pathSegments.length === 0) {
    throw new Error("Portable Text key path must include at least one segment");
  }
  return uuidv5(pathSegments.join("/"), scopeId);
}
