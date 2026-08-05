import type { InitialValueResolverContext, Template } from "sanity";

import { resolveCurrentUserByline } from "./current-user-byline";

export type SectionTemplateSeed = Readonly<{
  id: string;
  title: string;
}>;

export const SECTION_TEMPLATE_ID_PREFIX = "article-section-";

export const sectionTemplateId = (sectionId: string): string =>
  `${SECTION_TEMPLATE_ID_PREFIX}${sectionId}`;

export const isSectionTemplateId = (templateId: string): boolean =>
  templateId.startsWith(SECTION_TEMPLATE_ID_PREFIX);

export const buildSectionArticleTemplates = (
  seeds: readonly SectionTemplateSeed[],
): Template[] =>
  seeds.map((seed) => ({
    id: sectionTemplateId(seed.id),
    // The global create menu sorts options alphabetically by title with no pin
    // hook, so the "+ " prefix both floats these above every document type and
    // reads as a quick-create cue. The Studio adds "Article" as the subtitle.
    title: `+ ${seed.title}`,
    schemaType: "article",
    value: async (
      _params: undefined,
      context: InitialValueResolverContext,
    ) => ({
      articleType: "article",
      section: { _type: "reference", _ref: seed.id },
      ...(await resolveCurrentUserByline(context)),
    }),
  }));
