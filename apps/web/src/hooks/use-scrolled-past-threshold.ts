"use client";

import { useCallback, useSyncExternalStore } from "react";

function readScrolledPastThreshold(thresholdPx: number): boolean {
  return window.scrollY > thresholdPx;
}

function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener("scroll", onStoreChange, { passive: true });
  return () => {
    window.removeEventListener("scroll", onStoreChange);
  };
}

export function useScrolledPastThreshold(thresholdPx: number): boolean {
  const getSnapshot = useCallback(
    () => readScrolledPastThreshold(thresholdPx),
    [thresholdPx],
  );

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
