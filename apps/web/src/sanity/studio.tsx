"use client";

import { createStudioConfig } from "@nr/sanity/config";
import type { SectionTemplateSeed } from "@nr/sanity/config";
import { NextStudio } from "next-sanity/studio";
import { useMemo } from "react";

import { dataset, projectId } from "./env";

type StudioInstanceProps = Readonly<{
  sections: SectionTemplateSeed[];
}>;

export function StudioInstance({ sections }: StudioInstanceProps) {
  const config = useMemo(
    () =>
      createStudioConfig({
        projectId,
        dataset,
        basePath: "/studio",
        articleSectionTemplates: sections,
      }),
    [sections],
  );

  return <NextStudio config={config} />;
}
