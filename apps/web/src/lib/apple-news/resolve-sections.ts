import { APPLE_NEWS_API_HOST } from "@/lib/apple-news/api-types";
import type { AppleNewsAutomationRule } from "@/lib/apple-news/article-query";

const SECTION_URL_PREFIX = `${APPLE_NEWS_API_HOST}/sections/`;

export type ResolveSectionsInput = {
  manualSections: string[] | null | undefined;
  useAutomationSections: boolean | null | undefined;
  topicIds: string[];
  sectionId: string | undefined;
  rules: AppleNewsAutomationRule[];
};

export const ruleMatchesArticle = (
  rule: AppleNewsAutomationRule,
  topicIds: string[],
  sectionId: string | undefined,
): boolean => {
  if (rule.topicId != null && topicIds.includes(rule.topicId)) {
    return true;
  }
  return rule.sectionId != null && rule.sectionId === sectionId;
};

export const resolveSectionUrls = ({
  manualSections,
  useAutomationSections,
  topicIds,
  sectionId,
  rules,
}: ResolveSectionsInput): string[] => {
  if (useAutomationSections === false) {
    return manualSections ?? [];
  }
  const automated = rules
    .filter(
      (rule) =>
        rule.field === "links.sections" &&
        rule.value != null &&
        rule.value !== "" &&
        ruleMatchesArticle(rule, topicIds, sectionId),
    )
    .map((rule) => `${SECTION_URL_PREFIX}${rule.value ?? ""}`);
  return [...new Set(automated)];
};
