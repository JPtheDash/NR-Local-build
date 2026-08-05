import { getResources, getT, initServerI18next } from "next-i18next/server";

import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export async function getCachedI18nResources() {
  "use cache: remote";

  const { i18n } = await getT(undefined, { lng: "en" });
  return getResources(i18n);
}
