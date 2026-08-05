import {
  ArgTypes,
  Description,
  Subtitle,
  Title,
} from "@storybook/addon-docs/blocks";

/** Autodocs layout without live story previews (no Primary, Controls, or Stories blocks). */
export const AutodocsWithoutPreviewPage = () => (
  <>
    <Title />
    <Subtitle />
    <Description />
    <ArgTypes />
  </>
);
