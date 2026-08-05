import type { StandardSchemaV1 } from "@t3-oss/env-core";

type PathSegment = StandardSchemaV1.PathSegment;

const segmentToString = (segment: PropertyKey | PathSegment): string =>
  typeof segment === "object" ? String(segment.key) : String(segment);

export const onValidationError = (
  issues: readonly StandardSchemaV1.Issue[],
): never => {
  const details = issues
    .map((issue) => {
      const path = issue.path?.map(segmentToString).join(".") ?? "?";
      return `  ${path}: ${issue.message}`;
    })
    .join("\n");

  throw new Error(
    `Invalid environment variables:\n${details}\n\nSet them in .env at the repo root (see .env.example).`,
  );
};
