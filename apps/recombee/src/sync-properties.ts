// Reconciles the Recombee item properties with item-properties.ts (the source
// of truth): missing properties are created; properties whose type changed and
// properties no longer declared require --force, because Recombee cannot alter
// a type in place — they are deleted (and re-created), which drops the stored
// values for that property. Re-sync articles afterwards to repopulate.
//
// Usage (env in the repo-root .env or the environment):
//   pnpm sync-properties           # create missing, report remaining drift
//   pnpm sync-properties --force   # also apply type changes and removals
//   (optional: RECOMBEE_REGION, default us-west)
import { createRecombeeClient } from "@nr/recombee/client";
import { itemProperties } from "@nr/recombee/item-properties";
import { requests } from "recombee-api-client";

import { env } from "./env";

const force = process.argv.includes("--force");

const client = createRecombeeClient({
  databaseId: env.RECOMBEE_DATABASE_ID,
  privateToken: env.RECOMBEE_PRIVATE_TOKEN,
  region: env.RECOMBEE_REGION,
});

const declared = new Map<string, string>(Object.entries(itemProperties));

// AddItemProperty reserves `id` / `itemid` (case-insensitively); they can
// appear in the listing but are never ours to manage.
const reservedNames = new Set(["id", "itemid"]);
const listedProperties = await client.send(new requests.ListItemProperties());
const existing = new Map(
  listedProperties
    .filter((property) => !reservedNames.has(property.name.toLowerCase()))
    .map((property) => [property.name, property.type]),
);

let failures = 0;
let pendingDestructive = 0;

const send = async (
  request: requests.Request,
  description: string,
): Promise<boolean> => {
  try {
    await client.send(request);
    console.log(description);
    return true;
  } catch (error) {
    failures += 1;
    const message = error instanceof Error ? error.message : error;
    console.error(`${description}: FAILED —`, message);
    return false;
  }
};

for (const [name, type] of declared) {
  const currentType = existing.get(name);
  if (currentType === undefined) {
    await send(
      new requests.AddItemProperty(name, type),
      `${name} (${type}): created`,
    );
  } else if (currentType === type) {
    console.log(`${name} (${type}): up to date`);
  } else if (force) {
    const deleted = await send(
      new requests.DeleteItemProperty(name),
      `${name}: deleted (was ${currentType})`,
    );
    if (deleted) {
      await send(
        new requests.AddItemProperty(name, type),
        `${name} (${type}): re-created`,
      );
    }
  } else {
    pendingDestructive += 1;
    console.log(
      `${name}: type is ${currentType}, declared ${type} — re-run with --force to re-create (drops its stored values)`,
    );
  }
}

for (const [name, type] of existing) {
  if (!declared.has(name)) {
    if (force) {
      await send(
        new requests.DeleteItemProperty(name),
        `${name} (${type}): deleted (not declared)`,
      );
    } else {
      pendingDestructive += 1;
      console.log(
        `${name} (${type}): not declared — re-run with --force to delete (drops its stored values)`,
      );
    }
  }
}

if (failures > 0) {
  console.error(`${failures} operation(s) failed.`);
  process.exit(1);
}
if (pendingDestructive > 0) {
  console.error(
    `${pendingDestructive} destructive change(s) pending — re-run with --force to apply.`,
  );
  process.exit(1);
}
console.log(`Done. ${declared.size} properties in sync.`);
