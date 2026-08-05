"use client";

import Script from "next/script";

import { markViafouraEntryScriptLoaded } from "@/components/Viafoura/entry-script-load-state";
import { isViafouraEnabled } from "@/lib/viafoura";

/**
 * Loads the Viafoura entry script for pages that render comment counts
 * outside a full CommentsSection. Renders nothing where Viafoura cannot
 * serve (see isViafouraEnabled).
 */
export const ViafouraEntryScript = () =>
  isViafouraEnabled() ? (
    <Script
      onLoad={markViafouraEntryScriptLoaded}
      src="https://cdn.viafoura.net/entry/index.js"
      strategy="lazyOnload"
    />
  ) : null;

ViafouraEntryScript.displayName = "ViafouraEntryScript";
