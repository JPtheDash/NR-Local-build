import type { CustomField } from "recurly";

export function readCustomField(
  fields: CustomField[] | null | undefined,
  name: string,
): string | null {
  const value = fields?.find((field) => field.name === name)?.value;
  return typeof value === "string" && value.length > 0 ? value : null;
}
