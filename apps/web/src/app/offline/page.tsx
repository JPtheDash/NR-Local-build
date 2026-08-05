import { getT, initServerI18next } from "next-i18next/server";

import i18nConfig from "@/lib/i18n/config";

initServerI18next(i18nConfig);

export default async function OfflinePage() {
  const { t } = await getT("offline", { lng: "en" });

  // There is no longer a heading-lg-bold in the design system, so we are using the
  // heading-lg-regular and font-body-bold for equivalent styling.
  return (
    <main className="grid-standard py-16 text-center">
      <div className="col-span-12">
        <h1 className="heading-lg-regular font-body-bold">{t("heading")}</h1>
        <p className="body-md-regular text-text-base-secondary mt-4">
          {t("message")}
        </p>
      </div>
    </main>
  );
}
