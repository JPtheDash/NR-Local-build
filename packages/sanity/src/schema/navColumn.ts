import { defineField, defineType } from "sanity";

import { navExpandedMenuSlotTypeLabels } from "./navExpandedMenuSlot";
import type { NavExpandedMenuPrimarySlotType } from "./navExpandedMenuSlot";

const fullHeightPrimarySlotTypes = new Set<NavExpandedMenuPrimarySlotType>([
  "topicsList",
  "featured",
]);

type NavColumnParent = Readonly<{
  slot1?: Readonly<{
    slotType?: NavExpandedMenuPrimarySlotType;
  }>;
}>;

function getPrimarySlotType(
  parent: unknown,
): NavExpandedMenuPrimarySlotType | undefined {
  if (typeof parent !== "object" || parent == null) {
    return undefined;
  }

  return (parent as NavColumnParent).slot1?.slotType;
}

function isSecondarySlotAvailable(
  slot1Type: NavExpandedMenuPrimarySlotType | undefined,
): boolean {
  return slot1Type != null && !fullHeightPrimarySlotTypes.has(slot1Type);
}

export const navColumn = defineType({
  type: "object",
  name: "navColumn",
  title: "Column",
  fields: [
    defineField({
      type: "navExpandedMenuSlot",
      name: "slot1",
      title: "Primary Slot",
      validation: (rule) => rule.required(),
    }),
    defineField({
      type: "navExpandedMenuSecondarySlot",
      name: "slot2",
      title: "Secondary Slot",
      description:
        "Optional half-height slot. Available when the primary slot is Authors List, Large Links List, or Small Links List.",
      hidden: ({ parent }) =>
        !isSecondarySlotAvailable(getPrimarySlotType(parent)),
    }),
  ],
  preview: {
    select: {
      slot1Type: "slot1.slotType",
      slot1Label: "slot1.label",
      slot2Type: "slot2.slotType",
      slot2Label: "slot2.label",
    },
    prepare({
      slot1Type,
      slot1Label,
      slot2Type,
      slot2Label,
    }: {
      slot1Type?: NavExpandedMenuPrimarySlotType;
      slot1Label?: string;
      slot2Type?: string;
      slot2Label?: string;
    }) {
      const primary =
        slot1Label ??
        (slot1Type == null
          ? undefined
          : navExpandedMenuSlotTypeLabels[slot1Type]) ??
        "Column";
      const secondary =
        slot2Type == null
          ? undefined
          : (slot2Label ??
            navExpandedMenuSlotTypeLabels[
              slot2Type as NavExpandedMenuPrimarySlotType
            ] ??
            slot2Type);

      return {
        title: primary,
        subtitle: secondary == null ? undefined : `+ ${secondary}`,
      };
    },
  },
});
