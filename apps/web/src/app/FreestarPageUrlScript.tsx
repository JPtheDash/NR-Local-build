import Script from "next/script";

const PRODUCTION_PAGE_URL = "https://www.nationalreview.com/";

export function FreestarPageUrlScript() {
  return (
    <Script id="freestar-page-url" strategy="beforeInteractive">
      {`window.freestar = window.freestar || {}; window.freestar.queue = window.freestar.queue || []; window.freestar.queue.push(function () {
  window.googletag.pubads().set('page_url', '${PRODUCTION_PAGE_URL}');
});`}
    </Script>
  );
}
