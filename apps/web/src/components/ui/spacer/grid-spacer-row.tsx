import { Spacer } from "@/components/ui/spacer/spacer";
import type { SpacerSize } from "@/components/ui/spacer/spacer-variants";

export type GridSpacerRowProps = Readonly<{
  size?: SpacerSize;
  desktopSize?: SpacerSize;
}>;

/** A full-width spacer occupying its own row of a `grid-standard` container. */
export const GridSpacerRow = ({
  size = "lg",
  desktopSize = "xl",
}: GridSpacerRowProps) => (
  <>
    <Spacer
      className="col-span-4 md:col-span-12 lg:hidden"
      data-testid="grid-spacer-row-mobile"
      size={size}
    />
    <Spacer
      className="col-span-4 hidden md:col-span-12 lg:block"
      data-testid="grid-spacer-row-desktop"
      size={desktopSize}
    />
  </>
);

GridSpacerRow.displayName = "GridSpacerRow";
