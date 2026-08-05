"use client";

import { useEffect } from "react";

import { isViafouraEntryScriptLoaded } from "@/components/Viafoura/entry-script-load-state";
import {
  requestViafouraPriorityLoad,
  rescanViafouraWidgets,
} from "@/lib/viafoura";

/**
 * Prepares a Viafoura widget to render as soon as it mounts, whether it was in
 * the entry script's initial DOM scan (first load) or arrived after it (Clerk
 * resolving the session late, or a client-side navigation).
 */
export const useViafouraWidget = (containerId: string) => {
  useEffect(() => {
    requestViafouraPriorityLoad();
    if (isViafouraEntryScriptLoaded()) {
      rescanViafouraWidgets();
    }
  }, [containerId]);
};
