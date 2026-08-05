import { Suspense } from "react";
import { initServerI18next } from "next-i18next/server";
import Script from "next/script";

import { BasicHeader } from "@/components/BasicHeader/BasicHeader";
import i18nConfig from "@/lib/i18n/config";

import { CheckoutAlertSlot } from "./CheckoutAlertSlot";

initServerI18next(i18nConfig);

export default function CheckoutLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Script
        src="https://js.recurly.com/v4/recurly.js"
        strategy="afterInteractive"
      />
      <Suspense>
        <CheckoutAlertSlot />
      </Suspense>
      <BasicHeader />
      {children}
    </>
  );
}
