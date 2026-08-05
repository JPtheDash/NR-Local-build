import { safeRedirectTarget } from "@nr/shared/redirect";
import { getT, initServerI18next } from "next-i18next/server";
import { Suspense } from "react";

import { ViafouraEntryScript } from "@/components/Viafoura/ViafouraEntryScript";
import i18nConfig from "@/lib/i18n/config";

import { LogoutRunner } from "./LogoutRunner";

initServerI18next(i18nConfig);

type LogoutPageSearchParams = {
  redirect_url?: string;
};

type LogoutPageProps = Readonly<{
  searchParams: Promise<LogoutPageSearchParams>;
}>;

async function LogoutPageContent({ searchParams }: LogoutPageProps) {
  const { redirect_url: redirectUrl } = await searchParams;
  const destination = safeRedirectTarget(redirectUrl);
  const { t } = await getT("logout", { lng: "en" });

  return (
    <>
      <ViafouraEntryScript />
      <LogoutRunner destination={destination} />
      <main className="grid-standard py-16 text-center">
        <p
          className="body-md-regular text-text-base-secondary col-span-12"
          role="status"
        >
          {t("signingOut")}
        </p>
      </main>
    </>
  );
}

export default function LogoutPage({ searchParams }: LogoutPageProps) {
  return (
    <Suspense fallback={null}>
      <LogoutPageContent searchParams={searchParams} />
    </Suspense>
  );
}
