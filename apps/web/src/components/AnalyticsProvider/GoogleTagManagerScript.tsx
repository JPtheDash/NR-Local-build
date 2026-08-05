import { GoogleTagManager } from "@next/third-parties/google";
import Script from "next/script";

/**
 * GTM + Consent Mode v2 bootstrap. Consent defaults to `granted` (opt-out); a
 * future consent provider flips it via updateGtmConsent().
 */
export function GoogleTagManagerScript({
  containerId,
}: Readonly<{ containerId: string }>) {
  return (
    <>
      <Script id="gtm-consent-default" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', { ad_storage: 'granted', analytics_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' });`}
      </Script>
      <GoogleTagManager gtmId={containerId} />
    </>
  );
}
