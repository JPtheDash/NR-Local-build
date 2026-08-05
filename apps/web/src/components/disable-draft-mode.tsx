"use client";

import { useIsPresentationTool } from "next-sanity/hooks";

export function DisableDraftMode() {
  const isPresentationTool = useIsPresentationTool();
  if (isPresentationTool) {
    return null;
  }

  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages -- targets a route handler that disables draft mode and redirects, not a page
    <a
      href="/api/draft-mode/disable"
      className={`fixed right-4 bottom-4 z-50 rounded-full bg-gray-900 px-4 py-2 text-sm text-white`}
    >
      Disable Draft Mode
    </a>
  );
}
