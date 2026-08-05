import { getT, initServerI18next } from "next-i18next/server";

import { NotFoundPageDisplay } from "@/components/NotFoundPage/NotFoundPageDisplay";
import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export async function NotFoundPage() {
  const { t } = await getT("not-found", { lng: "en" });

  return (
    <NotFoundPageDisplay
      heading={t("heading")}
      homeLabel={t("homeLabel")}
      message={t("message")}
    />
  );
}
