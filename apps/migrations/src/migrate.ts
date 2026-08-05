import { createMigrationClient } from "@nr/wordpress-to-sanity/core";

import { getWordPressToSanityEnvironment } from "@/env";
import { migrations } from "@/targets";

const client = createMigrationClient({
  environment: getWordPressToSanityEnvironment(),
  migrations,
});

await client.run();
