import { safeRedirectTarget } from "@nr/shared/redirect";
import { getT, initServerI18next } from "next-i18next/server";
import { Suspense } from "react";

import i18nConfig from "@/lib/i18n/config";

import { SsoCallbackRunner } from "./SsoCallbackRunner";

initServerI18next(i18nConfig);

type SsoCallbackPageSearchParams = {
  redirect_url?: string;
};

type SsoCallbackPageProps = Readonly<{
  searchParams: Promise<SsoCallbackPageSearchParams>;
}>;

async function SsoCallbackPageContent({ searchParams }: SsoCallbackPageProps) {
  const { redirect_url: redirectUrl } = await searchParams;
  const destination = safeRedirectTarget(redirectUrl);
  const { t } = await getT("sign-in", { lng: "en" });

  return (
    <>
      <SsoCallbackRunner destination={destination} />
      <main className="grid-standard py-16 text-center">
        <p
          className="body-md-regular text-text-base-secondary col-span-12"
          role="status"
        >
          {t("completingSignIn")}
        </p>
      </main>
    </>
  );
}

export default function SsoCallbackPage({
  searchParams,
}: SsoCallbackPageProps) {
  return (
    <Suspense fallback={null}>
      <SsoCallbackPageContent searchParams={searchParams} />
    </Suspense>
  );
}
