"use client";

import { App } from "@capacitor/app";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { resolveDeepLinkPath } from "./deep-link-patterns";

export function DeepLinkListener() {
  const router = useRouter();

  useEffect(() => {
    const listener = App.addListener("appUrlOpen", ({ url }) => {
      router.push(resolveDeepLinkPath(url));
    });

    return () => {
      void listener.then((handle) => handle.remove());
    };
  }, [router]);

  return null;
}
