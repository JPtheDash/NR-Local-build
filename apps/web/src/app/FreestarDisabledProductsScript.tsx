import Script from "next/script";

export const FreestarDisabledProductsScript = () => (
  <Script id="freestar-disabled-products" strategy="beforeInteractive">
    {`window.freestar = window.freestar || {}; window.freestar.queue = window.freestar.queue || []; window.freestar.config = window.freestar.config || {}; window.freestar.config.disabledProducts = { stickyFooter: true };`}
  </Script>
);

FreestarDisabledProductsScript.displayName = "FreestarDisabledProductsScript";
