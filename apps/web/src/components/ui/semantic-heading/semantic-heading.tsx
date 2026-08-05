import type { ComponentProps, ElementType } from "react";

import type { SemanticHeadingTag } from "@/components/ui/semantic-heading/semantic-heading-utils";

export type SemanticHeadingProps = ComponentProps<SemanticHeadingTag> & {
  as: SemanticHeadingTag;
};

export const SemanticHeading = ({
  as: Component,
  children,
  ...props
}: SemanticHeadingProps) => {
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
  const Heading = Component as ElementType;

  return <Heading {...props}>{children}</Heading>;
};

SemanticHeading.displayName = "SemanticHeading";
