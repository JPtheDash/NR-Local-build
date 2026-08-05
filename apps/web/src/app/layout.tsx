import type { Metadata, Viewport } from "next";
import { allFontVariables } from "./fonts";
import { ClerkProvider } from "@clerk/nextjs";
import { I18nProvider } from "next-i18next/client";
import { SerwistProvider } from "@serwist/turbopack/react";

import "./globals.css";
import { env } from "@/env";
import { AnalyticsProvider } from "@/components/AnalyticsProvider";
import { CapacitorBridge } from "@/components/CapacitorBridge";
import { SmoothAnchorScroll } from "@/components/SmoothAnchorScroll/SmoothAnchorScroll";
import { cn } from "@/lib/cn";
import { getCachedI18nResources } from "@/lib/i18n/cached-resources";

import { FreestarDisabledProductsScript } from "./FreestarDisabledProductsScript";
import { FreestarPageUrlScript } from "./FreestarPageUrlScript";

export const metadata: Metadata = {
  title: "National Review",
  description: "",
  openGraph: {
    siteName: "National Review",
    type: "website",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "National Review",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  // Without this, env(safe-area-inset-*) resolves to 0 even on notched/
  // Dynamic Island devices — normally masked by the browser's own chrome,
  // but the native app shell (national-review-mobile) renders this site in
  // an edge-to-edge WKWebView with no chrome, so nothing else compensates
  // and fixed/sticky headers collide with the notch.
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const resources = await getCachedI18nResources();
  return (
    <html
      lang="en"
      className={cn(
        "nationalreview themelight scroll-pt-global-nav h-full antialiased",
        allFontVariables,
      )}
    >
      <body className="text-text-base-primary bg-bg-base-primary flex min-h-full flex-col">
        <FreestarDisabledProductsScript />
        {!env.FREESTAR_LIVE_MODE && <FreestarPageUrlScript />}
        <SmoothAnchorScroll />
        <SerwistProvider
          swUrl="/serwist/sw.js"
          disable={process.env.NODE_ENV === "development"}
        >
          <I18nProvider language="en" resources={resources}>
            <ClerkProvider>
              <CapacitorBridge />
              <AnalyticsProvider>{children}</AnalyticsProvider>
            </ClerkProvider>
          </I18nProvider>
        </SerwistProvider>
      </body>
    </html>
  );
}
