import { workflowsPlugin } from "@sanity-labs/sanity-plugin-workflows";
import { assist } from "@sanity/assist";
import { visionTool } from "@sanity/vision";
import { tags } from "sanity-plugin-tags-v4";
import { defineConfig } from "sanity";
import type { Config } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";

import {
  buildSectionArticleTemplates,
  isSectionTemplateId,
} from "./lib/article/section-templates";
import type { SectionTemplateSeed } from "./lib/article/section-templates";

export type { SectionTemplateSeed } from "./lib/article/section-templates";
import { ArticleRootInput } from "./components/article-form-layout";
import { resolve } from "./resolve";
import { schemaTypes } from "./schema";
import { defaultDocumentNode, structure } from "./structure";

type StudioConfigInput = Readonly<{
  projectId: string;
  dataset: string;
  /** Set when the Studio is mounted inside another app (e.g. Next.js at `/studio`). */
  basePath?: string;
  /** Set when the Studio is standalone and previews a separate frontend. */
  previewOrigin?: string;
  /** Published sections, fetched at mount, that seed the per-section create options. */
  articleSectionTemplates?: SectionTemplateSeed[];
}>;

export function createStudioConfig({
  projectId,
  dataset,
  basePath,
  previewOrigin,
  articleSectionTemplates = [],
}: StudioConfigInput): Config {
  const sectionTemplates = buildSectionArticleTemplates(
    articleSectionTemplates,
  );
  return defineConfig({
    name: "default",
    title: "National Review",
    projectId,
    dataset,
    ...(basePath ? { basePath } : {}),
    plugins: [
      structureTool({ structure, defaultDocumentNode }),
      presentationTool({
        resolve,
        previewUrl: {
          ...(previewOrigin ? { origin: previewOrigin } : {}),
          previewMode: { enable: "/api/draft-mode/enable" },
        },
      }),
      visionTool(),
      tags(),
      // Transitions are driven by our branching workflow input/board, so the
      // plugin's linear "move to next stage" action is disabled. Its document
      // publish-gating validation and audit inspector remain active.
      workflowsPlugin({ actions: false }),
      // AI Assist targets all compatible fields by default.
      assist(),
    ],
    form: {
      // Config-level input middleware runs for the root document form, unlike a
      // document type's own `components.input`. ArticleRootInput gates to the
      // article root and renders the two-column Write layout there.
      components: { input: ArticleRootInput },
    },
    schema: {
      types: schemaTypes,
      // Append, never replace: the resolver form preserves the auto-generated
      // per-type templates that back every other document's create flow.
      templates: (prev) => [...prev, ...sectionTemplates],
    },
    document: {
      // The global "+ Create new" menu shows only the per-section shortcuts.
      // Scoped to `global` so the per-type "+" buttons in structure panes keep
      // their full create options; falls back to the default menu if no section
      // shortcuts resolved, so the menu is never left empty.
      newDocumentOptions: (prev, { creationContext }) => {
        if (creationContext.type !== "global") {
          return prev;
        }
        const sectionOptions = prev.filter((option) =>
          isSectionTemplateId(option.templateId),
        );
        return sectionOptions.length > 0 ? sectionOptions : prev;
      },
    },
  });
}
