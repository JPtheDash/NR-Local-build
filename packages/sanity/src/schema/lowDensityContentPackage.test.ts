import { describe, expect, it } from "vitest";

import { lowDensityContentPackageVariants } from "../lib/low-density-content-package";
import { lowDensityContentPackage } from "./lowDensityContentPackage";

type CustomValidator = (
  value: unknown,
  context: { parent: unknown },
) => true | string;

const imageTextItemsField = lowDensityContentPackage.fields.find(
  (field) => field.name === "imageTextItems",
);

type RuleStandIn = { custom: (validator: CustomValidator) => RuleStandIn };

// The field declares `validation: (Rule) => Rule.custom(fn)`; this stand-in
// captures `fn` so the wired rule can be exercised directly.
function customValidatorFor(
  field: typeof imageTextItemsField,
): CustomValidator | undefined {
  let captured: CustomValidator | undefined;
  const rule: RuleStandIn = {
    custom(validator) {
      captured = validator;
      return rule;
    },
  };

  if (typeof field?.validation === "function") {
    // Sanity's Rule class is not constructible in tests; only `custom` is exercised.
    const build = field.validation as unknown as (rule: RuleStandIn) => unknown;
    build(rule);
  }

  return captured;
}

const items = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ _key: `item-${index}` }));

describe("lowDensityContentPackage", () => {
  it("offers the image and text layout as a package variant", () => {
    expect(
      lowDensityContentPackageVariants.map((variant) => variant.value),
    ).toContain("imageTextCards");
  });

  it("exposes an image and text items field alongside the section label", () => {
    const fieldNames = lowDensityContentPackage.fields.map(
      (field) => field.name,
    );

    expect(fieldNames).toContain("sectionLabel");
    expect(fieldNames).toContain("imageTextItems");
  });

  it("accepts up to three items and rejects a fourth", () => {
    const validate = customValidatorFor(imageTextItemsField);
    const parent = { packageVariant: "imageTextCards" };

    expect(validate?.(items(3), { parent })).toBe(true);
    expect(validate?.(items(4), { parent })).toBe("Add at most 3 items");
    expect(validate?.([], { parent })).toBe("Add at least 1 item");
  });

  it("ignores the item count for the other variants", () => {
    const validate = customValidatorFor(imageTextItemsField);

    expect(
      validate?.(items(4), { parent: { packageVariant: "magazineCards" } }),
    ).toBe(true);
  });
});
