"use client";

import type { ReactNode } from "react";
import { useRef } from "react";

import { ReadDepthTracker } from "@/components/AnalyticsProvider/ReadDepthTracker";

export function TrackedArticle({
  articleId,
  children,
}: Readonly<{ articleId: string; children: ReactNode }>) {
  const bodyRef = useRef<HTMLElement>(null);
  return (
    <>
      {/* Note from Bruce: this is a POC implementation of scroll depth tracking. This code is permitted to change in ways that break scroll tracking to build out the Article page. */}
      <article ref={bodyRef}>{children}</article>
      <ReadDepthTracker articleId={articleId} contentRef={bodyRef} />
    </>
  );
}
