"use client";

import { Capacitor } from "@capacitor/core";
import { useSyncExternalStore } from "react";

const noop = () => {};
const subscribeToNothing = () => noop;
const getIsNative = () => Capacitor.isNativePlatform();
const getIsNativeServerSnapshot = () => false;

/**
 * Whether the app is running inside the national-review-mobile Capacitor shell.
 *
 * `Capacitor.isNativePlatform()` reads a value fixed at WebView load time but is
 * `false` during server render (no `window`). Reading it directly in render
 * risks an SSR/hydration mismatch — the server renders the web branch, then the
 * client hydrates into the native branch. Resolving it through
 * `useSyncExternalStore` with a `false` server snapshot keeps the initial client
 * render matching the server, then updates after hydration.
 */
export function useIsNativePlatform(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    getIsNative,
    getIsNativeServerSnapshot,
  );
}
