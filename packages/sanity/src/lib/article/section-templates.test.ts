import { describe, expect, it } from "vitest";
import type { InitialValueResolverContext } from "sanity";

import {
  buildSectionArticleTemplates,
  isSectionTemplateId,
} from "./section-templates";

const seeds = [
  { id: "section-corner", title: "Corner" },
  { id: "section-magazine", title: "Magazine" },
];

const contextWithPerson = (
  personId: string | null,
): InitialValueResolverContext =>
  ({
    currentUser: personId ? { id: "user-1" } : null,
    // eslint-disable-next-line @typescript-eslint/require-await
    getClient: () => ({ fetch: async () => personId }),
  }) as unknown as InitialValueResolverContext;

describe("buildSectionArticleTemplates", () => {
  it("creates one template per section with a stable id and label", () => {
    const templates = buildSectionArticleTemplates(seeds);

    expect(
      templates.map(({ id, title, schemaType }) => ({ id, title, schemaType })),
    ).toEqual([
      {
        id: "article-section-section-corner",
        title: "+ Corner",
        schemaType: "article",
      },
      {
        id: "article-section-section-magazine",
        title: "+ Magazine",
        schemaType: "article",
      },
    ]);
  });

  it("identifies its own template ids and rejects others", () => {
    const [cornerTemplate] = buildSectionArticleTemplates(seeds);

    expect(isSectionTemplateId(cornerTemplate.id)).toBe(true);
    expect(isSectionTemplateId("article")).toBe(false);
    expect(isSectionTemplateId("person")).toBe(false);
  });

  it("resolves to an article in the section with the current user's byline", async () => {
    const [cornerTemplate] = buildSectionArticleTemplates(seeds);
    const value = await (
      cornerTemplate.value as (
        params: undefined,
        context: InitialValueResolverContext,
      ) => Promise<Record<string, unknown>>
    )(undefined, contextWithPerson("person-9"));

    expect(value).toMatchObject({
      articleType: "article",
      section: { _type: "reference", _ref: "section-corner" },
      byline: {
        authors: [{ _type: "reference", _ref: "person-9" }],
      },
    });
  });

  it("omits the byline when the current user has no linked person", async () => {
    const [cornerTemplate] = buildSectionArticleTemplates(seeds);
    const value = await (
      cornerTemplate.value as (
        params: undefined,
        context: InitialValueResolverContext,
      ) => Promise<Record<string, unknown>>
    )(undefined, contextWithPerson(null));

    expect(value).toEqual({
      articleType: "article",
      section: { _type: "reference", _ref: "section-corner" },
    });
  });
});
